// Screenshot helper: node scripts/shoot.mjs <url> <out.png> <width> <height> [full]
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
const [url, out, w, h, full] = process.argv.slice(2);
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", `--remote-debugging-port=${port}`, "--user-data-dir=/tmp/dq-shoot-" + port, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets;
for (let i = 0; i < 50; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.find((t) => t.type === "page")) break; } catch {} await sleep(200); }
const page = targets.find((t) => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const mobile = Number(w) < 600;
await send("Emulation.setDeviceMetricsOverride", { width: Number(w), height: Number(h), deviceScaleFactor: mobile ? 2 : 1, mobile });
await send("Page.enable");
await send("Page.navigate", { url });
await sleep(2500);
if (full) { await send("Runtime.evaluate", { expression: "(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,120));}window.scrollTo(0,0);await new Promise(r=>setTimeout(r,800));})()", awaitPromise: true }); }
let clip;
if (full) {
  const m = await send("Page.getLayoutMetrics");
  const height = Math.ceil(m.cssContentSize.height);
  clip = { x: 0, y: 0, width: Number(w), height, scale: 1 };
}
const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: !!full, ...(clip ? { clip } : {}) });
writeFileSync(out, Buffer.from(shot.data, "base64"));
console.log("saved", out, clip ? clip.height : h);
ws.close(); chrome.kill();
process.exit(0);
