// npm postinstall on the server: the tools that read scanned passport and visa pages (Tesseract OCR with English and
// Arabic, and ImageMagick). Installed once, in the background, only when running as root on a Debian/Ubuntu server.
const { execSync, spawn } = require("node:child_process");
const has = c => { try { execSync(`command -v ${c}`, { stdio: "ignore", shell: "/bin/bash" }); return true; } catch { return false; } };
const langs = () => { try { return String(execSync("tesseract --list-langs 2>&1", { shell: "/bin/bash" })); } catch { return ""; } };
try {
  if (process.platform !== "linux" || process.getuid?.() !== 0 || !has("apt-get")) process.exit(0);
  if (has("tesseract") && /\bara\b/.test(langs()) && has("convert")) process.exit(0);
  const job = "for i in 1 2 3 4 5 6; do apt-get update -qq >/dev/null 2>&1; DEBIAN_FRONTEND=noninteractive apt-get install -y -qq tesseract-ocr tesseract-ocr-eng tesseract-ocr-ara imagemagick >/var/log/mam-ocr-setup.log 2>&1 && break; sleep 60; done";
  // The auto-updater is a one-shot systemd service: anything it leaves running is stopped when it ends, so the install
  // runs as its own transient unit (systemd-run). Without systemd it falls back to a detached process.
  if (has("systemd-run")) {
    try { execSync("systemctl is-active -q mam-ocr-setup", { stdio: "ignore" }); process.exit(0); } catch { /* not running yet */ }
    try { execSync("systemctl reset-failed mam-ocr-setup", { stdio: "ignore" }); } catch { /* none before */ }
    execSync(`systemd-run --unit=mam-ocr-setup --collect --quiet /bin/bash -c '${job}'`, { stdio: "ignore" });
  } else spawn("/bin/bash", ["-c", job], { detached: true, stdio: "ignore" }).unref();
  console.log("Installing the OCR tools in the background (see /var/log/mam-ocr-setup.log).");
} catch { /* never stops the install */ }
