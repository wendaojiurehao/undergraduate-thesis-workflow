#!/usr/bin/env python3
"""Validate the fixed five-part DOCX package with Python's standard library.

Site tests send {"cases": [{"name": ..., "docx": <base64>, "forbid": [...]}]}
on stdin. The package must contain exactly [Content_Types].xml, _rels/.rels,
word/document.xml, word/styles.xml and word/_rels/document.xml.rels.
Run `python tests/word_export.py --self-test` for validator and JS regressions.
"""
import base64
import io
import json
import os
import shutil
import subprocess
import sys
import tempfile
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
CT = "{http://schemas.openxmlformats.org/package/2006/content-types}"
REL = "{http://schemas.openxmlformats.org/package/2006/relationships}"
PARTS = (
    "[Content_Types].xml",
    "_rels/.rels",
    "word/document.xml",
    "word/styles.xml",
    "word/_rels/document.xml.rels",
)
REL_OFFICE = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument"
REL_STYLES = "http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles"


def fail(message):
    raise ValueError(message)


def paragraph_text(paragraph):
    chunks = []
    for node in paragraph.iter():
        if node.tag == W + "t":
            chunks.append(node.text or "")
        elif node.tag == W + "tab":
            chunks.append("\t")
        elif node.tag == W + "br":
            chunks.append("\n")
    return "".join(chunks)


def check_relationship(root, tag, relation_type, target, mode="Internal"):
    if root.tag != REL + "Relationships":
        fail("unexpected relationships namespace %s" % root.tag)
    rows = list(root)
    if len(rows) != 1 or rows[0].tag != REL + "Relationship":
        fail("%s must contain exactly one relationship" % tag)
    row = rows[0]
    if not row.get("Id"):
        fail("%s relationship has no Id" % tag)
    if row.get("Type") != relation_type:
        fail("%s relationship Type mismatch: %s" % (tag, row.get("Type")))
    if row.get("Target") != target:
        fail("%s relationship Target mismatch: %s" % (tag, row.get("Target")))
    if row.get("TargetMode", "Internal") != mode:
        fail("%s relationship TargetMode mismatch: %s" % (tag, row.get("TargetMode")))


def inspect_case(case):
    name = case.get("name", "docx")
    try:
        data = base64.b64decode(case["docx"], validate=True)
    except Exception as exc:
        fail("%s: invalid base64 payload (%s)" % (name, exc))
    if not data:
        fail("%s: empty DOCX payload" % name)

    try:
        archive = zipfile.ZipFile(io.BytesIO(data))
    except zipfile.BadZipFile as exc:
        fail("%s: not a valid ZIP container (%s)" % (name, exc))

    with archive:
        bad = archive.testzip()
        if bad is not None:
            fail("%s: corrupt ZIP entry %s" % (name, bad))

        names = [info.filename for info in archive.infolist()]
        if len(names) != len(set(names)):
            fail("%s: duplicate ZIP entries" % name)
        if set(names) != set(PARTS):
            fail("%s: expected exactly the five fixed DOCX parts, got %r" % (name, names))

        roots = {}
        texts = {}
        for entry in PARTS:
            raw = archive.read(entry)
            try:
                roots[entry] = ET.fromstring(raw)
                texts[entry] = raw.decode("utf-8")
            except (ET.ParseError, UnicodeDecodeError) as exc:
                fail("%s: malformed XML in %s (%s)" % (name, entry, exc))

        types = roots["[Content_Types].xml"]
        if types.tag != CT + "Types":
            fail("%s: [Content_Types].xml namespace/root mismatch: %s" % (name, types.tag))
        defaults, overrides = {}, {}
        for child in types:
            if child.tag == CT + "Default":
                defaults[child.get("Extension")] = child.get("ContentType")
            elif child.tag == CT + "Override":
                overrides[child.get("PartName")] = child.get("ContentType")
            else:
                fail("%s: unexpected content type element %s" % (name, child.tag))
        if len(types) != 4 or defaults != {
            "rels": "application/vnd.openxmlformats-package.relationships+xml",
            "xml": "application/xml",
        } or overrides != {
            "/word/document.xml": "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml",
            "/word/styles.xml": "application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml",
        }:
            fail("%s: content types do not match the fixed package" % name)

        check_relationship(roots["_rels/.rels"], "_rels/.rels", REL_OFFICE, "word/document.xml")
        check_relationship(roots["word/_rels/document.xml.rels"], "word/_rels/document.xml.rels",
                           REL_STYLES, "styles.xml")

        styles = roots["word/styles.xml"]
        if styles.tag != W + "styles":
            fail("%s: word/styles.xml namespace/root mismatch: %s" % (name, styles.tag))
        style_ids = set()
        for style in styles.findall(W + "style"):
            sid = style.get(W + "styleId", "")
            if not sid or sid in style_ids:
                fail("%s: missing or duplicate styleId in word/styles.xml" % name)
            style_ids.add(sid)
        if not style_ids:
            fail("%s: word/styles.xml defines no styles" % name)

        document = roots["word/document.xml"]
        if document.tag != W + "document":
            fail("%s: word/document.xml namespace/root mismatch: %s" % (name, document.tag))
        body = document.find(W + "body")
        if body is None:
            fail("%s: word/document.xml has no body" % name)
        paragraphs = []
        for paragraph in body.findall(W + "p"):
            style = paragraph.find(W + "pPr/" + W + "pStyle")
            style_id = style.get(W + "val", "") if style is not None else ""
            if style_id not in style_ids:
                fail("%s: paragraph references undefined style %r" % (name, style_id))
            paragraphs.append({"style": style_id, "text": paragraph_text(paragraph)})

        visible = {}
        for entry, root in roots.items():
            values = []
            for node in root.iter():
                if node.text:
                    values.append(node.text)
                if node.tail:
                    values.append(node.tail)
                values.extend(node.attrib.values())
            visible[entry] = values
        rendered = "\n".join(paragraph["text"] for paragraph in paragraphs)

        for term in case.get("forbid", []):
            if not isinstance(term, str) or not term:
                continue
            for entry, text in texts.items():
                if term in text or any(term in value for value in visible[entry]):
                    fail("%s: forbidden text %r leaked into %s" % (name, term, entry))
            if term in rendered:
                fail("%s: forbidden text %r leaked into rendered paragraphs" % (name, term))

    return {
        "name": name,
        "entries": names,
        "paragraphs": paragraphs,
        "text": "\n".join(p["text"] for p in paragraphs),
    }


