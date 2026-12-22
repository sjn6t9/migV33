// Office documents › Letter Pad: the office's own letter pad. Each pad printed gets a number (under the QR code) that anyone can verify
// on the website. The admin can change everything on the pad: names, licence line, contacts, address, logo, colours, watermark.
import React from "react";
import { LuFileDown, LuPrinter, LuEye, LuSettings2, LuX, LuUpload, LuTrash2, LuPencil, LuBan, LuRotateCcw, LuSearch, LuFilePlus2, LuSave } from "react-icons/lu";
import { store, me } from "../store.js";
import { act, toast, confirmBox, readAsDataUrl } from "../actions.js";
import { canvasPdf } from "../contract.js";
import { saveBlob } from "../receipt.js";
import { Empty } from "../ui.jsx";
import { drawLetterPad } from "../letterPad.js";

const LP = () => store.S.letterpad || { conf: {}, list: [], verifyBase: "" };
const today = () => new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10);
const BLANK = { date: today(), ref: "", to: "", subject: "", body: "", blank: false, signerId: "" };
const signers = () => LP().conf.signers || [];
const signerById = id => signers().find(x => x.id === id) || null;

async function pdfOf(letter) { const L = LP(); return canvasPdf(await drawLetterPad(L.conf, letter, { base: L.verifyBase }), "a4"); }
const fileName = no => `Letter_Pad_${no}.pdf`;
async function out(letter, how) {
  const pdf = await pdfOf(letter);
  if (how === "print") { const w = window.open(URL.createObjectURL(pdf), "_blank"); if (!w) saveBlob(pdf, fileName(letter.no)); }
  else saveBlob(pdf, fileName(letter.no));
}

