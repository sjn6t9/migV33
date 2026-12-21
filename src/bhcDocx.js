/* The BHC letter as a Word file (.docx): the same text, table and signature as the PDF (bhcLetter.js), on the agency's
   pad (the letter pad picture behind the text of every page, in the header), so it can be opened and changed in MS Word. */
import { zip } from "./receipt.js";
import { words } from "./bhcLetter.js";

const X = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
// A4 in twips, margins as on the PDF pad (171 / 1491 px of 1654, 330 / 2075 px of 2339)
const PW = 11906, PH = 16838, ML = 1231, MR = 1173, MT = 2376, MB = 1900, TW = PW - ML - MR;
const COLW = [576, 2836, 1022, 1231, TW - 576 - 2836 - 1022 - 1231];
const SERIF = "Times New Roman", SANS = "Calibri";

const run = (t, { b = false, sz = 24, font = SERIF } = {}) => `<w:r><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}"/>${b ? "<w:b/>" : ""}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr><w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
const par = (runs, { jc = "", ind = "", after = 0, before = 0, tabs = "", keep = false } = {}) =>
  `<w:p><w:pPr>${keep ? "<w:keepNext/>" : ""}${tabs}<w:spacing w:before="${before}" w:after="${after}" w:line="276" w:lineRule="auto"/>${ind}${jc ? `<w:jc w:val="${jc}"/>` : ""}</w:pPr>${runs}</w:p>`;
const border = `<w:top w:val="single" w:sz="8" w:color="222222"/><w:left w:val="single" w:sz="8" w:color="222222"/><w:bottom w:val="single" w:sz="8" w:color="222222"/><w:right w:val="single" w:sz="8" w:color="222222"/>`;
const cell = (w, body, { shade = "", vMerge = "", vAlign = "center" } = {}) =>
  `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${vMerge ? `<w:vMerge${vMerge === "restart" ? ' w:val="restart"' : ""}/>` : ""}<w:tcBorders>${border}</w:tcBorders>${shade ? `<w:shd w:val="clear" w:color="auto" w:fill="${shade}"/>` : ""}<w:vAlign w:val="${vAlign}"/></w:tcPr>${body}</w:tc>`;
const cpar = (runs, jc = "left") => `<w:p><w:pPr><w:spacing w:before="40" w:after="40"/><w:jc w:val="${jc}"/></w:pPr>${runs}</w:p>`;

// a picture: inline (the signature) or behind the text, filling the page (the pad, in the header)
const pic = (rid, n, cx, cy, behind) => {
  const g = `<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${n}" name="Picture ${n}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic>`;
  return behind
    ? `<w:r><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="0" behindDoc="1" locked="1" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="${n}" name="Letter pad"/><wp:cNvGraphicFramePr/>${g}</wp:anchor></w:drawing></w:r>`
    : `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${n}" name="Signature"/><wp:cNvGraphicFramePr/>${g}</wp:inline></w:drawing></w:r>`;
};
async function imgBytes(im, type) { // an <img> as PNG / JPEG bytes
  if (!im) return null;
  const c = document.createElement("canvas"); c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height;
  const g = c.getContext("2d"); if (type === "image/jpeg") { g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); } g.drawImage(im, 0, 0);
  const b = await new Promise(r => c.toBlob(r, type, 0.9)); return b ? { bytes: new Uint8Array(await b.arrayBuffer()), w: c.width, h: c.height } : null;
}

