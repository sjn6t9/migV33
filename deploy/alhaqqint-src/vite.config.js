import { defineConfig } from "vite"; import react from "@vitejs/plugin-react";
// Sizes are written in px in the CSS and built as rem, so the whole site grows and shrinks with the window (the html font-size in style.css).
// Hairlines (up to 2px), media queries and positions inside a drawing stay px.
const rem = { postcssPlugin: "px-to-rem", Declaration(d) { if (/admin\.css/.test(d.source?.input?.file || "") || d.prop === "transform-origin" || !d.value.includes("px")) return; const v = d.value.replace(/(^|[\s(,\/*+-])(-?\d*\.?\d+)px\b/g, (m, a, n) => Math.abs(n) <= 2 ? m : `${a}${+(n / 16).toFixed(5)}rem`); if (v !== d.value) d.value = v; } };
export default defineConfig(({ isSsrBuild }) => ({ plugins: [react()], css: { postcss: { plugins: [rem] } }, build: { assetsInlineLimit: 0, ...(!isSsrBuild && { rollupOptions: { input: ["index.html", "admin.html", "privacy.html"] } }) }, ssr: { noExternal: true }, define: isSsrBuild ? { "process.env.NODE_ENV": '"production"' } : {} }));
