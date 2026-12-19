// Admin panel › Job circulars: tick jobs → Generate poster (all the jobs on one picture, each with the profession's
// picture and the country's flag) → Save; saved posters stay below the list to download or share again.
import React from "react";
import { LuImage, LuDownload, LuShare2, LuSave, LuTrash2, LuLink, LuLoaderCircle, LuX, LuSparkles, LuKeyRound, LuRefreshCw, LuCamera } from "react-icons/lu";
import { store } from "../store.js";
import { act, toast, confirmBox, readAsDataUrl } from "../actions.js";
import { ModalFrame } from "../ui.jsx";
import { renderJobPoster, tradeUrl } from "../poster.js";

const fdate = iso => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const fname = t => `${String(t || "job-poster").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase().slice(0, 60) || "job-poster"}.jpg`;
const linkOf = id => `${location.origin}/api/files/${id}`;
async function shareFile(url, name, title) {
  try { const b = await (await fetch(url)).blob(), f = new File([b], name, { type: b.type || "image/jpeg" });
    if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], title }); return; } } catch (e) { if (e?.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(url); toast("This device cannot share pictures from here: the poster's link was copied."); } catch { toast(url); }
}
const download = (url, name) => { const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); };

export function PosterMaker({ ids, onClose, onSaved }) {
  const jobs = ids.map(id => (store.S.jobs || []).find(j => j.id === id)).filter(Boolean);
  const [title, setTitle] = React.useState(""), [img, setImg] = React.useState(""), [blob, setBlob] = React.useState(null), [busy, setBusy] = React.useState(false), [err, setErr] = React.useState("");
  const draw = React.useCallback(async t => {
    setErr("");
    try { const b = await renderJobPoster(jobs, { settings: store.S.settings || {}, photos: store.S.profPhotos || {}, title: t, site: location.host.replace(/^admin\./, "www.") });
      setBlob(b); setImg(old => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(b); }); }
    catch (e) { setErr(e.message || "The poster could not be made in this browser."); }
  }, [ids.join()]);
  React.useEffect(() => { draw(""); }, [draw]);
  const save = async () => { if (!blob) return; setBusy(true);
    const r = await act("admin.poster", { op: "save", title: title.trim(), jobs: jobs.map(j => j.id), file: { name: fname(title || jobs.map(j => j.title).join(" ")), data: await readAsDataUrl(blob) } });
    setBusy(false); if (r) { onSaved?.(r); onClose(); } };
  return <div className="poster-mk">
    <h3 className="m0"><LuImage /> {`Job poster · ${jobs.length} job${jobs.length > 1 ? "s" : ""}`}</h3>
    <div className="row6 mt10"><input type="text" value={title} maxLength={80} onChange={e => setTitle(e.target.value)} placeholder="Headline on the poster (optional), e.g. Fiji & Malaysia jobs" style={{ flex: 1 }} />
      <button type="button" className="btn" onClick={() => draw(title.trim())}>Update</button></div>
    <div className="poster-prev mt10">{img ? <img src={img} alt="Job poster" /> : err ? <p className="err-txt">{err}</p> : <span className="muted small row6"><LuLoaderCircle className="spin" /> Making the poster…</span>}</div>
    <div className="row6 mt12 wrap-r">
      <button type="button" className="btn pri" disabled={!blob || busy} onClick={save}><LuSave /> {busy ? "Saving…" : "Save poster"}</button>
      <button type="button" className="btn" disabled={!img} onClick={() => download(img, fname(title || "job-poster"))}><LuDownload /> Download</button>
      <button type="button" className="btn" disabled={!img} onClick={() => shareFile(img, fname(title || "job-poster"), title || "Jobs")}><LuShare2 /> Share</button>
      <button type="button" className="btn link" onClick={onClose}><LuX /> Close</button>
    </div>
  </div>;
}

export function SavedPosters() {
  const L = store.S.posters || [], [view, setView] = React.useState(null);
  if (!L.length) return null;
  return <div className="card mt16">
    <h3 className="m0"><LuImage /> {`Saved posters (${L.length})`}</h3>
    <p className="muted small">Saved job posters, to download or share again. The link opens the poster for anyone.</p>
    <div className="poster-grid">{L.map(p => { const url = `/api/files/${p.file.id}`;
      return <div key={p.id} className="poster-it">
        <button type="button" className="poster-th" onClick={() => setView(p)} aria-label={`Open the poster ${p.title}`}><img src={url} alt={p.title} loading="lazy" /></button>
        <b className="small poster-t" data-notr>{p.title}</b>
        <span className="muted tiny-d">{`${p.jobs.length} job${p.jobs.length > 1 ? "s" : ""} · ${fdate(p.at)} · ${p.by}`}</span>
        <div className="row6 wrap-r">
          <button type="button" className="btn sm" onClick={() => shareFile(url, p.file.name, p.title)}><LuShare2 /> Share</button>
          <button type="button" className="btn sm" onClick={() => download(url, p.file.name)} aria-label="Download"><LuDownload /></button>
          <button type="button" className="btn sm" onClick={async () => { try { await navigator.clipboard.writeText(linkOf(p.file.id)); toast("Link copied."); } catch { toast(linkOf(p.file.id)); } }} aria-label="Copy link"><LuLink /></button>
          <button type="button" className="btn sm link danger" onClick={() => confirmBox(`Delete the poster “${p.title}”?`, () => act("admin.poster", { op: "delete", id: p.id }), "Delete")} aria-label="Delete"><LuTrash2 /></button>
        </div>
      </div>; })}</div>
    {view && <ModalFrame wide onClose={() => setView(null)}><div className="poster-prev"><img src={`/api/files/${view.file.id}`} alt={view.title} /></div>
      <div className="row6 mt12"><button className="btn pri" onClick={() => shareFile(`/api/files/${view.file.id}`, view.file.name, view.title)}><LuShare2 /> Share</button><button className="btn" onClick={() => download(`/api/files/${view.file.id}`, view.file.name)}><LuDownload /> Download</button></div></ModalFrame>}
  </div>;
}

