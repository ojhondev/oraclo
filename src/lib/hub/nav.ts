import { AUDIENCES } from "./audiences";
import { IMG } from "./demo";
import { FEATURES } from "./features";

/** Menus, contato e links do site do HubScan (só português). */
export const ACCESS = { href: "/contato", label: "Pedir acesso" };
export const LOGIN = { href: "/login", label: "Entrar" };

export type NavItem = { href: string; label: string; hint?: string };

const feat = (g: string) => FEATURES.filter((f) => f.group === g).map((f) => ({ href: `/recursos/${f.slug}`, label: f.menu }));

/** Menu "Plataforma": três colunas e um cartão de destaque. */
export const PLATFORM_COLS: { label: string; items: NavItem[] }[] = [
  { label: "Levantar", items: [...feat("Levantar"), { href: "/campo", label: "Programa para Windows" }, { href: "/plataforma", label: "Visão geral" }] },
  { label: "Diagnosticar", items: feat("Diagnosticar") },
  { label: "Entregar", items: [...feat("Entregar"), { href: "/integracoes", label: "Archicad, CAD e BIM" }] },
];
export const PLATFORM_CARD = { href: "/integracoes", title: "Usa Archicad?", text: "O mapa sai em DXF, com uma camada por tipo de dano.", img: IMG.planta };

/** Menu "Para quem": seis áreas e três cartões com foto. */
export const AUDIENCE_ITEMS: NavItem[] = AUDIENCES.map((a) => ({ href: `/para-quem/${a.id}`, label: a.title, hint: a.short }));
export const AUDIENCE_CARDS = [
  { href: "/recursos/nuvem-de-pontos-e-3d", title: "3D pelo celular", text: "Do vídeo à nuvem de pontos.", img: IMG.torres, color: "var(--hub-sky)" },
  { href: "/ferramentas", title: "Ferramentas grátis", text: "Calcule prioridade e horas gastas.", img: IMG.prancheta, color: "var(--hub-sand)" },
  { href: "/recursos/inteligencia-artificial", title: "IA do HubScan", text: "O que ela faz e o que fica com você.", img: IMG.engenheiro, color: "var(--hub-lilac)" },
];

export const LEARN_ITEMS: NavItem[] = [
  { href: "/index", label: "Guias e novidades" },
  { href: "/docs", label: "Documentação" },
  { href: "/historias", label: "Casos" },
  { href: "/ferramentas", label: "Ferramentas grátis" },
  { href: "/marcador", label: "Marcador de escala" },
  { href: "/sobre", label: "Sobre o HubScan" },
];

export const FOOTER: { label: string; items: NavItem[] }[] = [
  { label: "Para quem", items: AUDIENCE_ITEMS.map(({ href, label }) => ({ href, label })) },
  { label: "Plataforma", items: [{ href: "/plataforma", label: "Visão geral" }, ...FEATURES.map((f) => ({ href: `/recursos/${f.slug}`, label: f.menu })), { href: "/campo", label: "Programa para Windows" }, { href: "/integracoes", label: "Integrações e formatos" }] },
  {
    label: "Aprender",
    items: [
      { href: "/index", label: "Guias e novidades" },
      { href: "/docs", label: "Documentação" },
      { href: "/historias", label: "Casos" },
    ],
  },
  {
    label: "Ferramentas grátis",
    items: [
      { href: "/ferramentas#gut", label: "Calculadora de prioridade" },
      { href: "/ferramentas#horas", label: "Calculadora de horas" },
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
