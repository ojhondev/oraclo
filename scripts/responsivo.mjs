/**
 * Fiscal de responsividade: abre cada rota no Edge sem janela, muda o tamanho e mede o que quebrou.
 * Não altera nada no projeto; só lê a página que o servidor já está servindo.
 *
 *   node scripts/responsivo.mjs /site /planos                 todas as larguras de TAMANHOS
 *   node scripts/responsivo.mjs --tam 390x844,1366x657 /site  só estes tamanhos
 *   node scripts/responsivo.mjs --json saida.json /site       guarda os achados crus
 *   node scripts/responsivo.mjs --fotos pasta /site           página inteira, em pedaços de 3000px
 *   node scripts/responsivo.mjs --recarrega /site             recarrega a cada tamanho (mais lento e mais fiel)
 *   node scripts/responsivo.mjs --pular MIUDO,ORFA /site      esconde tipos
 * Outras opções: --base http://localhost:3035  --porta 9000
 * No Git Bash, antes: export MSYS_NO_PATHCONV=1 (senão "/site" vira caminho do Windows).
 * Sai com código 1 quando existe achado grave (ROLAGEM, COBERTO, CORTADO, PASSA, ERRO).
 *
 * Tipos:
 *   ERRO     página não abriu, status >= 400 ou exceção de JavaScript
 *   ROLAGEM  a página rola para o lado; mostra quem passa da borda
 *   COBERTO  texto debaixo de imagem, fundo opaco ou outro texto
 *   CORTADO  caixa com overflow hidden menor que o próprio texto (truncate e line-clamp não contam)
 *   PASSA    texto passa da borda de um ancestral que recorta
 *   ALVO     botão, aba ou link em bloco com menos de 32px de altura (só abaixo de 768px)
 *   MIUDO    texto abaixo de 10px na tela, contando transform e escala de SVG
 *   ORFA     título com palavra sozinha na última linha, ou várias linhas de uma palavra só
 * "[ilustr]" = dentro de aria-hidden ou de SVG (texto de ilustração, menos grave).
 */
import { spawn } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const TAMANHOS = "320x568,360x740,390x844,430x932,600x960,768x1024,820x1180,1024x768,1180x820,1280x640,1280x720,1366x657,1440x780,1536x730,1920x950,2560x1300";
const GRAVES = ["ERRO", "ROLAGEM", "COBERTO", "CORTADO", "PASSA"];
const EDGE = process.env.EDGE ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const AQUI = dirname(fileURLToPath(import.meta.url));

