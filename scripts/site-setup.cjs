// npm postinstall on the server: one-time moves of other sites onto this server (deploy/<site>.sh), run as root in
// their own systemd unit so the one-shot auto-updater does not stop them. Each runs once (marker in /var/lib/mam-site).
const { execSync } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
try {
  if (process.platform !== "linux" || process.getuid?.() !== 0) process.exit(0);
  // www.alhaqqint.com: once it is set up, every update copies its built pages again (source: deploy/alhaqqint-src, built with `npm run build` there)
  try {
    const from = path.join(__dirname, "..", "deploy", "alhaqqint"), to = "/var/www/alhaqqint.com";
    if (fs.existsSync("/var/lib/mam-site/alhaqqint.done")) {
      fs.cpSync(from, to, { recursive: true, force: true }); execSync(`chmod -R a+rX ${to}`); fs.rmSync(path.join(to, "style.css"), { force: true });
      for (const f of fs.readdirSync(path.join(to, "assets"))) if (!fs.existsSync(path.join(from, "assets", f))) fs.rmSync(path.join(to, "assets", f)); // the last version's files
    }
    // its small server (forms, flight search): new code is copied and the service restarted, only when something changed
    const sFrom = path.join(__dirname, "..", "deploy", "alhaqqint-form"), sTo = "/opt/alhaqqint-form"; let changed = false;
    if (fs.existsSync("/var/lib/mam-site/alhaqqint-api.done")) for (const f of fs.readdirSync(sFrom).filter(x => x.endsWith(".mjs"))) {
      const a = fs.readFileSync(path.join(sFrom, f)), b = path.join(sTo, f); if (fs.existsSync(b) && a.equals(fs.readFileSync(b))) continue;
      fs.writeFileSync(b, a, { mode: 0o644 }); changed = true;
    }
    if (changed) execSync("systemctl restart alhaqqint-form", { stdio: "ignore" });
  } catch { /* the site keeps its current files */ }
  for (const site of ["aho", "aho-git", "aho-subdomains", "aho-admin-move", "aho-panels-move", "aho-team-photos", "aho-portal", "aho-portal-accounts", "aho-portal-live", "aho-portal-www", "aho-shared", "alhaqqint", "alhaqqint-form", "alhaqqint-api", "alhaqqint-admin", "alhaqqint-docs", "aho-flights", "alhaqqint-staff", "alhaqqint-pages"]) {
    if (fs.existsSync(`/var/lib/mam-site/${site}.done`)) continue;
    try { execSync(`systemctl is-active -q mam-site-${site}`, { stdio: "ignore" }); continue; } catch { /* not running */ }
    const src = path.join(__dirname, "..", "deploy", `${site}.sh`); if (!fs.existsSync(src)) continue;
    const run = `/var/tmp/mam-site-${site}.sh`; fs.copyFileSync(src, run); fs.chmodSync(run, 0o700); // a copy: the next update may replace the original mid-run
    try { execSync(`systemctl reset-failed mam-site-${site}`, { stdio: "ignore" }); } catch { /* none */ }
    execSync(`systemd-run --unit=mam-site-${site} --collect --quiet /bin/bash ${run}`, { stdio: "ignore" });
    console.log(`Moving ${site} onto this server in the background (see /var/log/mam-site-${site}.log).`);
  }
} catch { /* never stops the install */ }
