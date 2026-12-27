import { defineConfig } from "vite"; import react from "@vitejs/plugin-react";
export default defineConfig(({ isSsrBuild }) => ({ plugins: [react()], build: { assetsInlineLimit: 0, ...(!isSsrBuild && { rollupOptions: { input: ["index.html", "admin.html"] } }) }, ssr: { noExternal: true }, define: isSsrBuild ? { "process.env.NODE_ENV": '"production"' } : {} }));
