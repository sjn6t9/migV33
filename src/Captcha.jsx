// Robot check on sign-in, new accounts and public forms: Cloudflare Turnstile or Google reCAPTCHA ("I'm not a robot").
// It shows only when the admin has set the keys and switched it on (Site settings). The box's token goes with the form
// as "captcha" and the server checks it. Cloudflare's box also carries the form's name (action), which the server checks.
import React from "react";
import { store } from "./store.js";
import { toast } from "./actions.js";

const site = () => store.S.captchaSite || "";
const isCf = () => store.S.captchaKind === "cloudflare";
const SRC = {
  cloudflare: () => "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=__mamCaptcha&render=explicit",
  google: () => `https://www.google.com/recaptcha/api.js?onload=__mamCaptcha&render=explicit&hl=${encodeURIComponent((document.documentElement.lang || "en").slice(0, 2))}`,
};
const api = kind => kind === "cloudflare" ? window.turnstile : window.grecaptcha;
const loading = {};
function load(kind) {
  if (api(kind)?.render) return Promise.resolve(api(kind));
  if (loading[kind]) return loading[kind];
  loading[kind] = new Promise((res, rej) => {
    window.__mamCaptcha = () => res(api(kind));
    const s = document.createElement("script");
    s.src = SRC[kind](); s.async = true; s.defer = true;
    s.onerror = () => { loading[kind] = null; rej(new Error("The robot check could not load. Check the internet connection.")); };
    document.head.appendChild(s);
  });
  return loading[kind];
}
const ids = new Map(); // widget id → kind
/** every box on the page cleared again (after a form is sent: a token works only once) */
export function resetCaptcha() {
  document.querySelectorAll(".captcha-box input[name=captcha]").forEach(i => { i.value = ""; });
  for (const [id, kind] of ids) try { api(kind)?.reset(id); } catch { /* gone */ }
}
/** before sending: the check must be done when it is on */
export function captchaOk(d) {
  if (!site() || d.captcha) return true;
  toast(isCf() ? "Wait for the Cloudflare check to show “Success!” first." : "Tick “I'm not a robot” first."); return false;
}

/** action: which form this is (login, register, contact, track, verify, poster); the server expects the same */
export function Captcha({ action = "login" }) {
  const box = React.useRef(null), inp = React.useRef(null), key = site(), kind = isCf() ? "cloudflare" : "google";
  React.useEffect(() => {
    if (!key) return; let id = null, live = true;
    const set = t => { if (inp.current) inp.current.value = t || ""; };
    load(kind).then(g => { if (!live || !box.current) return;
      const opt = { sitekey: key, callback: set, "expired-callback": () => set(""), "error-callback": () => set("") };
      if (kind === "cloudflare") Object.assign(opt, { action, theme: ["light", "dark"].includes(document.documentElement.dataset.theme) ? document.documentElement.dataset.theme : "auto",
        language: (document.documentElement.lang || "auto").slice(0, 2), "refresh-expired": "auto", "timeout-callback": () => set("") });
      id = g.render(box.current, opt);
      ids.set(id, kind); }).catch(e => toast(e.message));
    return () => { live = false; if (id != null) { try { if (kind === "cloudflare") window.turnstile?.remove(id); } catch { /* gone */ } ids.delete(id); } };
  }, [key, kind, action]);
  if (!key) return null;
  return <div className={`captcha-box${kind === "cloudflare" ? " cf" : ""}`}><div ref={box} /><input type="hidden" name="captcha" ref={inp} /></div>;
}