// ---------- argumentos ----------
const op = { base: "http://localhost:3035", porta: "9000", tam: TAMANHOS, pular: "" };
const rotas = [];
for (let a = process.argv.slice(2), i = 0; i < a.length; i++) {
  if (a[i] === "--recarrega") op.recarrega = true;
  else if (a[i].startsWith("--")) op[a[i].slice(2)] = a[++i];
  else rotas.push(a[i]);
}
if (!rotas.length) throw new Error("Diga pelo menos uma rota.");
const tamanhos = op.tam.split(",").map((t) => t.split("x").map(Number));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- o que roda dentro da página ----------
async function medir(largura, raiz) {
  const achados = [];
  const quadro = () => new Promise((r) => setTimeout(r, 16));
  const nome = (e) => {
    const c = String(e.className?.baseVal ?? e.className ?? "").split(/\s+/).slice(0, 5).join(".");
    return e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (c ? "." + c : "") + (e.tagName === "IMG" ? `(${(e.currentSrc || e.src).split("/").pop()})` : "");
  };
  const txt = (e) => (e.textContent || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 60);
  const ilustr = (e) => !!e.closest("[aria-hidden=true],svg");
  const add = (tipo, e, det) => achados.push({ tipo, ilustr: ilustr(e), texto: txt(e), el: nome(e), det });
  const ss = getComputedStyle;
  const pais = function* (e) { for (let p = e.parentElement; p; p = p.parentElement) yield p; };
  const visivel = (e) => {
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false; // inclui sr-only
    if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    return !ss(e).clipPath.startsWith("inset(50%");
  };
  // Leva o elemento ao centro mexendo só em quem rola de verdade. scrollIntoView também desloca caixas
  // overflow:hidden e inventa cortes que a pessoa nunca vê.
  const rolar = (e) => {
    for (const p of pais(e)) {
      if (p === document.body || p === document.documentElement) break;
      const s = ss(p), a = e.getBoundingClientRect(), b = p.getBoundingClientRect();
      if (/auto|scroll/.test(s.overflowY) && p.scrollHeight > p.clientHeight) p.scrollTop += a.top + a.height / 2 - b.top - p.clientHeight / 2;
      if (/auto|scroll/.test(s.overflowX) && p.scrollWidth > p.clientWidth) p.scrollLeft += a.left + a.width / 2 - b.left - p.clientWidth / 2;
    }
    const a = e.getBoundingClientRect();
    scrollBy({ top: a.top + a.height / 2 - innerHeight / 2, behavior: "instant" });
  };
  // retângulos só do texto próprio do elemento, não da caixa
  const linhas = (e, tudo) => {
    const nos = [];
    if (tudo) { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) nos.push(w.currentNode); }
    else nos.push(...[...e.childNodes].filter((n) => n.nodeType === 3));
    return nos.filter((n) => n.data.trim()).flatMap((n) => { const g = document.createRange(); g.selectNodeContents(n); return [...g.getClientRects()]; }).filter((r) => r.width > 2 && r.height > 2);
  };
  const alfa = (c) => { const m = c.match(/[\d.]+%?/g) ?? []; return c === "transparent" ? 0 : /\/|rgba/.test(c) ? parseFloat(m.at(-1)) / (m.at(-1).endsWith("%") ? 100 : 1) : 1; };
  // este elemento desenha alguma coisa opaca no ponto?
  const pinta = (e, x, y) => {
    const s = ss(e);
    let o = +s.opacity;
    for (const p of pais(e)) o *= +ss(p).opacity;
    if (o < 0.25) return false;
    if (["IMG", "VIDEO", "CANVAS", "IFRAME"].includes(e.tagName)) return true;
    if (e instanceof SVGElement) return e.tagName !== "svg" && ((s.fill !== "none" && alfa(s.fill) * +s.fillOpacity > 0.5) || (s.stroke !== "none" && parseFloat(s.strokeWidth) > 3));
    if (alfa(s.backgroundColor) > 0.5) return true;
    if (s.backgroundImage.includes("url(")) return true;
    return linhas(e).some((r) => x > r.left && x < r.right && y > r.top + r.height * 0.2 && y < r.bottom - r.height * 0.2);
  };

  // 1. rolagem lateral
  const doc = document.documentElement;
  if (Math.max(doc.scrollWidth, document.body.scrollWidth) > largura + 1) {
    const culpados = [...document.body.querySelectorAll("*")].filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width && r.right > largura + 1 && ![...pais(e)].some((p) => p !== document.body && p !== doc && ss(p).overflowX !== "visible");
    });
    add("ROLAGEM", culpados.at(-1) ?? document.body, `página com ${doc.scrollWidth}px em ${largura}px; passam: ${culpados.slice(-3).map(nome).join(" | ")}`);
  }

  const todos = [...(raiz ? document.querySelector(raiz) : document.body).querySelectorAll("*")].filter((e) => !["SCRIPT", "STYLE", "NOSCRIPT", "TITLE", "DEFS", "OPTION"].includes(e.tagName) && !e.closest("nextjs-portal"));
  const comTexto = todos.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && visivel(e));

  // 2. cobertura, ponto a ponto, com pointer-events ligado em tudo para enxergar camadas decorativas
  const st = document.createElement("style");
  st.textContent = "*{pointer-events:auto!important;scroll-behavior:auto!important}";
  document.head.append(st);
  for (const e of comTexto) {
    if (e.closest(".hub-marquee")) continue; // esteira em movimento
    let r = e.getBoundingClientRect();
    if (r.top < 90 || r.bottom > innerHeight - 20 || r.left < 0 || r.right > innerWidth) { rolar(e); await quadro(); }
    const pts = linhas(e).slice(0, 12).flatMap((l) => [0.04, 0.27, 0.5, 0.73, 0.96].map((f) => [l.left + l.width * f, l.top + l.height / 2]));
    let coberto = 0, valem = 0, quem = null;
    for (const [x, y] of pts) {
      if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
      const pilha = document.elementsFromPoint(x, y);
      const k = pilha.findIndex((p) => p === e || e.contains(p));
      if (k < 0) continue; // recortado: tratado em PASSA
      valem++;
      const dono = pilha.slice(0, k).find((p) => !p.contains(e) && !e.contains(p) && !p.closest("nextjs-portal") &&
        ![p, ...pais(p)].some((q) => (ss(q).position === "fixed" || ss(q).position === "sticky") && !q.contains(e)) && pinta(p, x, y));
      if (dono) { coberto++; quem ??= dono; }
    }
    if (coberto) add("COBERTO", e, `${coberto}/${valem} pontos sob ${nome(quem)}`);

    // 3. recorte por um ancestral
    const caixa = linhas(e);
    if (caixa.length) {
      const L = Math.min(...caixa.map((c) => c.left)), R = Math.max(...caixa.map((c) => c.right)), T = Math.min(...caixa.map((c) => c.top)), B = Math.max(...caixa.map((c) => c.bottom));
      for (const p of [e, ...pais(e)]) {
        const s = ss(p);
        if (s.textOverflow === "ellipsis" || s.webkitLineClamp !== "none") break;
        if (/auto|scroll/.test(s.overflowX + s.overflowY)) break;
        if (p instanceof SVGElement || !/hidden|clip/.test(s.overflowX + s.overflowY)) continue;
        const q = p.getBoundingClientRect(), f = Math.max(L < q.left ? q.left - L : 0, R - q.right, T < q.top ? q.top - T : 0, B - q.bottom);
        if (f > 3 && q.width > 2) { add("PASSA", e, `${Math.round(f)}px fora de ${nome(p)}`); break; }
      }
    }
  }
  st.remove();

  // 4. caixa menor que o conteúdo
  for (const e of comTexto) {
    const s = ss(e);
    if (s.textOverflow === "ellipsis" || s.webkitLineClamp !== "none" || !/hidden|clip/.test(s.overflowX + s.overflowY)) continue;
    if (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2) add("CORTADO", e, `${e.scrollWidth}x${e.scrollHeight} em ${e.clientWidth}x${e.clientHeight}`);
  }

  // 5. alvos de toque
  if (largura < 768) for (const e of todos.filter((x) => x.matches("button,[role=tab],a[href],summary,select") && visivel(x) && !ilustr(x))) {
    if (ss(e).display === "inline") continue; // link no meio da frase
    const h = e.getBoundingClientRect().height;
    if (h < 32) add("ALVO", e, `${Math.round(h)}px de altura`);
  }

  // 6. texto miúdo
  for (const e of comTexto) {
    const k = e instanceof SVGElement ? (e.getScreenCTM?.()?.d ?? 1) : e.offsetHeight ? e.getBoundingClientRect().height / e.offsetHeight : 1;
    const px = parseFloat(ss(e).fontSize) * (Math.abs(k) || 1);
    if (px < 10) add("MIUDO", e, `${px.toFixed(1)}px`);
  }

  // 7. títulos quebrados
  for (const e of todos.filter((x) => /^H[1-3]$/.test(x.tagName) && visivel(x) && !ilustr(x))) {
    const porLinha = new Map(); // topo da palavra -> palavras
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) for (const m of w.currentNode.data.matchAll(/\S+/g)) {
      const g = document.createRange(); g.setStart(w.currentNode, m.index); g.setEnd(w.currentNode, m.index + m[0].length);
      const r = g.getBoundingClientRect(); if (!r.width) continue;
      const y = [...porLinha.keys()].find((t) => Math.abs(t - r.top) < r.height / 2) ?? r.top;
      porLinha.set(y, [...(porLinha.get(y) ?? []), m[0]]);
    }
    const l = [...porLinha.values()], n = l.flat().length, sos = l.filter((x) => x.length === 1).length;
    if (l.length > 1 && n > 3 && (l.at(-1).length === 1 && l.at(-1)[0].length < 9 || sos > 1)) add("ORFA", e, l.map((x) => x.join(" ")).join(" / "));
  }
  scrollTo(0, 0);
  return achados;
}

