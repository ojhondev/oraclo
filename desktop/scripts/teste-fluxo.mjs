// Teste de ponta a ponta do ArchRay Campo pela porta de depuração (WebView2 instalado ou Edge).
// Uso: node scripts/teste-fluxo.mjs <porta>
// projeto → foto → 4 cantos → vista → danos → contorno assistido → recarrega → salva o .archray.
// Grava teste.archray (serve para testar a importação no site) e imagens teste-*.png.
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
    } catch (e) {
      if (e.fatal) throw e; // o programa já disse o que houve: não adianta esperar
    }
    await sleep(300);
  }
  throw new Error(`tempo esgotado: ${what}`);
}

/** Mostra o motivo. No GitHub vira anotação da execução, visível sem baixar o log. */
function report(msg) {
  console.error("FALHOU:", msg);
  if (process.env.GITHUB_ACTIONS) console.log(`::error title=Teste do programa::${msg.replaceAll("%", "%25").replaceAll("\n", "%0A")}`);
  process.exitCode = 1;
}

let seen = "porta de depuração sem resposta";
const target = await until("abrir o programa", async () => {
  const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  seen = JSON.stringify(list.map((t) => ({ type: t.type, title: t.title, url: t.url })));
  // com a janela recém-aberta o título ainda pode ser o endereço
  return list.find((t) => t.type === "page" && (t.title.includes("ArchRay Campo") || t.url.includes("tauri.localhost")));
}).catch((e) => {
  report(`${e.message} (${seen})`);
  process.exit(1);
});
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((res, rej) => ((ws.onopen = res), (ws.onerror = rej)));
let seq = 0;
const waiting = new Map();
const problems = []; // erros do próprio programa, para explicar uma falha
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.method === "Runtime.exceptionThrown") problems.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
  if (m.method === "Log.entryAdded" && m.params.entry.level === "error") problems.push(`${m.params.entry.text} ${m.params.entry.url ?? ""}`);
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

const ENV = "({ url: location.href, seguro: isSecureContext, salvar: typeof showSaveFilePicker, offscreen: typeof OffscreenCanvas })";
try {
  await cdp("Runtime.enable");
  await cdp("Log.enable");
  if (process.env.TEMA) await js(`localStorage.setItem("archray-tema", ${JSON.stringify(process.env.TEMA)}); location.reload(); true`);
  // a janela responde antes de carregar o programa: só vale olhar depois da tela inicial
  await until("tela inicial", () => has("Qual imóvel vamos diagnosticar?"));
  const env = await js(ENV);
  console.log("ambiente", env);
  await shot("0-inicio");
  if (!env.seguro) throw new Error("o programa não abriu em ambiente seguro");
  if (env.salvar !== "function" && process.env.GITHUB_ACTIONS) console.log("::warning title=Salvar::sem a janela Salvar como: o arquivo vai para Downloads");

  await press("Novo projeto");
  await type("input[placeholder^='Ex.']", "Teste do instalador");
  await press("Criar e adicionar fotos");
  await until("tela do projeto", () => has("Adicione as fotos"));
  await shot("1-projeto");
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
  await shot("1-medidas");
  await press("Gerar vista em escala");
  await until("vista retificada", () => has("A vista está em escala"));
  await shot("2-vista");
  await press("Procurar danos com IA");
  await until("danos", () => has("para revisar"), 120_000);
  await shot("3-danos");
  const count = () => js("document.querySelectorAll('[data-danos] li').length");
  const found = await count();
  console.log("danos da busca:", found);

  // contorno assistido: um clique na vista, a IA contorna, salva
  await press("Contornar dano");
  const vb = await js(`(() => { const s = document.querySelector("svg[data-vista]"); const m = s.getScreenCTM(); const i = s.querySelector("image").getBBox(); return { x: m.e + m.a * i.width * 0.335, y: m.f + m.d * i.height * 0.69 }; })()`);
  const t0 = Date.now();
  await cdp("Input.dispatchMouseEvent", { type: "mousePressed", ...vb, button: "left", buttons: 1, clickCount: 1 });
  await cdp("Input.dispatchMouseEvent", { type: "mouseReleased", ...vb, button: "left", clickCount: 1 });
  await until("contorno", async () => {
    const wrong = await js("document.querySelector('[data-erro]')?.innerText ?? null");
    if (wrong) throw Object.assign(new Error(wrong), { fatal: true });
    return has("Salvar dano (");
  }, 150_000);
  console.log("contorno em", ((Date.now() - t0) / 1000).toFixed(1), "s; várias threads:", await js("crossOriginIsolated"));
  await shot("4-contorno");
  await press("Salvar dano");
  await until("contorno salvo", async () => (await count()) === found + 1);

  await cdp("Page.reload");
  await sleep(1500);
  await press("Abrir Teste do instalador");
  await until("projeto guardado", () => has("Revisar"));
  await shot("5-reaberto");

  // a janela "Salvar como" é do Windows: aqui ela é trocada por uma que guarda os bytes
  await js(`window.showSaveFilePicker = async (o) => ({ name: o.suggestedName, createWritable: async () => ({ write: async (b) => { window.__pacote = b; }, close: async () => {} }) }); true`);
  await press("Salvar .archray");
  await until("aviso de salvo", () => has("Arquivo teste-do-instalador.archray salvo"));
  const b64 = await js(`new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result.split(",")[1]); f.readAsDataURL(window.__pacote); })`);
  writeFileSync("teste.archray", Buffer.from(b64, "base64"));
  console.log("OK: fluxo completo e projeto guardado no computador");
} catch (e) {
  await shot("erro").catch(() => {});
  const env = JSON.stringify(await js(ENV).catch(() => null));
  const text = await js("document.body.innerText.slice(0, 600)").catch(() => "?");
  report(`${e.message}\nambiente: ${env}\nerros: ${problems.slice(0, 5).join(" | ").slice(0, 1200)}\nna tela: ${text}`);
}
ws.close();
