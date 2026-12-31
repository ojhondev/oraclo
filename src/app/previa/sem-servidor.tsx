"use client";

/** Na prévia nada é salvo: as chamadas ao servidor (server actions) param aqui, sem levar ao login. */
if (typeof window !== "undefined" && location.pathname.startsWith("/previa")) {
  const original = window.fetch;
  const parada = (url: string, init?: RequestInit) => new Headers(init?.headers).has("next-action") || /\/api\/(upload|demo)\b/.test(url);
  window.fetch = (input, init) =>
    location.pathname.startsWith("/previa") && parada(input instanceof Request ? input.url : String(input), init) ? new Promise<Response>(() => {}) : original(input, init);
}

/** Endereço real → tela equivalente da prévia. Sem equivalente (PDF, DXF, site público), devolve null e nada muda. */
const ID = "[^/?#]+";
const ROTAS: [RegExp, string][] = [
  [/^\/$/, "/previa"],
  [/^\/(capturar|mapas|modelos|biblioteca|equipe|perfil|solicitacoes|envios|academy|bens\/novo)$/, "/previa/$1"],
  [/^\/bens\/importar$/, "/previa/importar"],
  [/^\/lab\/cadastro$/, "/previa/laboratorio"],
  [new RegExp(`^/lab/cadastro/${ID}$`), "/previa/laboratorio/vista"],
  [/^\/academy\/glossario$/, "/previa/glossario"],
  [/^\/academy\/demonstracao$/, "/previa/demonstracao"],
  [new RegExp(`^/academy/(${ID})$`), "/previa/aula?id=$1"],
  [new RegExp(`^/editor/${ID}$`), "/previa/desenho"],
  [new RegExp(`^/bens/${ID}$`), "/previa/projeto"],
  [new RegExp(`^/bens/${ID}/editar$`), "/previa/editar"],
  [new RegExp(`^/bens/${ID}/comparar$`), "/previa/comparar"],
  [new RegExp(`^/bens/${ID}/ortofotos/nova$`), "/previa/nova-vista"],
  [new RegExp(`^/bens/${ID}/ortofotos/${ID}$`), "/previa/bens/exemplo/ortofotos/fachada"],
  [new RegExp(`^/bens/${ID}/modelos/${ID}$`), "/previa/bens/exemplo/modelos/fachada"],
  [new RegExp(`^/bens/${ID}/capturas/${ID}$`), "/previa/captura?estado=pronto"],
];
function naPrevia(u: URL) {
  for (const [re, para] of ROTAS) {
    if (!re.test(u.pathname)) continue;
    const [rota, q] = u.pathname.replace(re, para).split("?");
    const busca = [q, u.search.slice(1)].filter(Boolean).join("&");
    return rota + (busca ? `?${busca}` : "") + u.hash;
  }
  return null;
}
if (typeof window !== "undefined" && location.pathname.startsWith("/previa")) {
  // antes do Link do Next: o clique vai para a tela da prévia, não para a real (que pede login)
  window.addEventListener(
    "click",
    (e) => {
      if (!location.pathname.startsWith("/previa") || e.button !== 0) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.origin !== location.origin || a.pathname.startsWith("/previa")) return;
      const para = naPrevia(new URL(a.href));
      if (!para) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.ctrlKey || e.metaKey || a.target === "_blank") window.open(para, "_blank");
      else location.assign(para);
    },
    true,
  );
}

export function NoServer() {
  return null;
}
