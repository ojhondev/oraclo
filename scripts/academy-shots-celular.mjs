// Prints de celular da Academy (public/academy/celular-*.jpg), nas telas de /previa (só em desenvolvimento).
//   node scripts/academy-shots-celular.mjs [base]   (padrão: http://localhost:3035)
import { spawn } from "node:child_process";
import sharp from "sharp";

const BASE = process.argv[2] ?? "http://localhost:3035";
const PORT = 9343;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
spawn("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", ["--headless=new", `--remote-debugging-port=${PORT}`, "--user-data-dir=A:/.tmp/hubscan-celular", "--no-first-run", "about:blank"], { stdio: "ignore" });
let page;
for (let i = 0; i < 60 && !page; i++) {
  await sleep(400);
  try {
    page = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((t) => t.type === "page");
  } catch {}
}
if (!page) throw new Error("navegador não abriu");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  pending.get(d.id)?.(d.result);
  pending.delete(d.id);
};
const send = (method, params = {}) => new Promise((r) => (pending.set(++id, r), ws.send(JSON.stringify({ id, method, params }))));
const ev = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.value;
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send("Emulation.setTouchEmulationEnabled", { enabled: true });
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }, { name: "prefers-reduced-motion", value: "reduce" }] });
const nav = async (path, wait = 6000) => {
  await send("Page.navigate", { url: BASE + path });
  await sleep(wait);
  await ev(`(() => { const s = document.createElement('style'); s.textContent = 'nextjs-portal{display:none!important}'; document.head.appendChild(s) })()`);
};
const click = (texto) =>
  ev(`(() => { const e = [...document.querySelectorAll('button,a')].filter((x) => x.getBoundingClientRect().width).find((x) => (x.innerText || x.ariaLabel || '').trim().startsWith(${JSON.stringify(texto)})); e?.click(); return !!e })()`);
const tap = async (x, y) => {
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", buttons: 1, clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
  await sleep(500);
};
const foto = async (nome) => {
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  await sharp(Buffer.from(data, "base64")).jpeg({ quality: 84, mozjpeg: true }).toFile(`public/academy/${nome}.jpg`);
  console.log("print", nome);
};

await nav("/previa");
console.log("menu", await ev(`(() => { const e = document.querySelector('[aria-label="Abrir o menu"]'); e?.click(); return !!e })()`));
await sleep(1200);
await foto("celular-mais");

await nav("/previa/bens/exemplo/ortofotos/fachada", 8000);
console.log("dano", (await click("Escolher dano")) || (await click("Escolha o dano")) || (await click("Dano")));
await sleep(1000);
console.log("fissura", await click("Fissura"));
await sleep(1000);
for (const [x, y] of [[150, 330], [205, 400], [240, 470]]) await tap(x, y);
await foto("celular-desenhar");

await nav("/previa/bens/exemplo/ortofotos/fachada?dano=1", 8000);
console.log("painel", await click("Dano selecionado"));
await sleep(1200);
await foto("celular-dano");
await send("Browser.close");
process.exit(0);
