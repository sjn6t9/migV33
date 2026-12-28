import { hydrateRoot, createRoot } from "react-dom/client"; import App from "./App.jsx"; import { DEFAULTS, lang, where } from "./site.js"; import "./style.css";
const at = window.__PAGE__ || {}; where.kind = at.kind || "home"; lang.now = at.lang === "bn" ? "bn" : "en";
const el = document.getElementById("root"), app = <App site={window.__SITE__ || DEFAULTS} />;
el.firstElementChild ? hydrateRoot(el, app) : createRoot(el).render(app);
