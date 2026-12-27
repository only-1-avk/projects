// Makes a real .xlsx file from rows. A cell is text, a number, null, or a Date (shown in India time).
globalThis.makeXlsx = (() => {
  "use strict";
  const enc = new TextEncoder(), IST = 19800000;
  const table = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (const x of b) c = table[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
  function zip(files) {
    const parts = [], dir = []; let at = 0, dirSize = 0;
    for (const [name, text] of files) {
      const n = enc.encode(name), d = enc.encode(text), c = crc(d);
      const common = v => { v.setUint16(0, 20, true); v.setUint16(2, 0x800, true); v.setUint16(4, 0, true); v.setUint16(6, 0, true); v.setUint16(8, 33, true); v.setUint32(10, c, true); v.setUint32(14, d.length, true); v.setUint32(18, d.length, true); v.setUint16(22, n.length, true); };
      const h = new Uint8Array(30), hv = new DataView(h.buffer); hv.setUint32(0, 0x04034b50, true); common(new DataView(h.buffer, 4));
      const e = new Uint8Array(46), ev = new DataView(e.buffer); ev.setUint32(0, 0x02014b50, true); ev.setUint16(4, 20, true); common(new DataView(e.buffer, 6)); ev.setUint32(42, at, true);
      parts.push(h, n, d); dir.push(e, n); at += 30 + n.length + d.length; dirSize += 46 + n.length;
    }
    const z = new Uint8Array(22), v = new DataView(z.buffer); v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, dirSize, true); v.setUint32(16, at, true);
    const all = [...parts, ...dir, z], out = new Uint8Array(at + dirSize + 22); let p = 0;
    for (const a of all) { out.set(a, p); p += a.length; }
    return out;
  }
  const x = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const col = i => (i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) : "") + String.fromCharCode(65 + i % 26);
  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', ns = "http://schemas.openxmlformats.org/", main = ns + "spreadsheetml/2006/main", rel = ns + "officeDocument/2006/relationships";
  return (title, columns, rows) => {
    const cell = (v, r, c, bold) => {
      const at = col(c) + r;
      if (v == null || v === "") return "";
      if (v instanceof Date) return `<c r="${at}" s="1"><v>${(v.getTime() + IST) / 86400000 + 25569}</v></c>`;
      if (typeof v === "number") return `<c r="${at}" s="3"><v>${v}</v></c>`;
      return `<c r="${at}" s="${bold ? 2 : 0}" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`;
    };
    const line = (cells, r, bold) => `<row r="${r}">${cells.map((v, c) => cell(v, r, c, bold)).join("")}</row>`;
    const last = col(columns.length - 1) + (rows.length + 1);
    return zip([
      ["[Content_Types].xml", `${head}<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
      ["_rels/.rels", `${head}<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ["xl/workbook.xml", `${head}<workbook xmlns="${main}" xmlns:r="${rel}"><sheets><sheet name="${x(title)}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
      ["xl/_rels/workbook.xml.rels", `${head}<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${rel}/styles" Target="styles.xml"/></Relationships>`],
      ["xl/styles.xml", `${head}<styleSheet xmlns="${main}"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd\\-mmm\\-yyyy\\ hh:mm\\ AM/PM"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>`],
      ["xl/worksheets/sheet1.xml", `${head}<worksheet xmlns="${main}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${columns.map(([, w], i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols><sheetData>${line(columns.map(c => c[0]), 1, true)}${rows.map((r, i) => line(r, i + 2)).join("")}</sheetData><autoFilter ref="A1:${last}"/></worksheet>`]
    ]);
  };
})();
