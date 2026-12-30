/** Menus, contato e textos comuns do site do HubScan (só português). */
export const ACCESS = { href: "/contato", label: "Pedir acesso" };
export const LOGIN = { href: "/login", label: "Entrar" };

export type NavItem = { href: string; label: string; hint?: string };
export type NavMenu = { label: string; href?: string; items?: NavItem[] };

export const NAV: NavMenu[] = [
  {
    label: "Plataforma",
    items: [
      { href: "/plataforma", label: "Visão geral", hint: "Tudo o que o HubScan faz" },
      { href: "/plataforma#levantamento", label: "Vista em escala", hint: "Da foto torta à fachada medida" },
      { href: "/plataforma#diagnostico", label: "Mapa de danos com IA", hint: "Contorno, detecção e comparação" },
      { href: "/plataforma#entrega", label: "Orçamento e laudo", hint: "Preços, prioridade e documentos" },
      { href: "/plataforma#confianca", label: "Precisão e dados", hint: "Como medimos e o que guardamos" },
    ],
  },
  {
    label: "Para quem",
    items: [
      { href: "/para-quem#restauro", label: "Restauro e patrimônio" },
      { href: "/para-quem#arquitetura", label: "Escritórios de arquitetura" },
      { href: "/para-quem#engenharia", label: "Engenharia e patologia" },
      { href: "/para-quem#inspecao", label: "Inspeção predial" },
      { href: "/para-quem#obra", label: "Construtoras e retrofit" },
      { href: "/para-quem#pericia", label: "Perícias e seguros" },
    ],
  },
  { label: "Planos", href: "/planos" },
  {
    label: "Aprender",
    items: [
      { href: "/index", label: "Guias e novidades", hint: "Artigos sobre diagnóstico de fachadas" },
      { href: "/docs", label: "Documentação", hint: "O passo a passo com as telas" },
      { href: "/historias/carmo-da-horta", label: "Caso: Igreja do Carmo", hint: "Um diagnóstico completo" },
    ],
  },
  { label: "Sobre", href: "/sobre" },
];

export const FOOTER: { label: string; items: NavItem[] }[] = [
  NAV[1] as { label: string; items: NavItem[] },
  NAV[0] as { label: string; items: NavItem[] },
  {
    label: "Aprender",
    items: [
      { href: "/index", label: "Guias e novidades" },
      { href: "/docs", label: "Documentação" },
      { href: "/historias", label: "Casos" },
      { href: "/marcador", label: "Marcador de escala" },
    ],
  },
  {
    label: "HubScan",
    items: [
      { href: "/sobre", label: "Sobre" },
      { href: "/planos", label: "Planos" },
      { href: "/contato", label: "Contato" },
      { href: "/login", label: "Entrar" },
    ],
  },
];
