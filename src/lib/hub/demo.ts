/**
 * Dados das telas mostradas no site. Nada aqui é inventado: vem do caso Igreja e Convento do Carmo
 * (Horta, Açores), montado na plataforma a partir de fotos públicas de 2010 (src/lib/site/carmo.ts).
 */
import { CARMO, type CaseDamage } from "@/lib/site/carmo";

export const IMG = {
  convento: "/hub/convento.webp",
  fachada: "/hub/fachada-escala.webp",
  igreja: "/hub/igreja.webp",
  tablet: "/hub/tablet.webp",
  escritorio: "/hub/escritorio.webp",
  notebook: "/hub/notebook.webp",
  campo: "/hub/campo.webp",
  // Pexels (licença gratuita, uso comercial). As pessoas são modelos: nunca dar nome, cargo ou fala a elas.
  restauro: "/hub/restauro.webp",
  arquiteta: "/hub/arquiteta.webp",
  engenheira: "/hub/engenheira.webp",
  inspecao: "/hub/inspecao.webp",
  obra: "/hub/obra.webp",
  pericia: "/hub/pericia.webp",
  celular: "/hub/celular-fachada.webp",
  mesa: "/hub/mesa.webp",
  cad: "/hub/cad.webp",
  cadNote: "/hub/cad-notebook.webp",
  equipe: "/hub/equipe.webp",
  tela: "/hub/tela.webp",
  reboco: "/hub/fachada-reboco.webp",
  mofo: "/hub/fachada-mofo.webp",
  conservacao: "/hub/conservacao.webp",
  maquete: "/hub/maquete.webp",
};

export const CONVENTO = CARMO.convento.damages;
export const FACHADA = CARMO.igreja.damages;
export const ALL: CaseDamage[] = [...CONVENTO, ...FACHADA];
export const TOTAL_CENTS = ALL.reduce((s, d) => s + d.costCents, 0);
export const TOTAL_AREA = ALL.reduce((s, d) => s + (d.areaM2 ?? 0), 0);

export const brl = (cents: number) => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const num = (v: number) => v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Mesmas faixas da plataforma (src/lib/pricing.ts): 64, 27 e 12. */
export const band = (gut: number) => (gut >= 64 ? "Imediata" : gut >= 27 ? "Curto prazo" : gut >= 12 ? "Médio prazo" : "Monitorar");

export const short: Record<string, string> = {
  BIO: "Biodeterioração",
  SUJ: "Sujidade",
  VID: "Vidro quebrado",
  VEG: "Vegetação",
  DES: "Desagregação do reboco",
  DPT: "Perda de pintura",
};

export type TypeRow = { code: string; name: string; color: string; count: number; area: number; cents: number };
export const BY_TYPE: TypeRow[] = Object.values(
  ALL.reduce<Record<string, TypeRow>>((m, d) => {
    const r = (m[d.code] ??= { code: d.code, name: short[d.code] ?? d.name, color: d.color, count: 0, area: 0, cents: 0 });
    r.count++;
    r.area += d.areaM2 ?? 0;
    r.cents += d.costCents;
    return m;
  }, {}),
).sort((a, b) => b.cents - a.cents);