/* the profession pictures: ChatGPT makes one for each job title that has none (the admin's OpenAI key) */
export function ProfPictures() {
  const S = store.S, AI = S.ai || {}, admin = (S.users || []).find(x => x.id === S.session)?.role === "admin", P = S.profPhotos || {};
  const [key, setKey] = React.useState(""), [busy, setBusy] = React.useState({}), [open, setOpen] = React.useState(false), [drawn, setDrawn] = React.useState({});
  const titles = [...new Map((S.jobs || []).map(j => [String(j.title || "").trim().toLowerCase().replace(/\s+/g, " "), j])).values()].filter(j => j.title);
  React.useEffect(() => { const m = {}; for (const j of titles) { const k = j.title.trim().toLowerCase(); if (!drawn[k]) try { m[k] = tradeUrl(j); } catch {} } if (Object.keys(m).length) setDrawn(d => ({ ...d, ...m })); }, [titles.length]);
  /* a photo picked on the phone or computer: cut to a square from the middle (1024 × 1024) and saved for this job */
  const upload = async (j, file) => { if (!file) return; const k = j.title.trim().toLowerCase(); setBusy(b => ({ ...b, [k]: 1 }));
    try { const url = URL.createObjectURL(file), img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error("This photo could not be opened.")); i.src = url; });
      const S2 = 1024, c = document.createElement("canvas"); c.width = c.height = S2; const g = c.getContext("2d"), m = Math.min(img.naturalWidth, img.naturalHeight);
      g.drawImage(img, (img.naturalWidth - m) / 2, (img.naturalHeight - m) / 2, m, m, 0, 0, S2, S2); URL.revokeObjectURL(url);
      await act("admin.profPhoto", { op: "upload", name: j.title, file: { name: `${k.replace(/[^a-z0-9]+/g, "-")}.jpg`, data: c.toDataURL("image/jpeg", 0.9) } });
    } catch (e) { toast(e.message); }
    setBusy(b => ({ ...b, [k]: 0 })); };
  const make = async j => { const k = j.title.trim().toLowerCase(); setBusy(b => ({ ...b, [k]: 1 })); await act("admin.profPhoto", { name: j.title, category: j.category }); setBusy(b => ({ ...b, [k]: 0 })); };
  return <div className="card mt16">
    <div className="row between"><h3 className="m0"><LuSparkles /> Profession pictures (ChatGPT)</h3>
      <span className={`pill ${AI.on ? "ok" : ""}`}>{AI.on ? "On" : "Off"}</span></div>
    <p className="muted small">{AI.on ? "When a job is posted and its profession has no picture yet, ChatGPT makes one by itself (about a minute). The picture goes on the job's photocard and on job posters." : "Add the office's OpenAI (ChatGPT) API key: then every new profession gets its picture made by itself."}</p>
    {AI.err && <p className="err-txt small">{`Last error: ${AI.err.text}`}</p>}
    {admin && (AI.on && !open ? <div className="row6 small"><LuKeyRound /> <span data-notr>{AI.key}</span><button type="button" className="btn sm link" onClick={() => setOpen(true)}>Change key</button>
        <button type="button" className="btn sm link danger" onClick={() => confirmBox("Remove the ChatGPT key? New jobs will use the drawn pictures.", () => act("admin.aiKey", { op: "remove" }), "Remove")}>Remove</button></div>
      : <div className="row6 wrap-r"><input type="password" autoComplete="off" value={key} onChange={e => setKey(e.target.value)} placeholder="sk-… (platform.openai.com › API keys)" style={{ flex: 1, minWidth: 220 }} />
        <button type="button" className="btn pri" disabled={!key.trim()} onClick={async () => { if (await act("admin.aiKey", { key: key.trim() })) { setKey(""); setOpen(false); } }}><LuKeyRound /> Save key</button>
        {open && <button type="button" className="btn link" onClick={() => setOpen(false)}>Cancel</button>}</div>)}
    {titles.length > 0 && <div className="prof-grid">{titles.map(j => { const k = j.title.trim().toLowerCase(), id = P[k], b = busy[k] || (AI.busy || []).includes(k.replace(/\s+/g, " "));
      return <div key={k} className="prof-it"><label className="prof-ph" title="Click to upload this job's photo">
          <img src={id ? `/api/files/${id}` : drawn[k] || ""} alt="" className={id ? "" : "drawn"} />
          <span className="prof-up">{b ? <LuLoaderCircle className="spin" /> : <LuCamera />} {b ? "…" : "Upload photo"}</span>
          <input type="file" accept="image/*" hidden disabled={!!b} onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; upload(j, f); }} /></label>
        <b className="small" data-notr>{j.title}</b><span className="muted tiny-d">{id ? "Photo" : "Drawn picture"}</span>
        {AI.on && <button type="button" className="btn sm" disabled={!!b} onClick={() => make(j)}>{b ? <><LuLoaderCircle className="spin" /> Making…</> : id ? <><LuRefreshCw /> Make again</> : <><LuSparkles /> Make with ChatGPT</>}</button>}
      </div>; })}</div>}
  </div>;
}