export async function bhcDocx({ settings: S = {}, items = [], date = new Date() }, { letterhead, signature } = {}) {
  const d = date instanceof Date ? date : new Date(date), dd = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
  const n = items.length, body = [];
  body.push(par(run("To,") + "<w:r><w:tab/></w:r>" + run(`Date : ${dd}`), { tabs: `<w:tabs><w:tab w:val="right" w:pos="${TW}"/></w:tabs>` }));
  for (const t of String(S.to || "").split("\n")) body.push(par(run(t)));
  body.push(par(run("Subject: ") + run(S.subject || "Fiji visa verification.", { b: true }), { before: 160 }));
  body.push(par(run("Dear Sir,"), { before: 280, after: 120 }));
  body.push(par(run(`This is for your kind notice that the ${n} (${words(n)}) work permit were issued by Fiji Immigration department for working purposes in Fiji, In order to ensure safe, orderly and regular migration, BMET thinks to be justified those work permit. Solicits your kind cooperation in this regard.`), { jc: "both", ind: '<w:ind w:firstLine="835"/>', after: 160 }));

  // the table: a company's cell spans its workers (one after another), as on the PDF
  const S9 = { sz: 18, font: SANS }, B9 = { ...S9, b: true }, S8 = { sz: 16, font: SANS }, B8 = { ...S8, b: true }; // the company in a smaller size, as in the letters typed by hand
  const head = `<w:tr><w:trPr><w:tblHeader/></w:trPr>${["SL", "Worker Name", "Passport No.", "Visa (WP No.)", "Company Name & Address"].map((t, i) => cell(COLW[i], cpar(run(t, B9), "center"), { shade: "D9D9D9" })).join("")}</w:tr>`;
  const key = c => `${(c?.name || "").trim().toLowerCase()}|${(c?.address || "").trim().toLowerCase()}`;
  const rows = items.map((it, i) => {
    const first = i === 0 || key(items[i - 1].company) !== key(it.company), next = i < n - 1 && key(items[i + 1].company) === key(it.company), c = it.company || {};
    const co = first ? [["Company: ", c.name], ["Address: ", c.address], ["E-Mail: ", c.email], ["Phone: ", c.phone]].filter(([, v]) => v && String(v).trim()).map(([l, v]) => cpar(run(l, B8) + run(v, S8))).join("") || cpar("") : cpar("");
    return `<w:tr><w:trPr><w:cantSplit/></w:trPr>${cell(COLW[0], cpar(run(`${i + 1}.`, S9)))}${cell(COLW[1], cpar(run(String(it.name || "").toUpperCase(), B9)))}${cell(COLW[2], cpar(run(it.passport || "", B9)))}${cell(COLW[3], cpar(run(String(it.wp || "").toUpperCase(), B9)))}${cell(COLW[4], co, { vMerge: first ? (next ? "restart" : "") : "continue" })}</w:tr>`;
  });
  body.push(`<w:tbl><w:tblPr><w:tblW w:w="${TW}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="70" w:type="dxa"/><w:right w:w="70" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${COLW.map(w => `<w:gridCol w:w="${w}"/>`).join("")}</w:tblGrid>${head}${rows.join("")}</w:tbl>`);

  // closing, the copy to BMET (left) and the signature (right)
  body.push(par(run("Under the above circumstances, may I, request you to attest the working visas corresponding to a company of Fiji."), { ind: '<w:ind w:left="288"/>', before: 320, after: 480, keep: true }));
  const sig = await imgBytes(signature, "image/png"), pad = await imgBytes(letterhead, "image/jpeg");
  const ccL = String(S.cc || "").split("\n").filter(Boolean), sgL = String(S.signer || "").split("\n").filter(Boolean), small = { sz: 22 };
  const left = par(run("Enclosure: As Stated")) + par("", { after: 300 }) + ccL.map(t => par(run(t, small))).join("");
  const sh = 864000, sw = sig ? Math.round(sh * sig.w / sig.h) : 0; // 2.4 cm high
  const right = par(run("With best regards,"), { jc: "center" }) + (sig ? par(pic("rIdSig", 2, sw, sh, false), { jc: "center" }) : par("", { after: 900 })) + sgL.map(t => par(run(t, small), { jc: "center" })).join("");
  const none = `<w:tcBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/></w:tcBorders>`;
  body.push(`<w:tbl><w:tblPr><w:tblW w:w="${TW}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblInd w:w="288" w:type="dxa"/></w:tblPr><w:tblGrid><w:gridCol w:w="${Math.round((TW - 288) * 0.52)}"/><w:gridCol w:w="${TW - 288 - Math.round((TW - 288) * 0.52)}"/></w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="${Math.round((TW - 288) * 0.52)}" w:type="dxa"/>${none}</w:tcPr>${left}</w:tc><w:tc><w:tcPr><w:tcW w:w="${TW - 288 - Math.round((TW - 288) * 0.52)}" w:type="dxa"/>${none}</w:tcPr>${right}</w:tc></w:tr></w:tbl>`);
  body.push(par(""));

  const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
  const sect = `<w:sectPr>${pad ? '<w:headerReference w:type="default" r:id="rIdHead"/>' : ""}<w:pgSz w:w="${PW}" w:h="${PH}"/><w:pgMar w:top="${MT}" w:right="${MR}" w:bottom="${MB}" w:left="${ML}" w:header="300" w:footer="300" w:gutter="0"/></w:sectPr>`;
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${NS}><w:body>${body.join("")}${sect}</w:body></w:document>`;
  const header = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr ${NS}>${par(pad ? pic("rIdPad", 1, 7560000, 10692000, true) : "")}</w:hdr>`;
  const rel = (id, type, target) => `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${type}" Target="${target}"/>`;
  const files = [
    ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>${pad ? '<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>' : ""}</Types>`],
    ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rel("rId1", "officeDocument", "word/document.xml")}</Relationships>`],
    ["word/document.xml", doc],
    ["word/_rels/document.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${pad ? rel("rIdHead", "header", "header1.xml") : ""}${sig ? rel("rIdSig", "image", "media/signature.png") : ""}</Relationships>`],
  ];
  if (pad) files.push(["word/header1.xml", header], ["word/_rels/header1.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rel("rIdPad", "image", "media/letterpad.jpeg")}</Relationships>`], ["word/media/letterpad.jpeg", pad.bytes]);
  if (sig) files.push(["word/media/signature.png", sig.bytes]);
  return zip(files, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
}
