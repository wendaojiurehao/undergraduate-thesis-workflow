// Offline OOXML WordprocessingML (.docx) writer. Uses the global archive(files) ZIP helper.
function wordDocument(blocks) {
  'use strict';

  const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const XML_HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const esc = {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'};
  const escapeXml = text => text.replace(/[&<>"']/g, ch => esc[ch]);

  // Keep valid XML 1.0 text and valid surrogate pairs; turn whitespace into Word run items.
  function textRun(text) {
    const parts = [];
    let chunk = '';
    const flush = () => {
      if (chunk) parts.push('<w:t xml:space="preserve">' + escapeXml(chunk) + '</w:t>');
      chunk = '';
    };
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      if (code >= 0xd800 && code <= 0xdbff) {
        const next = text.charCodeAt(i + 1);
        if (next >= 0xdc00 && next <= 0xdfff) {
          chunk += text.slice(i, i + 2);
          i++;
        }
        continue;
      }
      if (code >= 0xdc00 && code <= 0xdfff) continue;
      if (code === 0x0d) {
        if (text.charCodeAt(i + 1) === 0x0a) i++;
        flush();
        parts.push('<w:br/>');
      } else if (code === 0x0a) {
        flush();
        parts.push('<w:br/>');
      } else if (code === 0x09) {
        flush();
        parts.push('<w:tab/>');
      } else if (code < 0x20 || code === 0xfffe || code === 0xffff) {
        continue;
      } else {
        chunk += text[i];
      }
    }
    flush();
    return parts.length ? '<w:r>' + parts.join('') + '</w:r>' : '';
  }

  const styles = {title:'Title', heading:'Heading1', text:'Normal'};
  const list = Array.isArray(blocks) ? blocks : [];
  const body = list.map(block => {
    const item = block && typeof block === 'object' ? block : {};
    // Only own keys may select a style; inherited names such as "constructor"
    // must fall back to Normal instead of leaking an object into the XML.
    const style = typeof item.type === 'string' && Object.hasOwn(styles, item.type) ? styles[item.type] : 'Normal';
    const text = item.text == null ? '' : String(item.text);
    return '<w:p><w:pPr><w:pStyle w:val="' + style + '"/></w:pPr>' + textRun(text) + '</w:p>';
  }).join('');

  const documentXml = XML_HEAD + '\n' +
    '<w:document xmlns:w="' + W_NS + '"><w:body>' + body +
    '<w:sectPr>' +
      '<w:pgSz w:w="11906" w:h="16838"/>' +
      '<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/>' +
      '<w:cols w:space="425"/>' +
    '</w:sectPr>' +
    '</w:body></w:document>';

  const stylesXml = XML_HEAD + '\n' +
    '<w:styles xmlns:w="' + W_NS + '">' +
      '<w:docDefaults>' +
        '<w:rPrDefault><w:rPr>' +
          '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="宋体" w:cs="Times New Roman"/>' +
          '<w:sz w:val="24"/><w:szCs w:val="24"/>' +
          '<w:lang w:val="en-US" w:eastAsia="zh-CN" w:bidi="ar-SA"/>' +
        '</w:rPr></w:rPrDefault>' +
        '<w:pPrDefault><w:pPr>' +
          '<w:spacing w:before="0" w:after="120" w:line="360" w:lineRule="auto"/>' +
        '</w:pPr></w:pPrDefault>' +
      '</w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal">' +
        '<w:name w:val="Normal"/><w:qFormat/>' +
        '<w:pPr>' +
          '<w:widowControl/>' +
          '<w:spacing w:before="0" w:after="120" w:line="360" w:lineRule="auto"/>' +
          '<w:jc w:val="both"/>' +
        '</w:pPr>' +
        '<w:rPr>' +
          '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="宋体" w:cs="Times New Roman"/>' +
          '<w:sz w:val="24"/><w:szCs w:val="24"/>' +
          '<w:lang w:val="en-US" w:eastAsia="zh-CN" w:bidi="ar-SA"/>' +
        '</w:rPr>' +
      '</w:style>' +
      '<w:style w:type="paragraph" w:styleId="Title">' +
        '<w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/>' +
        '<w:uiPriority w:val="10"/><w:qFormat/>' +
        '<w:pPr>' +
          '<w:keepNext/><w:keepLines/>' +
          '<w:spacing w:before="240" w:after="360" w:line="360" w:lineRule="auto"/>' +
          '<w:jc w:val="center"/>' +
        '</w:pPr>' +
        '<w:rPr>' +
          '<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="黑体" w:cs="Arial"/>' +
          '<w:b/><w:bCs/><w:sz w:val="44"/><w:szCs w:val="44"/>' +
        '</w:rPr>' +
      '</w:style>' +
      '<w:style w:type="paragraph" w:styleId="Heading1">' +
        '<w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/>' +
        '<w:uiPriority w:val="9"/><w:qFormat/>' +
        '<w:pPr>' +
          '<w:keepNext/><w:keepLines/>' +
          '<w:spacing w:before="360" w:after="180" w:line="360" w:lineRule="auto"/>' +
          '<w:jc w:val="left"/><w:outlineLvl w:val="0"/>' +
        '</w:pPr>' +
        '<w:rPr>' +
          '<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="黑体" w:cs="Arial"/>' +
          '<w:b/><w:bCs/><w:sz w:val="32"/><w:szCs w:val="32"/>' +
        '</w:rPr>' +
      '</w:style>' +
    '</w:styles>';

  const contentTypesXml = XML_HEAD + '\n' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
    '</Types>';

  const packageRelsXml = XML_HEAD + '\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
    '</Relationships>';

  const documentRelsXml = XML_HEAD + '\n' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
    '</Relationships>';

  const zip = archive({
    '[Content_Types].xml': contentTypesXml,
    '_rels/.rels': packageRelsXml,
    'word/document.xml': documentXml,
    'word/styles.xml': stylesXml,
    'word/_rels/document.xml.rels': documentRelsXml
  });
  return new Blob([zip], {type: DOCX_MIME});
}