XML_HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"


def fixture_docx(paragraphs_xml):
    """Build the validator's fixed five-part package for self-tests."""
    document = (XML_HEAD + "\n" + '<w:document xmlns:w="' + W_NS + '"><w:body>' +
                paragraphs_xml + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/></w:sectPr></w:body></w:document>')
    styles = (XML_HEAD + "\n" + '<w:styles xmlns:w="' + W_NS + '">' +
              '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>' +
              '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/></w:style></w:styles>')
    parts = {
        "[Content_Types].xml": XML_HEAD + "\n" + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
        '<Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
        '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>',
        "_rels/.rels": XML_HEAD + "\n" + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="' + REL_OFFICE + '" Target="word/document.xml"/></Relationships>',
        "word/document.xml": document,
        "word/styles.xml": styles,
        "word/_rels/document.xml.rels": XML_HEAD + "\n" + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="' + REL_STYLES + '" Target="styles.xml"/></Relationships>',
    }
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w", zipfile.ZIP_STORED) as archive:
        for entry in PARTS:
            archive.writestr(entry, parts[entry].encode("utf8"))
    return buffer.getvalue()


def fixture_paragraph(text_xml, style="Normal"):
    return '<w:p><w:pPr><w:pStyle w:val="' + style + '"/></w:pPr><w:r>' + text_xml + '</w:r></w:p>'


def validator_self_test():
    def case(paragraphs_xml, forbid=()):
        return {"name": "self-test", "docx": base64.b64encode(fixture_docx(paragraphs_xml)).decode("ascii"),
                "forbid": list(forbid)}

    valid = inspect_case(case(fixture_paragraph('<w:t xml:space="preserve">plain &amp; text</w:t>')))
    if valid["text"] != "plain & text" or valid["paragraphs"][0]["style"] != "Normal":
        fail("validator self-test: valid fixture did not round-trip")

    probes = [
        ("entity-encoded forbidden term", fixture_paragraph('<w:t>SECRET &amp; &lt;TAG&gt;</w:t>'), ["SECRET & <TAG>"]),
        ("forbidden term split across runs",
         fixture_paragraph('<w:t>SECRET-</w:t>').replace('</w:r></w:p>', '</w:r><w:r><w:t>PART</w:t></w:r></w:p>'),
         ["SECRET-PART"]),
        ("forbidden term across line break", fixture_paragraph('<w:t>第一行</w:t><w:br/><w:t>第二行</w:t>'), ["第一行\n第二行"]),
        ("forbidden term in attribute", fixture_paragraph('<w:t data-note="SECRET-ATTR">ok</w:t>'), ["SECRET-ATTR"]),
        ("forbidden term in element tail",
         fixture_paragraph('<w:t>head</w:t>SECRET-&amp;TAIL<w:t>tail</w:t>'), ["SECRET-&TAIL"]),
    ]
    for label, paragraphs_xml, forbid in probes:
        try:
            inspect_case(case(paragraphs_xml, forbid))
        except ValueError as exc:
            if "forbidden" not in str(exc):
                fail("validator self-test: %s failed for wrong reason: %s" % (label, exc))
        else:
            fail("validator self-test: validator missed %s" % label)
    return len(probes) + 1


JS_REGRESSION = r"""
const fs=require('fs'), vm=require('vm'), assert=require('node:assert/strict');
const dir=process.env.SITE_DIR;
const src=['data','content','zip','docx','study','workspace','guidance','word-content','app']
 .map(f=>fs.readFileSync(dir+'/'+f+'.js','utf8')).join('\n');
const storage=new Map();
const localStorage={
 get length(){return storage.size},
 key:i=>[...storage.keys()][i]??null,
 getItem:k=>storage.get(k)??null,
 setItem:(k,v)=>storage.set(k,String(v)),
 removeItem:k=>storage.delete(k)
};
const ctx=vm.createContext({Blob,TextEncoder,crypto,structuredClone,setInterval:()=>{},
 document:{addEventListener(){}},window:{addEventListener(){}},location:{protocol:'https:'},localStorage});
vm.runInContext(src.trimEnd().replace(/changePage\(\);$/,''),ctx);
const run=expression=>vm.runInContext(expression,ctx);
run('render=()=>{};notice=()=>{}');
(async()=>{
 const cases=[];
 async function add(name, expression, forbid=[]){
  const blob=run(expression);
  assert.ok(blob instanceof Blob, name+' must return a Blob');
  cases.push({name,docx:Buffer.from(await blob.arrayBuffer()).toString('base64'),forbid});
 }
 // Unknown or inherited block types must select Normal, not objects from Object.prototype.
 await add('style-fallback',`wordDocument([{type:'constructor',text:'STYLE-CONSTRUCTOR'},{type:'toString',text:'STYLE-TOSTRING'},{type:'__proto__',text:'STYLE-PROTO'},{type:'unknown',text:'STYLE-UNKNOWN'},{type:'heading',text:'STYLE-HEADING'}])`);
 // Optional feedback fields that only contain whitespace must show the missing-value placeholder.
 run(`state=structuredClone(normalize({topic:'T',feedback:[{id:'fb1',note:'FB-NOTE',where:'   ',action:'\\t',due:'',done:false},{id:'fb2',note:'FB-2',where:'WHERE-2',action:'ACTION-2',due:'2028-01-02',done:true}]}));`);
 const zh=run(`wordBlocks('feedback')`).map(b=>b.text).join('\n');
 assert.ok(zh.includes('章节与位置：未填写')&&zh.includes('修改内容与依据：未填写')&&zh.includes('截止日期：未设置'),'zh feedback placeholders');
 assert.ok(zh.includes('章节与位置：WHERE-2')&&zh.includes('修改内容与依据：ACTION-2')&&zh.includes('截止日期：2028-01-02'),'zh feedback values');
 await add('feedback-zh',`wordDocument(wordBlocks('feedback'))`);
 run('english=true;');
 const en=run(`wordBlocks('feedback')`).map(b=>b.text).join('\n');
 assert.ok(en.includes('Section and location: Not set')&&en.includes('Revision and evidence: Not set')&&en.includes('Due date: Not set'),'en feedback placeholders');
 assert.ok(en.includes('Section and location: WHERE-2')&&en.includes('Revision and evidence: ACTION-2'),'en feedback values');
 await add('feedback-en',`wordDocument(wordBlocks('feedback'))`);
 run('english=false;');
 // CRLF, whitespace-only blank lines and loose list spacing must not break the proposal template.
 run(`var wordTpl=DB.templates['开题提纲.md'];
const wordReformatted=wordTpl.replace(/\\n/g,'\\r\\n')
 .replace(/\\r\\n\\r\\n/g,'\\r\\n\\u3000\\u00a0\\t\\r\\n')
 .replace(/\\r\\n(?=\\d+\\. )/g,'\\r\\n\\r\\n');
DB.templates['开题提纲.md']=wordReformatted;`);
 const headings=run(`wordBlocks('proposal').filter(b=>b.type==='heading').map(b=>b.text)`);
 assert.equal(headings.length,8,'reformatted proposal should keep 8 questions');
 assert.equal(headings[0],'1. 题目与范围');
 assert.equal(headings[7],'8. 参考文献');
 assert.equal(run(`wordBlocks('proposal').at(-1).text`),'开题答辩后记录老师提出的问题、是否改题、需要办理的手续和下一次提交日期。');
 await add('proposal-reformatted',`wordDocument(wordBlocks('proposal'))`);
 let rejected=false;
 try{run(`DB.templates['开题提纲.md']=wordTpl.replace('2. **','1. **');wordBlocks('proposal')`)}
 catch(error){rejected=error&&error.code==='word-proposal-template'}
 assert.ok(rejected,'mismatched proposal numbering must still be rejected');
 process.stdout.write(JSON.stringify({cases}));
})().catch(error=>{console.error(error);process.exit(1)});
"""


def js_regression(site_dir):
    node = shutil.which("node")
    if not node:
        fail("Node.js is required for Word export regressions")
    site = Path(site_dir)
    if not (site / "word-content.js").is_file():
        fail("Missing site/word-content.js; run python build_site.py")
    with tempfile.TemporaryDirectory(prefix="word-export-test-") as temp:
        script = Path(temp) / "regression.cjs"
        script.write_text(JS_REGRESSION, encoding="utf8")
        env = dict(os.environ, SITE_DIR=str(site))
        result = subprocess.run([node, str(script)], cwd=str(Path(__file__).resolve().parents[1]),
                                env=env, capture_output=True, text=True, encoding="utf8")
    if result.returncode != 0:
        fail("JS regression failed:\n" + (result.stderr or result.stdout))
    cases = json.loads(result.stdout)["cases"]
    reports = {row["name"]: row for row in (inspect_case(case) for case in cases)}

    styles = reports["style-fallback"]["paragraphs"]
    if [row["style"] for row in styles] != ["Normal", "Normal", "Normal", "Normal", "Heading1"]:
        fail("JS regression: unexpected fallback styles %r" % [row["style"] for row in styles])
    if [row["text"] for row in styles] != ["STYLE-CONSTRUCTOR", "STYLE-TOSTRING", "STYLE-PROTO", "STYLE-UNKNOWN", "STYLE-HEADING"]:
        fail("JS regression: style fallback changed paragraph text")

    zh = reports["feedback-zh"]["text"]
    for marker in ("章节与位置：未填写", "修改内容与依据：未填写", "截止日期：未设置",
                   "章节与位置：WHERE-2", "修改内容与依据：ACTION-2", "截止日期：2028-01-02"):
        if marker not in zh:
            fail("JS regression: zh feedback missing %r" % marker)
    en = reports["feedback-en"]["text"]
    for marker in ("Section and location: Not set", "Revision and evidence: Not set", "Due date: Not set",
                   "Section and location: WHERE-2", "Revision and evidence: ACTION-2", "Due date: 2028-01-02"):
        if marker not in en:
            fail("JS regression: en feedback missing %r" % marker)

    proposal = reports["proposal-reformatted"]["text"]
    numbered = [line for line in proposal.split("\n") if line[:3] in {"%d. " % n for n in range(1, 9)}]
    if len(numbered) != 8 or numbered[0] != "1. 题目与范围" or numbered[-1] != "8. 参考文献":
        fail("JS regression: reformatted proposal headings changed: %r" % numbered)
    if "先用自己的话回答以下问题，再把内容填入学院正式模板。" not in proposal:
        fail("JS regression: reformatted proposal lost its introduction")
    return len(cases)


def self_test():
    checked = validator_self_test()
    root = Path(__file__).resolve().parents[1]
    site = Path(os.environ.get("THESIS_SITE_DIR") or (root / "site"))
    shared = sorted(path.name for path in (root / "web").glob("*.js"))
    current = all((site / name).is_file() and (site / name).read_bytes() ==
                  (root / "web" / name).read_bytes() for name in shared)
    if current:
        js_checked = js_regression(site)
        print("word_export self-test passed: %d validator probes, %d JS regressions" % (checked, js_checked))
    else:
        fail("Word export assets are missing or stale; run python build_site.py")


def main():
    if "--self-test" in sys.argv[1:]:
        try:
            self_test()
        except Exception as exc:
            sys.stderr.write("%s\n" % exc)
            raise SystemExit(1)
        return
    raw = sys.stdin.buffer.read()
    if not raw:
        sys.stderr.buffer.write(b"word_export.py expects JSON on stdin\n")
        raise SystemExit(2)
    try:
        request = json.loads(raw.decode("utf-8"))
        cases = request["cases"]
        if not isinstance(cases, list) or not cases:
            fail("cases must be a non-empty list")
        results = [inspect_case(case) for case in cases]
    except Exception as exc:
        sys.stderr.buffer.write(("%s\n" % exc).encode("utf-8", "replace"))
        raise SystemExit(1)
    sys.stdout.buffer.write(json.dumps({"results": results}, ensure_ascii=True).encode("ascii"))


if __name__ == "__main__":
    main()
