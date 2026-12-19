// Visa applications entry (KSA / Fiji): upload the passport copy first; the server reads it (OCR) and the entry's fields
// are filled in. Only empty fields are filled; anything that could not be read is typed by hand.
import React from "react";
import { LuScanLine, LuUpload, LuX, LuEye } from "react-icons/lu";
import { act, readUpload, toast } from "../actions.js";

export const PP_LABEL = { name: "Full name", passport: "Passport no.", sex: "Sex", dob: "Date of birth", birthPlace: "Birth place", issueDate: "Issue date", expiry: "Expiry date", authority: "Issue place", fatherName: "Father's name", motherName: "Mother's name", address: "Address", nationality: "Nationality" };

/** value: the upload ({ name, data }) or an existing file ({ id, name }); onFile(upload | null); onRead(fields) returns the labels it filled */
export function PpCopyRead({ value, onFile, onRead }) {
  const [busy, setBusy] = React.useState(false), [note, setNote] = React.useState("");
  React.useEffect(() => { if (!value && !busy) setNote(""); }, [value]); // the form was saved or cleared
  const pick = async e => {
    const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
    let up; try { up = await readUpload(f, { imageMax: 2400, pdfMaxMB: 10 }); } catch (err) { toast(err.message); return; }
    onFile(up); setBusy(true); setNote("Reading the passport copy…");
    const r = await act("pp.readCopy", { data: up.data }, { quiet: true }); setBusy(false);
    if (!r?.pp) { setNote("Could not read it. Fill the entry by hand."); return; }
    const filled = onRead(r.pp) || [];
    setNote(filled.length ? `Filled from the copy: ${filled.join(", ")}. Check them and fill in the rest.` : "Read, but the fields were already filled. Check them.");
  };
  const url = value?.data || (value?.id ? `/api/files/${value.id}` : "");
  const img = value && (/^data:image\//.test(value.data || "") || /\.(jpe?g|png|webp)$/i.test(value.name || ""));
  return <div className="pp-copy">
    {url && img ? <img src={url} alt="Passport copy" /> : <LuScanLine size={34} aria-hidden />}
    <div className="grow"><b>Passport copy</b>
      <div className="muted small">{note || (value ? value.name || "Passport copy" : "Upload the passport's data page (photo or PDF) first: the details are filled in automatically.")}</div></div>
    <span className="row6 nowrap">
      {url && <a className="btn sm" href={url} target="_blank" rel="noopener"><LuEye /> View</a>}
      <label className={`btn sm${value ? "" : " pri"}`}><LuUpload /> {busy ? "Reading…" : value ? "Change" : "Upload passport copy"}<input type="file" accept="application/pdf,image/*" hidden disabled={busy} onChange={pick} /></label>
      {value && !busy && <button type="button" className="btn sm link danger" aria-label="Remove the passport copy" onClick={() => { onFile(null); setNote(""); }}><LuX /></button>}
    </span>
  </div>;
}
