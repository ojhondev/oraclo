// Prints anotados da Academy (public/academy/*.jpg) e da documentação (public/docs/*.jpg): Edge sem janela, nas telas de
// /previa (dados fictícios, só em desenvolvimento; não usa login nem banco). Cada elemento citado na aula ganha um número.
//
//   node scripts/academy-shots.mjs [base] [filtro: regex do nome do print]
//   (padrão: http://localhost:3035; o servidor de desenvolvimento precisa estar rodando)
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const BASE = process.argv[2] ?? "http://localhost:3035";
const FILTER = process.argv[3];
const OUT = "public/academy";
const DPR = 1.5;
mkdirSync(OUT, { recursive: true });
const CHROME = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));


const proc = spawn(CHROME, ["--headless=new", "--remote-debugging-port=9335", "--user-data-dir=A:/.tmp/hubscan-academy-profile", "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
let wsUrl;
for (let i = 0; i < 60 && !wsUrl; i++) {
  await sleep(500);
  try {
    wsUrl = (await (await fetch("http://127.0.0.1:9335/json/list")).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl;
  } catch {}
}
if (!wsUrl) throw new Error("navegador não abriu");
const ws = new WebSocket(wsUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
const listeners = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) {
    pending.get(d.id)(d);
    pending.delete(d.id);
  } else if (d.method) listeners.forEach((l) => l(d));
};
const send = (method, params = {}) =>
  new Promise((res, rej) => {
    const i = ++id;
    pending.set(i, (d) => (d.error ? rej(new Error(method + ": " + d.error.message)) : res(d.result)));
    ws.send(JSON.stringify({ id: i, method, params }));
  });
const once = (method) => new Promise((r) => listeners.push(function f(d) { if (d.method === method) { listeners.splice(listeners.indexOf(f), 1); r(d); } }));
const ev = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};

await send("Page.enable");
await send("Runtime.enable");
await send("DOM.enable");
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: DPR, mobile: false });
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }, { name: "prefers-reduced-motion", value: "reduce" }] });

// localiza elementos por texto visível, seletor CSS ou rótulo acessível
const HELPERS = `window.__find = (s) => {
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== 'hidden'; };
  if (s.css) return [...document.querySelectorAll(s.css)].filter(vis)[s.nth ?? 0];
  if (s.aria) return [...document.querySelectorAll('[aria-label],[title]')].filter(e => vis(e) && ((e.getAttribute('aria-label') || e.getAttribute('title') || '').startsWith(s.aria)))[s.nth ?? 0]?.closest(s.within || '*');
  const norm = (t) => t.replace(/\\s+/g, ' ').trim();
  const all = [...document.querySelectorAll(s.tag || 'button,a,label,h1,h2,h3,h4,p,span,div,li,[role=tab],input,textarea,select')].filter(vis);
  if (s.has) { const l = all.filter(e => norm(e.textContent).includes(s.has)); l.sort((a, b) => a.getBoundingClientRect().width * a.getBoundingClientRect().height - b.getBoundingClientRect().width * b.getBoundingClientRect().height); return l[s.nth ?? 0]; }
  const exact = all.filter(e => norm(e.textContent) === s.text || e.placeholder === s.text);
  const list = exact.length ? exact : all.filter(e => norm(e.textContent).startsWith(s.text));
  list.sort((a, b) => a.getBoundingClientRect().width * a.getBoundingClientRect().height - b.getBoundingClientRect().width * b.getBoundingClientRect().height);
  let el = list[s.nth ?? 0];
  for (let k = 0; el && k < (s.up ?? 0); k++) el = el.parentElement;
  return el;
};
window.__rect = (s) => { const e = window.__find(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
true`;
const CLEAN = `(() => { document.querySelectorAll('nextjs-portal').forEach(e => e.remove());
  const s = document.getElementById('shot-css') || Object.assign(document.createElement('style'), { id: 'shot-css' });
  document.querySelector('[aria-label="Fechar aviso de atualizações"]')?.click();
  s.textContent = 'nextjs-portal{display:none!important} *{caret-color:transparent!important} [data-sonner-toaster]{display:none!important}'; document.head.appendChild(s); ${HELPERS} })()`;
