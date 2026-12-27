import { useEffect, useRef } from "react";
import land from "./land.json"; import { DHAKA } from "./site.js";
const R = Math.PI / 180, vec = (lon, lat) => { const c = Math.cos(lat * R); return [c * Math.sin(lon * R), Math.sin(lat * R), c * Math.cos(lon * R)]; };
const DOTS = []; for (let i = 0; i < land.length; i += 2) DOTS.push(vec(land[i] / 10, land[i + 1] / 10));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function slerp(a, b, t) { const w = Math.acos(Math.min(1, dot(a, b))), s = Math.sin(w), x = Math.sin((1 - t) * w) / s, y = Math.sin(t * w) / s; return a.map((v, i) => v * x + b[i] * y); }
function sun() { // where the sun is overhead now
  const d = new Date(), day = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5;
  return vec((12 - d.getUTCHours() - d.getUTCMinutes() / 60) * 15, -23.44 * Math.cos((day + 10) * 2 * Math.PI / 365));
}
const ease = t => 1 - (1 - t) ** 3, HOME = vec(DHAKA.lon, DHAKA.lat);

/* The earth seen from space, lit by the real sun, with the flight from Dhaka to `place`. It redraws only while something moves. */
export default function Globe({ place, onDrag }) {
  const ref = useRef(null), api = useRef(null), cb = useRef(onDrag); cb.current = onDrag;
  useEffect(() => {
    const cv = ref.current, g = cv.getContext("2d"), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, u = 1, raf = 0, view = { lon: 78, lat: 16 }, from = view, to = view, start = 0, prog = 1, dest = null, drag = null, shown = true;
    const aim = p => { const m = slerp(HOME, vec(p.lon, p.lat), .5); return { lon: Math.atan2(m[0], m[2]) / R, lat: Math.asin(m[1]) / R * .8 }; };
    function draw() {
      const r = Math.min(W, H) * .43, cx = W / 2, cy = H / 2, a = view.lon * R, b = view.lat * R, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      const rot = v => { const x = v[0] * ca - v[2] * sa, z = v[0] * sa + v[2] * ca; return [x, v[1] * cb - z * sb, v[1] * sb + z * cb]; };
      g.clearRect(0, 0, W, H);
      const s = sun(), sr = rot(s);
      let q = g.createRadialGradient(cx, cy, r * .96, cx, cy, r * 1.16); q.addColorStop(0, "rgba(126,160,255,.34)"); q.addColorStop(1, "rgba(126,160,255,0)");
      g.fillStyle = q; g.beginPath(); g.arc(cx, cy, r * 1.16, 0, 7); g.fill();
      q = g.createRadialGradient(cx + sr[0] * r * .7, cy - sr[1] * r * .7, 0, cx, cy, r * 1.5); q.addColorStop(0, sr[2] > -.3 ? "#3a5fc4" : "#1c3580"); q.addColorStop(.6, "#1a3179"); q.addColorStop(1, "#0f1e4d");
      g.fillStyle = q; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
      const size = r * .0088, lit = new Path2D(), dim = new Path2D();
      for (const v of DOTS) { const p = rot(v); if (p[2] < .04) continue; const k = size * (.45 + .55 * p[2]), t = dot(v, s) > -.05 ? lit : dim, x = cx + p[0] * r, y = cy - p[1] * r; t.moveTo(x + k, y); t.arc(x, y, k, 0, 7); }
      g.fillStyle = "#7f9ae6"; g.fill(dim); g.fillStyle = "#f3dfae"; g.fill(lit);
      if (!dest) return;
      const D = vec(dest.lon, dest.lat), lift = Math.min(.3, Math.acos(dot(HOME, D)) * .24), pt = t => { const k = 1 + lift * Math.sin(Math.PI * t), p = rot(slerp(HOME, D, t)); return [cx + p[0] * r * k, cy - p[1] * r * k, p[2] < 0 && Math.hypot(p[0], p[1]) * k < 1]; };
      const line = (end, color, w, dash) => { g.beginPath(); let pen = false; for (let i = 0; i <= 80; i++) { const p = pt(end * i / 80); if (p[2]) { pen = false; continue; } pen ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); pen = true; } g.strokeStyle = color; g.lineWidth = w; g.setLineDash(dash); g.stroke(); g.setLineDash([]); };
      g.lineCap = "round"; line(1, "rgba(255,255,255,.35)", 1.2 * u, [2 * u, 6 * u]); line(prog, "#ffc95c", 2.6 * u, []);
      const city = (v, name, right) => { const p = rot(v); if (p[2] < 0) return; const x = cx + p[0] * r, y = cy - p[1] * r;
        g.fillStyle = "rgba(255,201,92,.28)"; g.beginPath(); g.arc(x, y, 10 * u, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, 4 * u, 0, 7); g.fill();
        g.font = `600 ${15 * u}px 'Albert Sans Variable', sans-serif`; g.textAlign = right ? "left" : "right"; g.textBaseline = "middle"; g.lineWidth = 5 * u; g.lineJoin = "round"; g.strokeStyle = "rgba(15,30,77,.85)";
        const tx = x + (right ? 15 : -15) * u; g.strokeText(name, tx, y + 13 * u); g.fillText(name, tx, y + 13 * u); };
      city(HOME, "Dhaka", true); city(D, dest.city, false);
      if (prog > .02 && prog < 1) { const p = pt(prog), n = pt(Math.max(0, prog - .02)); if (!p[2]) { g.save(); g.translate(p[0], p[1]); g.rotate(Math.atan2(p[1] - n[1], p[0] - n[0])); g.scale(u, u); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(11, 0); g.lineTo(-7, 7); g.lineTo(-3, 0); g.lineTo(-7, -7); g.closePath(); g.fill(); g.restore(); } }
    }
    function tick(t) {
      raf = 0; const e = Math.min(1, (t - start) / 1100), k = ease(e);
      if (!drag) view = { lon: from.lon + (to.lon - from.lon) * k, lat: from.lat + (to.lat - from.lat) * k };
      prog = Math.max(0, Math.min(1, (t - start - 350) / 1900)); draw();
      if (prog < 1 && shown) raf = requestAnimationFrame(tick);
    }
    const kick = () => { if (!raf && shown) raf = requestAnimationFrame(tick); };
    api.current = p => { dest = p; from = view; to = aim(p); if (calm) { view = to; prog = 1; draw(); return; } start = performance.now(); prog = 0; kick(); };
    const ro = new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio || 1); u = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); draw(); }); ro.observe(cv);
    const io = new IntersectionObserver(([x]) => { shown = x.isIntersecting; if (shown && prog < 1) kick(); }); io.observe(cv);
    const clock = setInterval(() => { if (shown && !raf) draw(); }, 60000);
    const down = e => { drag = [e.clientX, e.clientY, view]; cv.setPointerCapture(e.pointerId); cb.current?.(); };
    const move = e => { if (!drag) return; const k = 90 / (Math.min(W, H) * .43); view = { lon: drag[2].lon - (e.clientX - drag[0]) * k * .7, lat: Math.max(-60, Math.min(70, drag[2].lat + (e.clientY - drag[1]) * k * .7)) }; if (!raf) draw(); };
    const up = () => { if (drag) { from = to = view; drag = null; } };
    cv.addEventListener("pointerdown", down); cv.addEventListener("pointermove", move); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    document.fonts?.ready.then(() => !raf && draw());
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); clearInterval(clock); cv.removeEventListener("pointerdown", down); cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerup", up); cv.removeEventListener("pointercancel", up); };
  }, []);
  useEffect(() => { api.current?.(place); }, [place]);
  return <canvas ref={ref} className="globe" aria-hidden="true" />;
}
