// Google reCAPTCHA ("I'm not a robot") on sign-in, new accounts and public forms. It shows only when the admin has set the
// keys and switched it on (Site settings). The ticked box's token goes with the form as "captcha" and the server checks it.
import React from "react";
import { store } from "./store.js";
import { toast } from "./actions.js";

const site = () => store.S.captchaSite || "";
let loading = null;
const ids = new Set();
function load() {
  if (window.grecaptcha?.render) return Promise.resolve(window.grecaptcha);
  if (loading) return loading;
  loading = new Promise((res, rej) => {
    window.__mamCaptcha = () => res(window.grecaptcha);
    const s = document.createElement("script"), hl = (document.documentElement.lang || "en").slice(0, 2);
    s.src = `https://www.google.com/recaptcha/api.js?onload=__mamCaptcha&render=explicit&hl=${encodeURIComponent(hl)}`;
    s.async = true; s.defer = true; s.onerror = () => { loading = null; rej(new Error("reCAPTCHA could not load. Check the internet connection.")); };
    document.head.appendChild(s);
  });
  return loading;
}
/** every box on the page unticked again (after a form is sent: a token works only once) */
export function resetCaptcha() { document.querySelectorAll(".captcha-box input[name=captcha]").forEach(i => { i.value = ""; }); try { for (const id of ids) window.grecaptcha?.reset(id); } catch { /* none */ } }
/** before sending: the box must be ticked when reCAPTCHA is on */
export function captchaOk(d) { if (!site() || d.captcha) return true; toast("Tick “I'm not a robot” first."); return false; }

export function Captcha() {
  const box = React.useRef(null), inp = React.useRef(null), key = site();
  React.useEffect(() => {
    if (!key) return; let id = null, live = true;
    load().then(g => { if (!live || !box.current) return;
      id = g.render(box.current, { sitekey: key, callback: t => { if (inp.current) inp.current.value = t; }, "expired-callback": () => { if (inp.current) inp.current.value = ""; }, "error-callback": () => { if (inp.current) inp.current.value = ""; } });
      ids.add(id); }).catch(e => toast(e.message));
    return () => { live = false; if (id != null) ids.delete(id); };
  }, [key]);
  if (!key) return null;
  return <div className="captcha-box"><div ref={box} /><input type="hidden" name="captcha" ref={inp} /></div>;
}
