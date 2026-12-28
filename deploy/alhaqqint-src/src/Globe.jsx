import { useEffect, useRef } from "react";
import land from "./land.json"; import { DHAKA } from "./site.js"; import { SPOTS } from "./world.js";
const R = Math.PI / 180, vec = (lon, lat) => { const c = Math.cos(lat * R); return [c * Math.sin(lon * R), Math.sin(lat * R), c * Math.cos(lon * R)]; };
const DOTS = []; for (let i = 0; i < land.length; i += 2) DOTS.push(vec(land[i] / 10, land[i + 1] / 10));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function slerp(a, b, t) { const w = Math.acos(Math.min(1, dot(a, b))), s = Math.sin(w), x = Math.sin((1 - t) * w) / s, y = Math.sin(t * w) / s; return a.map((v, i) => v * x + b[i] * y); }
function sun() { // where the sun is overhead now
  const d = new Date(), day = (Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(d.getUTCFullYear(), 0, 0)) / 864e5;
  return vec((12 - d.getUTCHours() - d.getUTCMinutes() / 60) * 15, -23.44 * Math.cos((day + 10) * 2 * Math.PI / 365));
}
const HOME = vec(DHAKA.lon, DHAKA.lat);

const PORTS = SPOTS.map(w => [vec(w.lon, w.lat), w]); // the airports drawn as dots, without the countries that are switched off
// an airliner from above, nose to the right, 40 units long
const PLANE = "M20 0C20 1.500 17.500 2.300 14 2.300L5.500 2.300L-4.500 16.500L-8 16.500L-3 2.300L-11.500 1.900L-15.500 6.600L-18 6.600L-15.800 0L-18 -6.600L-15.500 -6.600L-11.500 -1.900L-3 -2.300L-8 -16.500L-4.500 -16.500L5.500 -2.300L14 -2.300C17.500 -2.300 20 -1.500 20 0ZM3.500 6.200L6.600 6.200L6.600 8.300L2 8.300ZM3.500 -6.200L6.600 -6.200L6.600 -8.300L2 -8.300Z";

/* The earth seen from space, lit by the real sun, with an airliner that flies once from Dhaka to `place` while the earth turns under it, and a point for the airport of every country, which can be
   tapped. The earth is drawn once into a picture and drawn again only when it turns. */

