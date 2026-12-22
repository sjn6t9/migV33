import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { loadState, store } from "./store.js";
import { toast } from "./actions.js";
import "./styles.css";
import "./apple-design.css";
import { initLang } from "./i18n.js";
import { applyTheme } from "./theme.js";

// shared job links look like /job/<id>; open them inside the app
const shared = location.pathname.match(/^\/job\/([a-z0-9]+)\/?$/i);
if (shared) history.replaceState(null, "", `/#job-${shared[1]}`);
// visiting-card QR codes point to /v/<member id>; show the verification page
const verify = location.pathname.match(/^\/v\/([a-z0-9]+)\/?$/i);
if (verify) history.replaceState(null, "", `/#verify-${verify[1]}`);
// money-receipt QR codes point to /r/<code>; show that receipt
const receipt = location.pathname.match(/^\/r\/([a-f0-9]{24})\/?$/i);
if (receipt) history.replaceState(null, "", `/#receipt-${receipt[1]}`);
const salary = location.pathname.match(/^\/s\/([a-f0-9]{24})\/?$/i); // salary receipt QR codes
if (salary) history.replaceState(null, "", `/#salary-${salary[1]}`);
const stmt = location.pathname.match(/^\/st\/([a-f0-9]{24})\/?$/i); // statement QR codes
if (stmt) history.replaceState(null, "", `/#statement-${stmt[1]}`);
const lpad = location.pathname.match(/^\/lp\/([A-Za-z0-9-]{6,40})\/?$/); // letter pad QR codes
if (lpad) history.replaceState(null, "", `/#lp-${lpad[1].toUpperCase()}`);
/* a page that the browser itself closed (iPhone: "A problem repeatedly occurred", out of memory): each step of the
   page's start is noted on this device; when the page opens again and the last visit did not end normally, the office is told
   where it stopped (Admin › Site settings › Page problems), so it can be fixed */
(() => {
  const K = "mam.crumb", rd = () => { try { return JSON.parse(localStorage.getItem(K) || "null"); } catch { return null; } };
  const wr = c => { try { localStorage.setItem(K, JSON.stringify(c)); } catch {} };
  const prev = rd();
  if (prev?.open && Date.now() - prev.at < 15 * 60e3) try {
    fetch("/api/clientError", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ msg: `The page closed by itself (browser crash) at: ${prev.steps[prev.steps.length - 1]?.s || "start"}`, stack: prev.steps.map(x => `${x.s} +${x.t}ms${x.d ? " " + JSON.stringify(x.d) : ""}`).join("\n"), url: prev.url, crash: 1 }) });
  } catch {}
  const t0 = Date.now(), c = { open: true, at: t0, url: location.href, steps: [{ s: "start", t: 0 }] }; wr(c);
  window.__crumb = (s, d) => { c.at = Date.now(); c.url = location.href; c.steps.push({ s: `${s} ${location.hash || ""}`.trim(), t: c.at - t0, ...(d ? { d } : {}) }); if (c.steps.length > 30) c.steps.splice(1, c.steps.length - 30); wr(c); };
  const end = () => { c.open = false; wr(c); }, back = () => { c.open = true; c.at = Date.now(); wr(c); };
  addEventListener("pagehide", end); document.addEventListener("visibilitychange", () => (document.hidden ? end() : back()));
  addEventListener("hashchange", () => window.__crumb("page"));
  setInterval(() => { if (!document.hidden) { c.at = Date.now(); wr(c); } }, 20000); // still open
})();
applyTheme();
loadState();
/* a page error shows a short message with Reload instead of a blank white page */
class Guard extends React.Component {
  constructor(p) { super(p); this.state = { err: null }; }
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err) { try { console.error("Page error:", err); fetch("/api/clientError", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ msg: String(err?.message || err).slice(0, 500), stack: String(err?.stack || "").slice(0, 1500), url: location.href }) }).catch(() => {}); } catch {} }
  render() {
    if (!this.state.err) return this.props.children;
    return <div style={{ maxWidth: 520, margin: "80px auto", padding: 24, fontFamily: "system-ui, sans-serif", textAlign: "center" }}>
      <h2>This page could not be shown</h2><p style={{ color: "#666" }}>Something went wrong while showing this page. Reload to try again.</p>
      <p style={{ color: "#999", fontSize: 12 }}>{String(this.state.err?.message || this.state.err).slice(0, 200)}</p>
      <button style={{ padding: "10px 18px", borderRadius: 8, border: 0, background: "#0b6b3a", color: "#fff", fontWeight: 600, cursor: "pointer" }} onClick={() => { try { sessionStorage.clear(); } catch {} location.hash = "#dashboard"; location.reload(); }}>Reload</button>
    </div>;
  }
}
initLang().finally(() => { window.__crumb?.("draw"); createRoot(document.getElementById("root")).render(<Guard><App /></Guard>); setTimeout(() => window.__crumb?.("shown"), 3000); });
// keep the page up to date: refresh when the tab comes back and every minute while it is open (unless a form is busy)
document.addEventListener("visibilitychange", () => { if (!document.hidden && !store.ui.busy) loadState(); });
// live updates: each second ask the server whether anything changed (a tiny request); if it did, reload the data.
// While someone is typing in a form the reload waits until they leave the field, so nothing they type is disturbed.
let checking = false, waiting = false;
const typing = () => { const a = document.activeElement; return !!a && (a.tagName === "TEXTAREA" || a.tagName === "SELECT" || (a.tagName === "INPUT" && !["button", "submit", "checkbox", "radio"].includes(a.type))); };
setInterval(async () => {
  if (document.hidden || checking || store.ui.busy) return;
  checking = true;
  try {
    const r = await fetch("/api/rev", { credentials: "same-origin", cache: "no-store" }); const j = await r.json();
    const meNow = store.S.session || null;
    if (j.rev !== store.S.rev || (j.me || null) !== meNow) waiting = true;
    // signed out by the server (6 hours with no work done): say so once
    if (meNow && !j.me && !store.ui.signingOut) { const who = store.S.users?.find(x => x.id === meNow); if (who && ["admin", "staff", "agent"].includes(who.role)) setTimeout(() => toast("You were signed out after 6 hours without any work. Sign in again."), 400); }
    if (waiting && !typing()) { waiting = false; await loadState(); }
  } catch { /* offline: try again next second */ }
  checking = false;
}, 1000);

// the sticky side menu starts just below the sticky header, whatever height the header has on this screen
(() => { let ro = null, seen = null;
  const watch = () => { const h = document.querySelector("header.top"); if (h === seen) return; seen = h; ro?.disconnect(); if (!h) return;
    ro = new ResizeObserver(() => document.documentElement.style.setProperty("--hdr-h", `${Math.ceil(h.getBoundingClientRect().height)}px`)); ro.observe(h); };
  new MutationObserver(watch).observe(document.body, { childList: true, subtree: true }); watch(); })();
