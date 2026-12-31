/** Telas usadas no site. `css` tira do print o que a animação desenha por cima; `probe` guarda a posição (em px da tela) do que ela precisa. */
const WIDE = [1600, 754];
const TALL = [390, 524];
const PHONE = [390, 823];
const CARD = [720, 615];

const VISTA = "/bens/exemplo/ortofotos/fachada";
const SEM_MANCHAS = "svg.touch-none image~*:not(rect){visibility:hidden!important}";
const zoom = (n, fx, fy) => `(async()=>{const s=document.querySelector("svg.touch-none");for(let i=0;i<${n};i++){const r=s.getBoundingClientRect();s.dispatchEvent(new WheelEvent("wheel",{deltaY:-100,clientX:r.x+r.width*${fx},clientY:r.y+r.height*${fy},bubbles:true,cancelable:true}));await new Promise(r=>setTimeout(r,60))}})()`;
const recolher = `document.querySelector('[aria-label="Recolher biblioteca de danos"]')?.click()`;
/** Posição da foto e da área da tela no mapa de danos. */
const foto = `()=>({foto:document.querySelector("svg.touch-none image").getBoundingClientRect(),tela:document.querySelector("svg.touch-none").getBoundingClientRect()})`;
const dica = `[...document.querySelectorAll("p,div,span")].filter(e=>/sugest(ão|ões) tracejada/.test(e.textContent)&&!e.children.length).forEach(e=>e.style.visibility="hidden")`;
const botao = (t) => `[...document.querySelectorAll("button,a,[role=radio]")].find(b=>b.textContent.trim().startsWith(${JSON.stringify(t)}))?.click()`;
const rolar = (t, y = 24) => `(()=>{const e=[...document.querySelectorAll("h1,h2,h3,p")].find(x=>x.textContent.includes(${JSON.stringify(t)}));if(e)scrollBy({top:e.getBoundingClientRect().top-${y},behavior:"instant"})})()`;

export const SHOTS = [
  { group: "a", name: "ia", size: WIDE, route: `${VISTA}?ia=1`, css: SEM_MANCHAS, act: `(async()=>{${recolher};await new Promise(r=>setTimeout(r,500));${dica};await ${zoom(4, 0.5, 0.3)}})()`, probe: foto },
  { group: "a", name: "ia-m", size: TALL, route: `${VISTA}?ia=1`, css: SEM_MANCHAS, act: `(async()=>{${dica};await ${zoom(1, 0.5, 0.3)}})()`, probe: foto },
  { group: "a", name: "mapa", size: CARD, route: VISTA, css: SEM_MANCHAS, act: `(async()=>{${dica};await ${zoom(3, 0.5, 0.35)}})()`, probe: foto },
  { group: "a", name: "deteccao", size: [1100, 615], route: `${VISTA}?ia=1`, css: SEM_MANCHAS, act: `(async()=>{${recolher};await new Promise(r=>setTimeout(r,500));${dica};await ${zoom(3, 0.02, 0.3)}})()`, clip: `()=>new DOMRect(380,0,720,615)`, probe: foto },
  { group: "b", name: "contorno", size: [1100, 615], route: `${VISTA}?dano=1`, css: SEM_MANCHAS, act: `(async()=>{${recolher};await new Promise(r=>setTimeout(r,500));${dica};await ${zoom(6, 0.62, 0.46)}})()`, clip: `()=>new DOMRect(380,0,720,615)`, probe: foto },
  { group: "b", name: "fone-mapa", size: PHONE, route: `${VISTA}?ia=1`, css: SEM_MANCHAS, act: dica, probe: foto },
  { group: "b", name: "plana", size: CARD, route: VISTA, css: SEM_MANCHAS, act: `(async()=>{${dica};${botao("10,00 mm")}})()` },
  { group: "b", name: "comparar", size: CARD, route: "/comparar", settle: 2500 },
  { group: "c", name: "3d", size: WIDE, route: "/bens/exemplo/modelos/fachada?escala=1", settle: 5500 },
  { group: "c", name: "3d-m", size: TALL, route: "/bens/exemplo/modelos/fachada?escala=1", settle: 5000 },
  { group: "c", name: "nuvem", size: CARD, route: "/bens/exemplo/modelos/fachada?escala=1", settle: 5000 },
  { group: "c", name: "fone-nuvem", size: PHONE, route: "/bens/exemplo/modelos/fachada?escala=1", settle: 9000 },
  { group: "d", name: "desenho", size: WIDE, route: "/desenho", css: "[role=status]{visibility:hidden}", settle: 2500 },
  { group: "d", name: "desenho-m", size: TALL, route: "/desenho", css: "[role=status]{visibility:hidden}", settle: 2500 },
  { group: "d", name: "desenho-c", size: CARD, route: "/desenho", css: "[role=status]{visibility:hidden}", settle: 2500 },
  { group: "d", name: "prancha", size: WIDE, route: "/pranchas", clip: "()=>new DOMRect(255,0,1000,754)", settle: 2500 },
  { group: "d", name: "fone-filmar", size: PHONE, route: "/camera?tipo=video", act: botao("Entendi"), after: 2500 },
  { group: "e", name: "orcamento", size: WIDE, route: "/projeto?aba=danos" },
  { group: "e", name: "orcamento-m", size: TALL, route: "/projeto?aba=danos", act: rolar("Por prazo", 72) },
  { group: "e", name: "orcamento-c", size: CARD, route: "/projeto?aba=danos", act: rolar("Por prazo", 124) },
  { group: "e", name: "prioridade", size: CARD, route: "/projeto", act: rolar("O que tratar primeiro", 124) },
  { group: "e", name: "fone-envio", size: PHONE, route: "/captura?estado=pronto" },
  { group: "f", name: "laudo", size: WIDE, route: "/relatorio", css: "#topo svg[viewBox*=' 1350 '] , a[aria-label='Ver o mapa de danos'] svg{visibility:hidden}", probe: `()=>({foto:document.querySelector("a[aria-label='Ver o mapa de danos'] img").getBoundingClientRect()})` },
  { group: "f", name: "laudo-m", size: TALL, route: "/relatorio" },
  { group: "f", name: "laudo-c", size: CARD, route: "/relatorio", act: rolar("Mapa de danos", 84) },
  { group: "f", name: "cantos", size: CARD, route: "/nova-vista?tipo=fachada&foto=1", settle: 2500, act: rolar("Marque os quatro cantos", 76) },
  { group: "f", name: "entradas", size: CARD, route: "/nova-vista" },
];