// ---------- navegador ----------
const perfil = join(AQUI, "..", ".cache", "perfil-fiscal-" + op.porta);
const proc = spawn(EDGE, ["--headless=new", "--hide-scrollbars", "--no-first-run", "--remote-debugging-port=" + op.porta, "--user-data-dir=" + perfil, "about:blank"], { stdio: "ignore" });
const saida = [];
try {
  let alvo;
  for (let i = 0; i < 50 && !alvo; i++) {
    await espera(200);
    try { alvo = (await (await fetch(`http://127.0.0.1:${op.porta}/json`)).json()).find((x) => x.type === "page"); } catch { /* ainda abrindo */ }
  }
  const ws = new WebSocket(alvo.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  const fila = new Map();
  let id = 0, erros = [], status = 0;
  ws.onmessage = (m) => {
    m = JSON.parse(m.data);
    if (m.id) { fila.get(m.id)?.(m.result ?? { erro: m.error }); fila.delete(m.id); }
    if (m.method === "Runtime.exceptionThrown") erros.push(m.params.exceptionDetails.exception?.description?.slice(0, 160) ?? "exceção");
    if (m.method === "Network.responseReceived" && m.params.type === "Document") status = m.params.response.status;
  };
  const cdp = (method, params = {}) => new Promise((r) => { fila.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const js = async (expression) => {
    const r = await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? "falha ao medir");
    return r.result?.value;
  };
  await cdp("Runtime.enable"); await cdp("Network.enable"); await cdp("Page.enable");
  // mobile:false de propósito: no modo celular o Edge afasta o zoom e esconde a rolagem lateral
  const tamanho = (width, height) => cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
  const abrir = async (rota) => {
    status = 0; erros = [];
    await cdp("Page.navigate", { url: op.base + rota });
    for (let i = 0; i < 100; i++) { await espera(250); try { if (status && await js("document.readyState==='complete'")) break; } catch { /* trocando de página */ } }
    await js("document.fonts.ready.then(()=>1)"); await espera(900);
  };

  for (const rota of rotas) {
    await tamanho(...tamanhos[0]); await abrir(rota);
    if (status >= 400 || !status) { saida.push({ rota, tam: "-", tipo: "ERRO", texto: "status " + status, el: "", det: "" }); continue; }
    for (const [w, h] of tamanhos) {
      await tamanho(w, h);
      if (op.recarrega) await abrir(rota); else await espera(350);
      const tam = `${w}x${h}`;
      const guarda = (l, aba) => l.forEach((a) => saida.push({ rota, tam, aba, ...a }));
      const roda = (raiz) => js(`(${medir})(${w},${JSON.stringify(raiz ?? null)})`); // raiz limita a medida a um pedaço
      guarda(await roda());
      // telas trocadas por aba (a abertura da home): mede cada uma
      const abas = await js(`document.querySelectorAll('[role=tab][aria-controls="hero-p"]').length`);
      for (let i = 1; i < abas; i++) {
        await js(`document.querySelectorAll('[role=tab][aria-controls="hero-p"]')[${i}].click()`); await espera(600);
        const vistos = new Set(saida.filter((s) => s.rota === rota && s.tam === tam).map((s) => s.tipo + s.texto + s.el));
        guarda((await roda("#hero-p")).filter((s) => !vistos.has(s.tipo + s.texto + s.el)), i + 1);
      }
      if (op.fotos) {
        mkdirSync(op.fotos, { recursive: true });
        // passa pela página para as imagens preguiçosas carregarem
        await js(`(async()=>{document.querySelectorAll('img').forEach(i=>i.loading='eager');for(let y=0;y<document.body.scrollHeight;y+=innerHeight){scrollTo({top:y,behavior:'instant'});await new Promise(r=>setTimeout(r,90))}scrollTo({top:0,behavior:'instant'});await new Promise(r=>setTimeout(r,400))})()`);
        const alt = await js("document.documentElement.scrollHeight");
        for (let y = 0, n = 1; y < alt; y += 3000, n++) {
          const { data } = await cdp("Page.captureScreenshot", { format: "jpeg", quality: 80, captureBeyondViewport: true, clip: { x: 0, y, width: w, height: Math.min(3000, alt - y), scale: 1 } });
          writeFileSync(join(op.fotos, `${rota.replace(/\W+/g, "_")}-${w}-${n}.jpg`), Buffer.from(data, "base64"));
        }
      }
    }
    [...new Set(erros)].forEach((e) => saida.push({ rota, tam: "-", tipo: "ERRO", texto: e, el: "", det: "" }));
  }
  await cdp("Browser.close");
} finally {
  proc.kill();
  await espera(600);
  try { rmSync(perfil, { recursive: true, force: true }); } catch { /* o Edge ainda segura algum arquivo */ }
}

// ---------- resumo: junta o mesmo achado em vários tamanhos ----------
if (op.json) writeFileSync(op.json, JSON.stringify(saida));
const grupos = new Map();
for (const s of saida.filter((x) => !op.pular.split(",").includes(x.tipo))) {
  const k = [s.rota, s.tipo, s.texto, s.el].join("|");
  if (!grupos.has(k)) grupos.set(k, { ...s, tams: [] });
  grupos.get(k).tams.push(s.tam);
}
for (const g of [...grupos.values()].sort((a, b) => GRAVES.includes(b.tipo) - GRAVES.includes(a.tipo)))
  console.log(`${g.tipo}${g.ilustr ? "[ilustr]" : ""}${g.aba ? `[aba ${g.aba}]` : ""} ${g.rota} {${[...new Set(g.tams)].map((t) => t.split("x")[0] + (t.startsWith("1280") ? "x" + t.split("x")[1] : "")).join(",")}} "${g.texto}" ${g.el} · ${g.det}`);
console.log(`${rotas.length} rota(s), ${tamanhos.length} tamanho(s), ${grupos.size} achado(s) distintos`);
process.exitCode = saida.some((s) => GRAVES.includes(s.tipo) && !s.ilustr) ? 1 : 0;