async function nav(path, wait = 4000) {
  const load = once("Page.loadEventFired");
  await send("Page.navigate", { url: BASE + path });
  await Promise.race([load, sleep(60000)]);
  await sleep(wait);
  await ev(CLEAN);
}
const click = (spec) => ev(`(() => { const e = window.__find(${JSON.stringify(spec)}); e?.click(); return !!e })()`);

/**
 * Print com marcas numeradas. `marks`: [{ n, ...spec, pad? }]; `clip`: recorte em px CSS.
 */
async function shot(name, marks = [], { clip, out = OUT } = {}) {
  if (FILTER && !new RegExp(FILTER).test(name)) return;
  await ev(CLEAN);
  await sleep(400);
  const rects = [];
  for (const m of marks) {
    const r = await ev(`window.__rect(${JSON.stringify(m)})`);
    if (!r) console.warn(`  ! ${name}: marca ${m.n} não encontrada`, JSON.stringify(m));
    else rects.push({ ...r, n: m.n, pad: m.pad ?? 4 });
  }
  const shotRes = await send("Page.captureScreenshot", { format: "png" });
  let img = sharp(Buffer.from(shotRes.data, "base64"));
  const W = 1440 * DPR;
  const H = 900 * DPR;
  const C = "#ff4400";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${rects
    .map(({ x, y, w, h, n, pad }) => {
      const X = (x - pad) * DPR;
      const Y = (y - pad) * DPR;
      const bx = Math.max(16, X);
      const by = Math.max(16, Y);
      return `<rect x="${X}" y="${Y}" width="${(w + 2 * pad) * DPR}" height="${(h + 2 * pad) * DPR}" rx="${9 * DPR}" fill="none" stroke="${C}" stroke-width="${2.5 * DPR}"/>
      <circle cx="${bx}" cy="${by}" r="${12 * DPR}" fill="${C}" stroke="#fff" stroke-width="${2 * DPR}"/>
      <text x="${bx}" y="${by + 5 * DPR}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="${14 * DPR}" fill="#fff">${n}</text>`;
    })
    .join("")}</svg>`;
  img = sharp(await img.composite([{ input: Buffer.from(svg) }]).png().toBuffer());
  if (clip) img = img.extract({ left: Math.round(clip.x * DPR), top: Math.round(clip.y * DPR), width: Math.round(clip.w * DPR), height: Math.round(clip.h * DPR) });
  const buf = await img.resize({ width: Math.min(1800, Math.round((clip?.w ?? 1440) * DPR)) }).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  writeFileSync(`${out}/${name}.jpg`, buf);
  console.log("print", name, `${rects.length}/${marks.length} marcas`, Math.round(buf.length / 1024) + " KB");
}

await nav("/previa", 2500);
await ev(`(() => { localStorage.setItem('theme', 'light'); localStorage.setItem('archray:atualizacao-vista', '"comparar-vistorias"'); localStorage.removeItem('archray:demo-tour'); localStorage.removeItem('archray:editor-paineis'); return true })()`);

/** Print limpo (sem marcas) da documentação do site. */
const doc = (name, opts = {}) => shot(name, [], { out: "public/docs", ...opts });
const mouse = (type, x, y, buttons = 1) => send("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons, clickCount: 1 });

// ═══ Fundamentos ═══
await nav("/previa", 4500);
await shot("inicio", [
  { n: 1, css: "[data-app-sidebar] [data-tour=novo]" },
  { n: 2, css: "textarea, input[placeholder^='Busque']" },
  { n: 3, css: "main ul:has(a[href*='/bens/'], a[href*='/previa/projeto'])", nth: 1 },
  { n: 4, has: "Aprender na prática", tag: "button" },
  { n: 5, css: "[data-app-sidebar]", pad: -2 },
  { n: 6, css: "[data-tour=ajuda]" },
]);
await doc("01-inicio");
await nav("/previa?menu=1", 3500);
await shot("navegacao", [
  { n: 1, text: "Projetos", tag: "a" },
  { n: 2, text: "Mapas de danos", tag: "a" },
  { n: 3, text: "Modelo 3D", tag: "a" },
  { n: 4, text: "Danos e preços", tag: "a" },
  { n: 5, text: "Equipe", tag: "a" },
  { n: 6, text: "Novidades", tag: "a" },
  { n: 7, aria: "Buscar projetos e telas" },
]);
await click({ aria: "Sua conta" });
await sleep(900);
await shot("menu-conta", [
  { n: 1, text: "Aparência", up: 1 },
  { n: 2, text: "Meu perfil", tag: "a" },
  { n: 3, text: "Sair", tag: "button" },
]);
await nav("/previa", 3500);
await click({ css: "[data-tour=ajuda]" });
await sleep(1500);
await shot("ajuda", []);

// ═══ Projeto e vistoria ═══
await nav("/previa/bens/novo", 3500);
await shot("novo-projeto", [
  { n: 1, css: "input[name=name], input[placeholder^='Ex.: Retrofit']" },
  { n: 2, text: "Tipo", tag: "label", up: 1 },
  { n: 3, text: "Ano / período de construção", tag: "label", up: 1 },
  { n: 4, text: "Onde fica", up: 1 },
  { n: 5, text: "Criar projeto", tag: "button" },
]);
await doc("02-novo-projeto");
await nav(`/previa/projeto`, 5000);
await shot("projeto-resumo", [
  { n: 1, css: "[data-tour=project-tabs]", pad: -3 },
  { n: 2, text: "Danos apontados", up: 2 },
  { n: 3, text: "O que tratar primeiro", up: 1 },
  { n: 4, text: "Custo por tipo de dano", up: 1 },
  { n: 5, text: "Nova vista", tag: "a" },
  { n: 6, text: "Gerar laudo", tag: "a" },
]);
await doc("03-painel");
await doc("11-painel-acoes", { clip: { x: 1000, y: 70, w: 440, h: 64 } });
await nav(`/previa/projeto?aba=danos`, 5000);
await shot("projeto-danos", [
  { n: 1, text: "Por prazo", up: 1 },
  { n: 2, text: "Gravidade", tag: "h2,h3,p,div", up: 1 },
  { n: 3, text: "Custo por tipo de dano", up: 1 },
  { n: 4, text: "Lista de prioridades", up: 1 },
]);
await nav(`/previa/projeto?aba=areas`, 4000);
await shot("projeto-areas", [
  { n: 1, css: "input[placeholder^='Ex.: Fachada']" },
  { n: 2, text: "Adicionar", tag: "button" },
  { n: 3, text: "Torres", up: 1 },
]);
await nav(`/previa/projeto?aba=vistorias`, 4500);
await shot("projeto-vistorias", [
  { n: 1, text: "Nova vistoria", tag: "h2,h3,p,div,span", up: 1 },
  { n: 2, text: "Vistoria de dezembro", tag: "a" },
  { n: 3, text: "Fotos com o celular", tag: "button,a" },
  { n: 4, text: "Enviar fotos", tag: "button,a,label" },
  { n: 5, text: "Comparar", tag: "a" },
]);
await nav(`/previa/projeto?aba=ficha`, 4000);
await shot("projeto-ficha", [{ n: 1, text: "Editar ficha", tag: "a" }]);
await nav(`/previa/projeto?aba=laudo`, 5000);
await shot("projeto-laudo", [
  { n: 1, text: "Título", tag: "label,p,div", up: 1 },
  { n: 2, text: "Objeto e finalidade", tag: "label,p,div", up: 1 },
  { n: 3, text: "Metodologia", tag: "label,p,div", up: 1 },
  { n: 4, text: "Gerar laudo", tag: "a" },
]);

// ═══ Vistas em escala ═══
await nav(`/previa/nova-vista?tipo=fachada`, 5000);
await shot("nova-vista-tipos", [
  { n: 1, has: "Foto da fachada", tag: "a" },
  { n: 2, has: "Planta baixa", tag: "a" },
  { n: 3, has: "Imagem em escala", tag: "a" },
]);
// a foto da Igreja do Carmo já vem carregada no retificador da prévia
await nav("/previa/nova-vista?tipo=fachada&foto=1", 5000);
{
  await ev("window.scrollTo(0, 300)");
  await sleep(600);
  // leva cada canto até o alvo tracejado e digita as medidas da trena
  const pts = await ev(`(() => { const c = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const svg = document.querySelector('[data-tour=retificar-foto]').querySelector('svg:has(g[style*=grab])') ?? document.querySelector('[data-tour=retificar-foto]');
    return { alvos: [...svg.querySelectorAll('circle[stroke-dasharray]')].slice(0, 4).map(c), cantos: [...svg.querySelectorAll('g[style*=grab]')].slice(0, 4).map(c) } })()`);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [pts.cantos[i], pts.alvos[i]];
    if (!a || !b) continue;
    await mouse("mousePressed", ...a);
    for (let k = 1; k <= 6; k++) await mouse("mouseMoved", a[0] + ((b[0] - a[0]) * k) / 6, a[1] + ((b[1] - a[1]) * k) / 6);
    await mouse("mouseReleased", ...b, 0);
    await sleep(150);
  }
  for (const [id, v] of [["w", "18"], ["h", "18,7"]]) {
    await ev(`document.getElementById('${id}').focus()`);
    await send("Input.insertText", { text: v });
  }
  await ev("document.activeElement.blur()");
  await sleep(1200);
}
await doc("04-retificar");
await shot("retificar", [
  { n: 1, css: "[data-tour=retificar-foto]" },
  { n: 2, text: "Ajustar pontos", tag: "button" },
  { n: 3, text: "Largura real (m)", tag: "label", up: 1 },
  { n: 4, text: "Altura real (m)", tag: "label", up: 1 },
  { n: 5, text: "Área", tag: "label", up: 1 },
]);
await ev("window.scrollTo(0, 330)");
await sleep(900);
await shot("retificar-precisao", [
  { n: 1, text: "Conferência", tag: "button" },
  { n: 2, text: "Ponto de controle", tag: "button" },
  { n: 3, text: "Linha reta", tag: "button" },
  { n: 4, text: "Precisão profissional", up: 1 },
]);
await nav(`/previa/nova-vista?tipo=planta`, 4000);
await shot("nova-vista-planta", [
  { n: 1, has: "Escolha a planta", tag: "label" },
  { n: 2, text: "Escala (mm por pixel)", tag: "label", up: 1 },
  { n: 3, text: "Enviar e abrir no editor", tag: "button" },
]);
{
  await nav("/previa/bens/exemplo/modelos/fachada", 9000);
  await shot("modelo-3d", [
    { n: 1, text: "Navegar", tag: "button" },
    { n: 2, text: "Medir", tag: "button" },
    { n: 3, text: "Gerar vista", tag: "button" },
    { n: 4, text: "Baixar", tag: "a,button" },
  ]);
}
await nav(`/previa/projeto?aba=modelo3d`, 4000);
await shot("modelo-3d-importar", [{ n: 1, text: "Importar modelo 3D", tag: "button,label" }]);

// ═══ Mapa de danos ═══
const EDITOR = "/previa/bens/exemplo/ortofotos/fachada";
await nav(EDITOR, 8000);
await shot("editor", [
  { n: 1, css: "[data-tour=biblioteca-danos]" },
  { n: 2, aria: "Aproximar", within: "div.absolute" },
  { n: 3, has: "mm/pixel", tag: "button" },
  { n: 4, text: "DXF", tag: "a,button" },
  { n: 5, text: "Prancha PDF", tag: "a,button" },
  { n: 6, text: "Mapeamento completo", up: 2 },
  { n: 7, css: "[data-tour=painel-orcamento]" },
]);
await doc("05-editor");
await shot("editor-ferramentas", [
  { n: 1, aria: "Mover" },
  { n: 2, aria: "Aproximar" },
  { n: 3, aria: "Afastar" },
  { n: 4, aria: "Enquadrar" },
  { n: 5, aria: "Contorno IA" },
  { n: 6, aria: "Detectar danos" },
], { clip: { x: 480, y: 50, w: 560, h: 330 } });
await click({ text: "Fissura", tag: "button" });
await sleep(1000);
await shot("editor-desenhar", [
  { n: 1, text: "Fissura", tag: "button" },
  { n: 2, has: "clique para adicionar pontos", tag: "div,span,p" },
]);
await nav(`${EDITOR}?dano=1`, 8000);
await shot("editor-dano", [
  { n: 1, has: "Detecção automática", tag: "p,span,div" },
  { n: 2, css: "[data-tour=gut] ~ * button[role=combobox], aside button[role=combobox], button[role=combobox]", nth: 0 },
  { n: 3, css: "button[role=combobox]", nth: 1 },
  { n: 4, css: "[data-tour=gut]" },
  { n: 5, has: "Prioridade 1", tag: "p,span,div", up: 1 },
  { n: 6, css: "textarea", nth: 0 },
  { n: 7, css: "textarea", nth: 1 },
  { n: 8, aria: "Excluir dano" },
]);
await doc("06-dano-gut");
await nav(EDITOR, 8000);
await click({ aria: "Contorno IA" });
await sleep(1000);
await click({ text: "Mancha", tag: "button" });
await sleep(1000);
await shot("contorno-ia", [
  { n: 1, aria: "Contorno IA" },
  { n: 2, aria: "Modo do contorno" },
]);
{
  await click({ text: "Sujidade / crosta negra", tag: "button" });
  await sleep(800);
  if (!(await ev(`!!window.__find({ text: "Mancha", tag: "button" })`))) await click({ aria: "Contorno IA" });
  await sleep(800);
  await click({ text: "Mancha", tag: "button" });
  await sleep(800);
  // modo Mancha de verdade (por cor, sem baixar modelo): um clique na mancha escura sob a cimalha, com um pouco mais de tolerância
  await mouse("mousePressed", 660, 400);
  await mouse("mouseReleased", 660, 400, 0);
  await sleep(3000);
  for (let k = 0; k < 4; k++) {
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "+", text: "+" });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "+" });
    await sleep(200);
  }
  await sleep(3000);
  await doc("07-contorno-ia");
}
await nav(EDITOR, 8000);
await click({ aria: "Detectar danos" });
for (let i = 0; i < 40; i++) {
  await sleep(1000);
  if (i > 2 && (await ev(`!!document.querySelector('[data-tour=sugestoes-ia]') && !document.body.innerText.includes('procurando danos')`))) break;
}
await sleep(1500);
await shot("deteccao", [
  { n: 1, aria: "Detectar danos" },
  { n: 2, css: "[data-tour=sugestoes-ia]" },
  { n: 3, text: "Confiança mínima", tag: "label" },
  { n: 4, text: "Rejeitar as", tag: "button" },
]);
await doc("12-deteccao");
await ev(`(() => { const b = document.querySelector('[data-tour=sugestoes-ia] ul button'); b?.click(); return !!b })()`);
await sleep(1500);
for (let i = 0; i < 4; i++) {
  await click({ aria: "Afastar" }); // a sugestão é um ponto: abre o quadro para mostrar o entorno
  await sleep(300);
}
await shot("deteccao-revisar", [
  { n: 1, text: "Sugestão da IA", tag: "span,div" },
  { n: 2, text: "Classe do dano", tag: "label" },
  { n: 3, text: "Aceitar como dano", tag: "button" },
  { n: 4, text: "Não é dano", tag: "button" },
]);

// ═══ Orçamento e entregáveis ═══
await nav("/previa/biblioteca", 4500);
await shot("precos", [
  { n: 1, text: "Fissuração", tag: "h2,h3,p,div", up: 1 },
  { n: 2, css: "input[value^='Abertura em V']" },
  { n: 3, css: "input[inputmode=decimal], input[type=number]" },
  { n: 4, text: "sugerido", tag: "span" },
]);
await doc("08-precos");

// ═══ Acompanhar ═══
await nav("/previa/comparar", 9000);
await shot("comparar", [
  { n: 1, text: "Antes:", tag: "button" },
  { n: 2, text: "Depois:", tag: "button" },
  { n: 3, text: "Cortina", tag: "button" },
  { n: 4, text: "Alinhar", tag: "button" },
  { n: 5, text: "O que mudou", up: 1 },
]);
await doc("13-comparar");

// ═══ Equipe e conta ═══
await nav("/previa/equipe", 4000);
await shot("equipe", [
  { n: 1, text: "Convidar pessoa", up: 1 },
  { n: 2, text: "Membros (2)", up: 1 },
  { n: 3, text: "Ajudar a treinar a IA do HubScan", up: 1 },
]);
await doc("09-equipe");
await nav("/previa/perfil", 4000);
await shot("perfil", [
  { n: 1, text: "Nome completo", tag: "label", up: 1 },
  { n: 2, text: "Registro profissional", tag: "label", up: 1 },
  { n: 3, text: "Prévia no carimbo", up: 1 },
  { n: 4, text: "Senha", tag: "h2,h3,p,div", up: 1 },
]);
await nav("/previa/mapas", 4500);
await shot("mapas", [{ n: 1, has: "Fachada principal", tag: "a" }]);

await nav("/previa/demonstracao?missao=7", 5000);
await doc("10-missoes");

ws.close();
proc.kill();
process.exit(0);
