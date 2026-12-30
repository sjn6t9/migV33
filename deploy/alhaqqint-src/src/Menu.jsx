// The menu at the top, in groups. On a computer a group opens under its name (mouse, click or keyboard); on a phone it unfolds in the full-screen menu.
import { useEffect, useRef, useState } from "react"; import { ICON, L, pathOf, where } from "./site.js";
const I = { ...ICON, fares: "M4 4h9l7 7-9 9-7-7zM8.500 8.500h0", tour: "M4 8h16v12H4zM9 8V5h6v3M4 13h16", umrah: "M4 21V11c0-4 4-5 8-8 4 3 8 4 8 8v10M9 21v-7h6v7", bmet: "M3 5h18v14H3zM6.500 10h5M6.500 14h3.500M13.500 12.800l2 2 3.500-4", places: "M12 21c-4-4.500-6.500-7.800-6.500-11a6.500 6.500 0 0 1 13 0c0 3.200-2.500 6.500-6.500 11zM12 7.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z", all: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z", how: "M5 5h0M5 12h0M5 19h0M10 5h10M10 12h10M10 19h10", rates: "M4 8h15l-4-4M20 16H5l4 4" };
const Ic = ({ k }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={I[k]} /></svg>;
const groups = (site, plan) => { const home = where.kind === "home" ? "" : pathOf("home"); return [
  ["book", L("Booking", "বুকিং"), [
    ["flights", L("Flights", "ফ্লাইট"), L("Times and fares to any country", "যেকোনো দেশের সময় ও ভাড়া"), "#flights"],
    ["hotels", L("Hotels", "হোটেল"), L("Rooms in any city, for your dates", "যেকোনো শহরে, আপনার তারিখে"), "#hotels"],
    site.board.on && ["fares", L("Fares from Dhaka", "ঢাকা থেকে ভাড়া"), L("Lowest fares seen this week", "এ সপ্তাহে দেখা সবচেয়ে কম ভাড়া"), home + "#fares"]]],
  ["visa", L("Visa", "ভিসা"), [
    ["visa", L("Job visa", "জব ভিসা"), L("Open jobs abroad with a work visa", "ওয়ার্ক ভিসাসহ বিদেশের চাকরি"), "#visa"],
    ["tour", L("Tourist visa", "ট্যুরিস্ট ভিসা"), L("Papers, form and appointment", "কাগজ, ফর্ম ও অ্যাপয়েন্টমেন্ট"), "#contact", () => plan("Tourist visa")],
    ["umrah", L("Umrah visa", "উমরাহ ভিসা"), L("What you need before you apply", "আবেদনের আগে যা যা লাগে"), pathOf("umrah") + "#umrah-visa"],
    site.bmet.on && ["bmet", "BMET Clearance", L("For work abroad, until the smart card", "বিদেশে কাজের জন্য, স্মার্ট কার্ড পর্যন্ত"), home + "#bmet"]]],
  ["travel", L("Travel", "ভ্রমণ"), [
    ["places", L("Destinations", "গন্তব্য"), L("Every country, with photos", "সব দেশ, ছবিসহ"), home + "#destinations"],
    ["umrah", L("Umrah packages", "উমরাহ প্যাকেজ"), L("Visa, flights and hotels together", "ভিসা, ফ্লাইট ও হোটেল একসঙ্গে"), pathOf("umrah")]]],
  ["more", L("Services", "সেবা"), [
    ["all", L("Our services", "আমাদের সেবা"), L("What we arrange for you", "আপনার জন্য যা যা করি"), home + "#services"],
    ["how", L("How it works", "যেভাবে কাজ করি"), L("Four steps, message to take-off", "মেসেজ থেকে যাত্রা, চার ধাপে"), home + "#how"],
    ["rates", L("Exchange rates", "মুদ্রার রেট"), L("The money of any country in taka", "যেকোনো দেশের মুদ্রা, টাকায়"), home + "#rates"]]],
].map(([k, t, list]) => [k, t, list.filter(Boolean)]); };
export default function Menu({ site, plan, close }) {
  const [on, setOn] = useState(""), box = useRef(null), byMouse = useRef(false), t = useRef(0), wide = () => matchMedia("(min-width: 861px)").matches;
  useEffect(() => { if (!on) return;
    const out = e => { if (wide() && !box.current.contains(e.target)) setOn(""); }, key = e => { if (e.key === "Escape") { box.current.querySelector(`[aria-controls="mp-${on}"]`)?.focus(); setOn(""); } };
    addEventListener("pointerdown", out); addEventListener("focusin", out); addEventListener("keydown", key); return () => { removeEventListener("pointerdown", out); removeEventListener("focusin", out); removeEventListener("keydown", key); };
  }, [on]);
  useEffect(() => () => clearTimeout(t.current), []);
  const enter = k => e => { if (e.pointerType !== "mouse" || !wide()) return; clearTimeout(t.current); if (on !== k) { byMouse.current = true; setOn(k); } }, leave = e => { if (e.pointerType !== "mouse" || !wide()) return; clearTimeout(t.current); t.current = setTimeout(() => setOn(""), 180); };
  // the mouse has already opened it: the first click on the name keeps it open
  const press = k => () => { if (on === k && byMouse.current) { byMouse.current = false; return; } byMouse.current = false; setOn(on === k ? "" : k); }, done = () => { setOn(""); close(); };
  return <ul className="mg" ref={box}>{groups(site, plan).map(([k, name, list]) => <li key={k} className={on === k ? "on" : ""} onPointerEnter={enter(k)} onPointerLeave={leave}>
    <button type="button" className="mb" aria-expanded={on === k} aria-controls={"mp-" + k} onClick={press(k)}>{name}<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.500 4.500 6 8l3.500-3.500" /></svg></button>
    <div className="mp" id={"mp-" + k}><ul>{list.map(([i, n, d, href, go]) => <li key={n}><a href={href} aria-current={href === pathOf(where.kind) ? "page" : undefined} onClick={e => { done(); if (go) { e.preventDefault(); go(); } }}><Ic k={i} /><span><b>{n}</b><small>{d}</small></span></a></li>)}</ul></div></li>)}
    <li><a className="mb" href="#contact" onClick={done}>{L("Contact", "যোগাযোগ")}</a></li></ul>;
}
