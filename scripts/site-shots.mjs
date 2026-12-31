// Prints reais da plataforma usados no site. Precisa do servidor local (npm run dev) por causa de /previa.
// node scripts/site-shots.mjs [grupo | nome,nome] : refaz todas as telas, um grupo ou só as citadas, em public/hub/telas e as posições em src/lib/hub/telas.json
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { SHOTS } from "./site-shots.lista.mjs";

const only = process.argv[2];
const OUT = path.resolve("public/hub/telas");
const JSON_OUT = path.resolve("src/lib/hub/telas.json");
fs.mkdirSync(OUT, { recursive: true });
const edge = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find(fs.existsSync);
const wait = (t) => new Promise((r) => setTimeout(r, t));
const port = 9700 + [...(only ?? "")].reduce((s, c) => s + c.charCodeAt(0), 0) % 190; // cada grupo na sua porta
const p = spawn(edge, ["--headless=new", "--hide-scrollbars", "--enable-unsafe-swiftshader", ...(fs.existsSync(".cache/camera.y4m") ? ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", `--use-file-for-fake-video-capture=${path.resolve(".cache/camera.y4m")}`] : []), `--remote-debugging-port=${port}`, `--user-data-dir=${path.resolve(`.cache/perfil-site-${(only ?? "tudo").replace(/\W/g, "").slice(0, 24)}`)}`, "about:blank"], { stdio: "ignore" });
try {
  let t;
  for (let i = 0; i < 60 && !t; i++) {
    try {
      t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === "page");
    } catch {}
    if (!t) await wait(250);
  }
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const q = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) q.get(m.id)?.(m.result ?? {});
  };
  const send = (method, params = {}) => new Promise((r) => (q.set(++id, r), ws.send(JSON.stringify({ id, method, params }))));
  const js = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) console.log("  erro na tela:", r.exceptionDetails.exception?.description?.slice(0, 160));
    return r.result?.value;
  };
  await send("Page.enable");
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }] });
  for (const s of SHOTS.filter((x) => !only || x.group === only || only.split(",").includes(x.name))) {
    const [w, h] = s.size;
    const dpr = s.dpr ?? 2;
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: dpr, mobile: w < 700 });
    await send("Page.navigate", { url: "about:blank" });
    await wait(150);
    await send("Page.navigate", { url: `http://localhost:3035/previa${s.route}` });
    let ok = false;
    for (let i = 0; i < 120 && !ok; i++) {
      await wait(300);
      ok = await js(`document.readyState==="complete" && !!document.querySelector(${JSON.stringify(s.ready ?? "main")})`);
    }
    await wait(s.settle ?? 1600);
    // fora do print: aviso de "sem servidor", botão de ajuda e o indicador do Next
    await js(`(()=>{const st=document.createElement("style");st.textContent=${JSON.stringify(`nextjs-portal,[data-help-button]{display:none!important}*{caret-color:transparent!important}${s.css ?? ""}`)};document.head.append(st);document.activeElement?.blur?.()})()`);
    if (s.act) (await js(s.act), await wait(s.after ?? 900));
    const clip = s.clip ? await js(`(()=>{const v=(${s.clip})();return v&&{x:v.x,y:v.y,width:v.width,height:v.height}})()`) : null;
    const box = clip ?? { x: 0, y: 0, width: w, height: h };
    const shot = await send("Page.captureScreenshot", { format: "png", clip: { ...box, y: box.y + (await js("scrollY")), scale: 1 } });
    const img = await sharp(Buffer.from(shot.data, "base64")).webp({ quality: s.quality ?? 82 }).toFile(path.join(OUT, `${s.name}.webp`));
    const entry = { w: Math.round(box.width), h: Math.round(box.height) };
    if (s.probe) entry.at = await js(`(()=>{const b=${JSON.stringify(box)};const o=(${s.probe})();for(const k in o){const r=o[k];o[k]=r&&[r.x-b.x,r.y-b.y,r.width,r.height].map(n=>Math.round(n*10)/10)}return o})()`);
    // grava a cada tela: o arquivo é dividido entre os grupos que rodam ao mesmo tempo
    const all = { ...(fs.existsSync(JSON_OUT) ? JSON.parse(fs.readFileSync(JSON_OUT, "utf8")) : {}), [s.name]: entry };
    fs.writeFileSync(JSON_OUT, `${JSON.stringify(Object.fromEntries(Object.keys(all).sort().map((k) => [k, all[k]])), null, 1)}\n`);
    console.log(ok ? "ok" : "??", s.name, `${img.width}x${img.height}`, `${Math.round(img.size / 1024)} KB`, JSON.stringify(entry.at ?? ""));
  }
  ws.close();
} finally {
  p.kill();
}
