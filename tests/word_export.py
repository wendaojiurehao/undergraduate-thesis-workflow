#!/usr/bin/env python3
"""Validate the fixed five-part DOCX package with Python's standard library.

Site tests send {"cases": [{"name": ..., "docx": <base64>, "forbid": [...]}]}
on stdin. The package must contain exactly [Content_Types].xml, _rels/.rels,
word/document.xml, word/styles.xml and word/_rels/document.xml.rels.
"""
import base64
import io
import json
import sys
import zipfile
import xml.etree.ElementTree as ET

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

        for term in case.get("forbid", []):
            if not isinstance(term, str) or not term:
                continue
            for entry, text in texts.items():
                if term in text:
                    fail("%s: forbidden text %r leaked into %s" % (name, term, entry))

    return {
        "name": name,
        "entries": names,
        "paragraphs": paragraphs,
        "text": "\n".join(p["text"] for p in paragraphs),
    }


def main():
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