export default function Globe({ place, off, onDrag, onPick, onLand }) {
  const ref = useRef(null), api = useRef(null), cb = useRef(null); cb.current = { onDrag, onPick, onLand };
  useEffect(() => {
    const ports = PORTS.filter(([, w]) => !off.includes(w.cc));
    const cv = ref.current, screen = cv.getContext("2d"), back = document.createElement("canvas"), earth = back.getContext("2d"), plane = new Path2D(PLANE), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, vis = 0, u = 1, raf = 0, view = { lon: 78, lat: 16 }, trip = null, last = 0, clockT = 0, follow = true, prog = 1, air = .55, px = 1, seen = "", dest = null, drag = null, shown = true;
    // where the camera looks along the route: over the airliner and a little south of it, so that the arc shows. A route over the Arctic turns the earth
    // evenly instead, as the longitude there changes all at once. The nearer the place, the slower the flight.
    function plan(p) {
      const D = vec(p.lon, p.lat), w = Math.acos(dot(HOME, D)), n = 120, lon = [], lat = [];
      for (let i = 0; i <= n; i++) { const v = slerp(HOME, D, i / n), o = Math.atan2(v[0], v[2]) / R; lat.push(Math.asin(v[1]) / R); lon.push(i ? lon[i - 1] + ((o - lon[i - 1]) % 360 + 540) % 360 - 180 : o); }
      const near = Math.max(0, Math.min(1, (72 - Math.max(...lat.map(Math.abs))) / 20)), look = t => { const x = t * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, mix = a => a[i] + (a[i + 1] - a[i]) * f, even = lon[0] + (lon[n] - lon[0]) * t;
        return { lon: even + (mix(lon) - even) * near, lat: Math.max(-48, Math.min(50, mix(lat) * .9 - 9)) }; };
      const a = look(0), d = ((a.lon - view.lon) % 360 + 540) % 360 - 180, turn = 350 + 9 * Math.min(110, Math.hypot(d, a.lat - view.lat));
      return { look, turn, from: { lon: a.lon - d, lat: view.lat }, span: 5000 + 1900 * w, done: false };
    }
    const glide = t => t < .15 ? t * t / .255 : t > .85 ? 1 - (1 - t) ** 2 / .255 : (t - .075) / .85; // gathers speed, cruises, slows down
    function draw() {
      let g = earth;
      const r = Math.min(W, H) * .43, cx = W / 2, cy = H / 2, a = view.lon * R, b = view.lat * R, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
      const rot = v => { const x = v[0] * ca - v[2] * sa, z = v[0] * sa + v[2] * ca; return [x, v[1] * cb - z * sb, v[1] * sb + z * cb]; };
      const flying = !!trip && !trip.done && r * .0088 * px < 6, look = [flying, view.lon, view.lat, W, H, px, Math.floor(Date.now() / 6e4)].join();
      if (look !== seen) { seen = look; g.clearRect(0, 0, W, H);
      const s = sun(), sr = rot(s);
      let q = g.createRadialGradient(cx, cy, r * .96, cx, cy, r * 1.16); q.addColorStop(0, "rgba(126,160,255,.34)"); q.addColorStop(1, "rgba(126,160,255,0)");
      g.fillStyle = q; g.beginPath(); g.arc(cx, cy, r * 1.16, 0, 7); g.fill();
      q = g.createRadialGradient(cx + sr[0] * r * .7, cy - sr[1] * r * .7, 0, cx, cy, r * 1.5); q.addColorStop(0, sr[2] > -.3 ? "#3a5fc4" : "#1c3580"); q.addColorStop(.6, "#1a3179"); q.addColorStop(1, "#0f1e4d");
      g.fillStyle = q; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
      const size = r * .0088, lit = new Path2D(), dim = new Path2D();
      for (const v of DOTS) { const p = rot(v); if (p[2] < .04) continue; const k = size * (.45 + .55 * p[2]), t = dot(v, s) > -.05 ? lit : dim, x = cx + p[0] * r, y = cy - p[1] * r; if (flying) t.rect(x - k * .89, y - k * .89, k * 1.78, k * 1.78); else { t.moveTo(x + k, y); t.arc(x, y, k, 0, 7); } }
      g.fillStyle = "#7f9ae6"; g.fill(dim); g.fillStyle = "#f3dfae"; g.fill(lit);
      const spots = new Path2D(); for (const [v] of ports) { const p = rot(v); if (p[2] < .08) continue; const x = cx + p[0] * r, y = cy - p[1] * r, k = 2.3 * u * (.5 + .5 * p[2]); spots.moveTo(x + k, y); spots.arc(x, y, k, 0, 7); }
      g.strokeStyle = "rgba(13,26,66,.8)"; g.lineWidth = 1.6 * u; g.stroke(spots); g.fillStyle = "#fff"; g.fill(spots); }
      g = screen; g.clearRect(0, 0, W, H); if (W && H) g.drawImage(back, 0, 0, W, H);
      if (!dest) return;
      const D = vec(dest.lon, dest.lat), way = Math.acos(dot(HOME, D)), lift = Math.min(.19, way * .2), pt = (t, up = 1) => { const k = 1 + up * lift * Math.sin(Math.PI * t), p = rot(slerp(HOME, D, t)); return [cx + p[0] * r * k, cy - p[1] * r * k, p[2] < 0 && Math.hypot(p[0], p[1]) * k < 1]; };
      const line = (end, color, w, dash) => { g.beginPath(); let pen = false; for (let i = 0; i <= 80; i++) { const p = pt(end * i / 80); if (p[2]) { pen = false; continue; } pen ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); pen = true; } g.strokeStyle = color; g.lineWidth = w; g.setLineDash(dash); g.stroke(); g.setLineDash([]); };
      g.lineCap = "round"; line(1, "rgba(255,255,255,.35)", 1.2 * u, [2 * u, 6 * u]); line(prog, "#ffc95c", 2.6 * u, []);
      const hp = rot(HOME), dp = rot(D), east = dp[0] >= hp[0];
      const city = (p, name, right) => { if (p[2] < 0) return; const x = cx + p[0] * r, y = cy - p[1] * r;
        g.fillStyle = "rgba(255,201,92,.28)"; g.beginPath(); g.arc(x, y, 10 * u, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, 4 * u, 0, 7); g.fill();
        g.font = `600 ${15 * u}px 'Albert Sans Variable', sans-serif`; const w = g.measureText(name).width + 20 * u; if (right && x + w > vis) right = false; else if (!right && x - w < 0) right = true;
        g.textAlign = right ? "left" : "right"; g.textBaseline = "middle"; g.lineWidth = 5 * u; g.lineJoin = "round"; g.strokeStyle = "rgba(15,30,77,.85)";
        const tx = x + (right ? 15 : -15) * u; g.strokeText(name, tx, y + 13 * u); g.fillText(name, tx, y + 13 * u); };
      city(hp, "Dhaka", !east); city(dp, dest.city, east);
      const a0 = Math.max(0, air - .01), a1 = Math.min(1, air + .01), size1 = 1.25 * u * Math.min(1, .55 + way * .9) * Math.max(.72, Math.min(1, W / 640)) * (.5 + .5 * Math.min(1, Math.sin(Math.PI * air) * 2.4));
      const craft = (up, k, paint) => { const p = pt(air, up), m = pt(a0, up), n = pt(a1, up); if (p[2]) return; g.save(); g.translate(p[0], p[1]); g.rotate(Math.atan2(n[1] - m[1], n[0] - m[0])); g.scale(size1 * k, size1 * k); paint(); g.restore(); };
      craft(0, .8, () => { g.fillStyle = "rgba(6,14,42,.38)"; g.fill(plane); });
      craft(1, 1, () => { g.lineJoin = "round"; g.lineWidth = 3; g.strokeStyle = "rgba(13,26,66,.85)"; g.stroke(plane); g.fillStyle = "#fff"; g.fill(plane); });
    }
    function tick(t) {
      raf = 0; if (!trip) return; clockT += Math.min(60, last ? t - last : 16); last = t; // time stands still while the earth is out of sight
      const e = Math.min(1, clockT / trip.turn), f = Math.min(1, Math.max(0, (clockT - trip.turn) / trip.span)); prog = air = glide(f);
      if (follow && !drag) { const a = trip.look(air), k = e < 1 ? e * e * (3 - 2 * e) : 1; view = k < 1 ? { lon: trip.from.lon + (a.lon - trip.from.lon) * k, lat: trip.from.lat + (a.lat - trip.from.lat) * k } : a; }
      draw(); if (f < 1) { if (shown) raf = requestAnimationFrame(tick); } else if (!trip.done) { trip.done = true; draw(); cb.current.onLand?.(); }
    }
    const kick = () => { last = 0; if (!raf && shown) raf = requestAnimationFrame(tick); };
    api.current = p => { dest = p; follow = true; trip = plan(p); clockT = 0; if (calm) { view = trip.look(.5); prog = 1; air = .55; trip = null; draw(); return; } prog = air = 0; kick(); };
    const ro = new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio || 1); u = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16; W = cv.clientWidth; H = cv.clientHeight; vis = Math.min(W, document.documentElement.clientWidth - cv.getBoundingClientRect().left); px = d; for (const [c, x] of [[cv, screen], [back, earth]]) { c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); } seen = ""; draw(); }); ro.observe(cv);
    const io = new IntersectionObserver(([x]) => { shown = x.isIntersecting; if (shown && trip && !trip.done) kick(); }); io.observe(cv);
    const clock = setInterval(() => { if (shown && !raf) draw(); }, 60000);
    const down = e => { drag = [e.clientX, e.clientY, view]; follow = false; cv.setPointerCapture(e.pointerId); cb.current.onDrag?.(); };
    const move = e => { if (!drag) return; const k = 90 / (Math.min(W, H) * .43); view = { lon: drag[2].lon - (e.clientX - drag[0]) * k * .7, lat: Math.max(-60, Math.min(70, drag[2].lat + (e.clientY - drag[1]) * k * .7)) }; if (!raf) draw(); };
    const near = e => { const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, r = Math.min(W, H) * .43, a = view.lon * R, q = view.lat * R; let best = null, far = 20 * u;
      for (const [v, w] of ports) { const X = v[0] * Math.cos(a) - v[2] * Math.sin(a), z = v[0] * Math.sin(a) + v[2] * Math.cos(a), Y = v[1] * Math.cos(q) - z * Math.sin(q); if (v[1] * Math.sin(q) + z * Math.cos(q) < .08) continue; const k = Math.hypot(W / 2 + X * r - x, H / 2 - Y * r - y); if (k < far) { far = k; best = w; } } return best; };
    const up = e => { if (!drag) return; const still = Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 6; drag = null; const w = still && e.type === "pointerup" && near(e); if (w) cb.current.onPick?.(w); };
    cv.addEventListener("pointerdown", down); cv.addEventListener("pointermove", move); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    document.fonts?.ready.then(() => !raf && draw());
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); clearInterval(clock); cv.removeEventListener("pointerdown", down); cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerup", up); cv.removeEventListener("pointercancel", up); };
  }, []);
  useEffect(() => { api.current?.(place); }, [place]);
  return <canvas ref={ref} className="globe" aria-hidden="true" />;
}
