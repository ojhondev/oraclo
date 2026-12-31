// Print do programa de Windows usado em /campo: abre a interface (vite, porta 3031), faz o caminho real
// (foto, 4 cantos na porta, vista, busca da IA) e salva public/hub/telas/campo.webp. node scripts/site-shots-campo.mjs
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const wait = (t) => new Promise((r) => setTimeout(r, t));
const edge = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find(fs.existsSync);
const vite = spawn("node", ["node_modules/vite/bin/vite.js"], { cwd: "desktop", stdio: "ignore" });
const p = spawn(edge, ["--headless=new", "--remote-debugging-port=9656", `--user-data-dir=${path.resolve(".cache/perfil-site-campo")}`, "about:blank"], { stdio: "ignore" });
const W = 1280, H = 652;
try {
  let t;
  for (let i = 0; i < 60 && !t; i++) {
    await wait(300);
    try {
      t = (await (await fetch("http://127.0.0.1:9656/json")).json()).find((x) => x.type === "page");
    } catch {}
  }
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const q = new Map();
  ws.onmessage = (m) => ((m = JSON.parse(m.data)), m.id && q.get(m.id)?.(m.result));
  const send = (method, params = {}) => new Promise((r) => (q.set(++id, r), ws.send(JSON.stringify({ id, method, params }))));
  const js = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.value;
  const until = async (what, code, ms = 20000) => {
    for (const end = Date.now() + ms; Date.now() < end; await wait(200)) {
      const v = await js(code);
      if (v) return v;
    }
    fs.writeFileSync(".cache/campo-erro.png", Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64"));
    throw new Error(`não chegou em: ${what}`);
  };
  const press = (x) => until(x, `(()=>{const b=[...document.querySelectorAll("button")].find(b=>(b.innerText+(b.ariaLabel??"")).includes(${JSON.stringify(x)})&&!b.disabled);b?.click();return !!b})()`);
  const type = async (sel, v) => {
    await until(sel, `(()=>{const i=document.querySelector(${JSON.stringify(sel)});i?.focus();return !!i})()`);
    await send("Input.insertText", { text: v });
  };
  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 2, mobile: false });
  await send("Page.navigate", { url: "http://localhost:3031" });
  await until("início", `document.body.innerText.includes("Tudo fica neste computador")`);
  await press("Novo projeto");
  await type("input[placeholder^='Ex.']", "Igreja de exemplo");
  await press("Criar e adicionar fotos");
  await until("projeto", `document.body.innerText.includes("Adicione as fotos")`);
  const { root } = await send("DOM.getDocument");
  const { nodeId } = await send("DOM.querySelector", { nodeId: root.nodeId, selector: "input[type=file]" });
  fs.copyFileSync("public/hub/matriz.webp", ".cache/Fachada principal.webp");
  await send("DOM.setFileInputFiles", { nodeId, files: [path.resolve(".cache/Fachada principal.webp")] });
  const b = await until("foto", `(()=>{const i=document.querySelector("img[alt='Foto da fachada']");if(!i?.naturalWidth)return null;const r=i.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}})()`);
  // a foto já é frontal: um retângulo de 11 × 9 m no corpo da fachada mantém 10 mm por pixel
  for (const [x, y] of [[120, 750], [1220, 750], [1220, 1650], [120, 1650]]) {
    const at = { x: b.x + (x / 1350) * b.w, y: b.y + (y / 1950) * b.h, button: "left", clickCount: 1 };
    await send("Input.dispatchMouseEvent", { type: "mousePressed", ...at });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", ...at });
    await wait(120);
  }
  await type("input[placeholder='1,20']", "11");
  await type("input[placeholder='2,10']", "9");
  await press("Gerar vista em escala");
  await until("vista", `document.body.innerText.includes("A vista está em escala")`);
  await press("Procurar danos com IA");
  await until("danos", `document.body.innerText.includes("para revisar")`, 60000);
  await wait(800);
  const shot = await send("Page.captureScreenshot", { format: "png" });
  const img = await sharp(Buffer.from(shot.data, "base64")).webp({ quality: 82 }).toFile("public/hub/telas/campo.webp");
  const f = "src/lib/hub/telas.json";
  const all = { ...JSON.parse(fs.readFileSync(f, "utf8")), campo: { w: W, h: H } };
  fs.writeFileSync(f, `${JSON.stringify(Object.fromEntries(Object.keys(all).sort().map((k) => [k, all[k]])), null, 1)}\n`);
  console.log("ok campo", `${Math.round(img.size / 1024)} KB`);
  ws.close();
} finally {
  p.kill();
  vite.kill();
}
