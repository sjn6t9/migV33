import { hydrateRoot, createRoot } from "react-dom/client"; import App from "./App.jsx"; import "./style.css";
const el = document.getElementById("root");
el.firstElementChild ? hydrateRoot(el, <App />) : createRoot(el).render(<App />);
