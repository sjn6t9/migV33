import { hydrateRoot, createRoot } from "react-dom/client"; import App from "./App.jsx"; import { DEFAULTS } from "./site.js"; import "./style.css";
const el = document.getElementById("root"), app = <App site={window.__SITE__ || DEFAULTS} />;
el.firstElementChild ? hydrateRoot(el, app) : createRoot(el).render(app);
