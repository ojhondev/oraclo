// Teste de ponta a ponta do ArchRay Campo pela porta de depuração (WebView2 instalado ou Edge).
// Uso: node scripts/teste-fluxo.mjs <porta>
// projeto → foto → 4 cantos → vista → danos → fecha/abre a página → o projeto continua lá.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const port = process.argv[2] ?? "9222";
const photo = fileURLToPath(new URL("../../public/demo/carmo-fachada-2010.jpg", import.meta.url));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function until(what, fn, ms = 60_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try {
      const v = await fn();
      if (v) return v;
    } catch { /* ainda não */ }
    await sleep(300);
  }
  throw new Error(`tempo esgotado: ${what}`);
}

const target = await until("abrir o programa", async () => {
  const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  return list.find((t) => t.type === "page" && t.title.includes("ArchRay Campo"));
});
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => ((ws.onopen = res), (ws.onerror = rej)));
let seq = 0;
const waiting = new Map();
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id) (waiting.get(m.id)?.(m), waiting.delete(m.id));
};
const cdp = (method, params = {}) =>
  new Promise((res, rej) => {
    const id = ++seq;
    waiting.set(id, (m) => (m.error ? rej(new Error(`${method}: ${m.error.message}`)) : res(m.result)));
    ws.send(JSON.stringify({ id, method, params }));
  });
const js = async (expression) => {
  const r = await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
};
const shot = async (name) => writeFileSync(`teste-${name}.png`, Buffer.from((await cdp("Page.captureScreenshot")).data, "base64"));
const has = (text) => js(`document.body.innerText.includes(${JSON.stringify(text)})`);
const press = (text) =>
  until(`botão "${text}"`, () => js(`(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText + (x.ariaLabel ?? "")).includes(${JSON.stringify(text)}) && !x.disabled); b?.click(); return !!b; })()`));
const type = async (selector, text) => {
  await until(selector, () => js(`(() => { const i = document.querySelector(${JSON.stringify(selector)}); i?.focus(); return !!i; })()`));
  await cdp("Input.insertText", { text });
};

try {
  const env = await js("({ url: location.href, seguro: isSecureContext, salvar: typeof showSaveFilePicker, offscreen: typeof OffscreenCanvas })");
  console.log("ambiente", env);
  if (!env.seguro || env.salvar !== "function") throw new Error("a janela de salvar não existe neste ambiente");

  await press("Novo projeto");
  await type("input[placeholder^='Ex.']", "Teste do instalador");
  await press("Criar e adicionar fotos");
  await until("tela do projeto", () => has("Adicione as fotos"));
  const { root } = await cdp("DOM.getDocument");
  const { nodeId } = await cdp("DOM.querySelector", { nodeId: root.nodeId, selector: "input[type=file]" });
  await cdp("DOM.setFileInputFiles", { nodeId, files: [photo] });

  const box = await until("foto na tela", () => js(`(() => { const i = document.querySelector("img[alt='Foto da fachada']"); if (!i?.naturalWidth) return null; const r = i.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })()`));
  for (const [fx, fy] of [[0.198, 0.449], [0.633, 0.468], [0.637, 0.914], [0.194, 0.939]]) {
    const at = { x: box.x + fx * box.w, y: box.y + fy * box.h, button: "left", clickCount: 1 };
    await cdp("Input.dispatchMouseEvent", { type: "mousePressed", ...at });
    await cdp("Input.dispatchMouseEvent", { type: "mouseReleased", ...at });
    await sleep(100);
  }
  await until("4 cantos", () => has("4/4"));
  await type("input[placeholder='1,20']", "16,5");
  await type("input[placeholder='2,10']", "10");
  await press("Gerar vista retificada");
  await until("vista retificada", () => has("Vista em escala"));
  await shot("2-vista");
  await press("Procurar danos com IA");
  await until("danos", () => has("para revisar"), 120_000);
  await shot("3-danos");
  console.log("danos:", await js("document.querySelectorAll('aside li').length"));

  await cdp("Page.reload");
  await sleep(1500);
  await press("Abrir Teste do instalador");
  await until("projeto guardado", () => has("Revisar"));
  await shot("4-reaberto");
  console.log("OK: fluxo completo e projeto guardado no computador");
} catch (e) {
  await shot("erro").catch(() => {});
  console.error("FALHOU:", e.message);
  process.exitCode = 1;
}
ws.close();