export function LetterPadTool() {
  const L = LP(), admin = me()?.role === "admin";
  const [v, setV] = React.useState(() => ({ ...BLANK, signerId: signers()[0]?.id || "" })), [edit, setEdit] = React.useState(null), [busy, setBusy] = React.useState(""), [prev, setPrev] = React.useState(""), [conf, setConf] = React.useState(false), [q, setQ] = React.useState("");
  const set = k => e => setV(o => ({ ...o, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  const preview = async () => { setBusy("p"); try { const [c] = await drawLetterPad(L.conf, { ...v, no: edit || "", signer: v.blank ? null : signerById(v.signerId) }, { base: L.verifyBase, preview: true }); setPrev(c.toDataURL("image/jpeg", 0.85)); } finally { setBusy(""); } };
  const go = async how => {
    if (!v.blank && !v.subject.trim() && !v.body.trim() && !v.to.trim()) return toast("Write the letter, or tick Blank letter pad.");
    setBusy(how);
    try {
      let no = edit;
      if (edit) { const r = await act("letterpad", { op: "edit", no: edit, ...v }, { quiet: true }); if (!r?.ok) return; }
      else { const r = await act("letterpad", { op: "issue", ...v }); if (!r?.no) return; no = r.no; }
      await out({ ...v, no, signer: v.blank ? null : signerById(v.signerId) }, how); toast(`Letter pad ${no}`); setV({ ...BLANK, date: today(), signerId: v.signerId }); setEdit(null); setPrev("");
    } finally { setBusy(""); }
  };
  const s = q.trim().toLowerCase(), list = L.list.filter(x => !s || [x.no, x.subject, x.to, x.ref, x.by].some(y => String(y || "").toLowerCase().includes(s)));
  return <div className="lp">
    <div className="row between od-wr"><div><h3>Letter Pad</h3><p className="muted small">Each letter pad printed gets its own number under the QR code. Anyone can check it on the website (Track / Verify › Letter pad, or by scanning the QR code).</p></div>
      {admin && <button className="btn sm" onClick={() => setConf(!conf)}><LuSettings2 /> {conf ? "Close design" : "Change the letter pad"}</button>}</div>
    {conf && admin && <PadSettings onDone={() => setConf(false)} />}
    <div className="lp-grid">
      <div className="card stack12">
        <h4>{edit ? `Edit letter pad ${edit}` : "New letter pad"}</h4>
        <label className="lp-chk"><input type="checkbox" checked={v.blank} onChange={set("blank")} /> Blank letter pad (only the pad, write by hand)</label>
        {!v.blank && <>
          <label className="f">Date<input type="date" value={v.date} onChange={set("date")} /></label>
          <label className="f">To<textarea rows={4} value={v.to} onChange={set("to")} placeholder={"The High Commissioner\nBangladesh High Commission, ..."} /></label>
          <label className="f">Subject<input type="text" value={v.subject} onChange={set("subject")} /></label>
          <label className="f">Letter<textarea rows={12} value={v.body} onChange={set("body")} placeholder={"Dear Sir,\n..."} /></label>
          <label className="f">Signed by<select value={v.signerId} onChange={set("signerId")}><option value="">No signature block</option>{signers().map(x => <option key={x.id} value={x.id}>{`${x.name}${x.title ? ` · ${x.title}` : ""}`}</option>)}</select></label></>}
        <div className="row6 od-wr">
          <button className="btn" disabled={!!busy} onClick={preview}><LuEye /> Preview</button>
          <button className="btn pri" disabled={!!busy} onClick={() => go("print")}><LuPrinter /> {busy === "print" ? "Making…" : "Print"}</button>
          <button className="btn" disabled={!!busy} onClick={() => go("pdf")}><LuFileDown /> {busy === "pdf" ? "Making…" : "Download PDF"}</button>
          {edit && <button className="btn link" onClick={() => { setEdit(null); setV({ ...BLANK, date: today(), signerId: signers()[0]?.id || "" }); setPrev(""); }}><LuX /> Cancel edit</button>}
        </div>
        <p className="muted small">{edit ? "The number stays the same." : "Print or Download PDF gives the pad its number."}</p>
      </div>
      <div className="lp-prev card">{prev ? <img src={prev} alt="Letter pad preview" /> : <Empty>Press Preview to see the letter pad.</Empty>}</div>
    </div>
    <div className="card mt14">
      <div className="row between od-wr"><h4>{`Letter pads made (${L.list.length})`}</h4>
        <label className="od-search"><LuSearch /><input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search number, subject, to" /></label></div>
      {list.length ? <div className="tbl"><table><thead><tr><th>Number</th><th>Date</th><th>Subject / To</th><th>By</th><th>Action</th></tr></thead><tbody>
        {list.slice(0, 200).map(x => <tr key={x.no} className={x.void ? "muted" : ""}>
          <td className="num nowrap"><b>{x.no}</b>{x.void && <div className="small danger">Cancelled</div>}</td><td className="nowrap">{x.date}</td>
          <td>{x.blank ? <span className="muted">Blank pad</span> : <>{x.subject || "—"}<div className="muted small">{String(x.to || "").split("\n")[0]}</div></>}</td>
          <td className="small">{x.by}</td>
          <td className="nowrap"><div className="row6">
            {!x.void && <button className="btn sm" onClick={() => out(x, "print")}><LuPrinter /> Print</button>}
            {!x.void && <button className="btn sm" onClick={() => out(x, "pdf")}><LuFileDown /> PDF</button>}
            {!x.void && !x.blank && <button className="btn sm" onClick={() => { setEdit(x.no); setV({ date: x.date, ref: x.ref, to: x.to, subject: x.subject, body: x.body, blank: false, signerId: x.signer?.id || "" }); setPrev(""); scrollTo(0, 0); }}><LuPencil /> Edit</button>}
            {admin && <button className="btn sm link danger" onClick={() => confirmBox(x.void ? `Make letter pad ${x.no} valid again?` : `Cancel letter pad ${x.no}? Checking its number will then say it was cancelled.`, () => act("letterpad", { op: "void", no: x.no, undo: !!x.void }), x.void ? "Make valid" : "Cancel it")}>{x.void ? <LuRotateCcw /> : <LuBan />}</button>}
          </div></td></tr>)}
      </tbody></table></div> : <Empty>{q ? "No letter pad matches." : "No letter pad made yet."}</Empty>}
    </div>
  </div>;
}

/* admin: everything on the pad */
function PadSettings({ onDone }) {
  const c0 = LP().conf, [c, setC] = React.useState({ ...c0, logo: undefined }), [logo, setLogo] = React.useState(undefined), [busy, setBusy] = React.useState(false);
  const set = k => e => setC(o => ({ ...o, [k]: e.target.value }));
  const pick = async e => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; if (!/^image\//.test(f.type)) return toast("Choose a picture (PNG with a clear background is best).");
    if (f.size > 3.5 * 1048576) return toast("The picture is too big (3.5 MB at most)."); setLogo({ name: f.name, data: await readAsDataUrl(f) }); };
  const saveIt = async () => { setBusy(true); const r = await act("letterpad", { op: "settings", conf: { ...c, ...(logo !== undefined ? { logo } : {}) } }); setBusy(false); if (r?.ok) { toast("Letter pad saved."); onDone(); } };
  const F = (k, l, ph) => <label className="f">{l}<input type="text" value={c[k] || ""} onChange={set(k)} placeholder={ph} /></label>;
  const shown = logo === null ? null : logo?.data || c0.logo?.data || "/brand/logo-w320.webp?v=2";
  return <div className="card stack12 mt8 lp-set">
    <div className="fgrid">{F("nameEn", "Office name (English)")}{F("nameBn", "Office name (Bangla)")}</div>
    {F("licence", "Line under the name", "Government Licensed Recruiting Agency - RL1217")}
    <div className="fgrid">{F("phone", "Mobile number(s)")}{F("email", "Email")}</div>
    <div className="fgrid">{F("site", "Website", "www.mamandmam.bd")}{F("prefix", "Letter pad number starts with", "LP1217")}</div>
    {F("address", "Address")}
    <div className="fgrid">
      <label className="f">QR code opens<select value={c.qr || "verify"} onChange={set("qr")}><option value="verify">The website's check page for this pad (www…/lp/number)</option><option value="site">The website only</option></select></label>
      <label className="f">{`Watermark (logo in the middle): ${c.mark ?? 8}%`}<input type="range" min="0" max="30" value={c.mark ?? 8} onChange={set("mark")} /></label></div>
    <div className="row6 od-wr"><label className="f lp-col">Colour 1<input type="color" value={c.color1 || "#0b6b3a"} onChange={set("color1")} /></label><label className="f lp-col">Colour 2<input type="color" value={c.color2 || "#c8102e"} onChange={set("color2")} /></label>
      <div className="lp-logo">{shown && <img src={shown} alt="Logo" />}<div className="row6"><label className="btn sm"><LuUpload /> Logo<input type="file" accept="image/*" hidden onChange={pick} /></label>
        {(c0.logo || logo) && logo !== null && <button className="btn sm link danger" onClick={() => setLogo(null)}><LuTrash2 /> Office logo</button>}</div></div></div>
    <div className="row6"><button className="btn pri" disabled={busy} onClick={saveIt}><LuSave /> Save</button><button className="btn link" onClick={onDone}><LuX /> Close</button></div>
    <Signers />
  </div>;
}

/* the people who sign letters, with their signature pictures (admin) */
function Signers() {
  const [ed, setEd] = React.useState(null);
  return <div className="stack12 mt8"><h4>Who signs the letters</h4>
    {signers().map(x => <div key={x.id} className="lp-signer">
      {x.sig?.data ? <img src={x.sig.data} alt="Signature" /> : <span className="muted small">No signature</span>}
      <div className="grow"><b>{x.name}</b><div className="muted small">{[x.title, x.org, x.mobile, x.email].filter(Boolean).join(" · ")}</div></div>
      <button className="btn sm" onClick={() => setEd(x)}><LuPencil /> Edit</button>
      <button className="btn sm link danger" onClick={() => confirmBox(`Remove ${x.name} from the people who sign letters?`, () => act("letterpad", { op: "signer", id: x.id, remove: true }), "Remove")}><LuTrash2 /></button></div>)}
    {ed ? <SignerForm x={ed} onDone={() => setEd(null)} /> : <div><button className="btn sm" onClick={() => setEd({})}><LuFilePlus2 /> Add a person</button></div>}
  </div>;
}
function SignerForm({ x, onDone }) {
  const [v, setV] = React.useState({ name: x.name || "", title: x.title || "", org: x.org || "Mam & Mam Overseas Ltd. (RL1217)", mobile: x.mobile || "", email: x.email || "" }), [sig, setSig] = React.useState(undefined);
  const set = k => e => setV(o => ({ ...o, [k]: e.target.value }));
  const pick = async e => { const f = e.target.files?.[0]; e.target.value = ""; if (!f) return; if (!/^image\//.test(f.type)) return toast("Choose a picture of the signature (PNG or JPG).");
    if (f.size > 2.5 * 1048576) return toast("The picture is too big (2.5 MB at most)."); setSig({ name: f.name, data: await readAsDataUrl(f) }); };
  const shown = sig === null ? null : sig?.data || x.sig?.data;
  const saveIt = async () => { const r = await act("letterpad", { op: "signer", id: x.id, signer: { ...v, ...(sig !== undefined ? { sig } : {}) } }); if (r?.ok) { toast("Saved."); onDone(); } };
  return <div className="card stack12 lp-sform">
    <div className="fgrid"><label className="f">Name<input type="text" value={v.name} onChange={set("name")} /></label><label className="f">Designation<input type="text" value={v.title} onChange={set("title")} placeholder="Managing Director" /></label></div>
    <label className="f">Office line<input type="text" value={v.org} onChange={set("org")} /></label>
    <div className="fgrid"><label className="f">Mobile<input type="text" value={v.mobile} onChange={set("mobile")} /></label><label className="f">E-mail<input type="text" value={v.email} onChange={set("email")} /></label></div>
    <div className="lp-logo">{shown && <img src={shown} alt="Signature" />}<label className="btn sm"><LuUpload /> Signature picture<input type="file" accept="image/*" hidden onChange={pick} /></label>
      {shown && <button className="btn sm link danger" onClick={() => setSig(null)}><LuTrash2 /> Remove</button>}</div>
    <p className="muted small">A signature on white paper, photographed or scanned: the white does not show on the letter pad.</p>
    <div className="row6"><button className="btn pri" onClick={saveIt}><LuSave /> Save</button><button className="btn link" onClick={onDone}><LuX /> Cancel</button></div>
  </div>;
}
