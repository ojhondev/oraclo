import { ScreenShot, Shot, ShotPanel } from "./shot";

/* Telas do site: prints reais da plataforma com o projeto de exemplo (src/lib/hub/demo.ts), refeitos por
   scripts/site-shots.mjs. São decorativas: quem as usa marca aria-hidden. */

/** 1. A IA lendo a fachada. */
export const ScreenAI = () => (
  <ScreenShot wide={{ name: "ia", outline: true, tags: true, sweep: true, eager: true, k: 1.15, cursor: { x: 505, y: 262, label: "Contornar" } }} tall={{ name: "ia-m", outline: true, sweep: true, eager: true, k: 0.7 }} />
);
/** 2. Modelo 3D e nuvem. */
export const Screen3D = () => <ScreenShot wide={{ name: "3d" }} tall={{ name: "3d-m" }} />;
/** 3. Editor de desenho técnico. */
export const ScreenDraw = () => <ScreenShot wide={{ name: "desenho" }} tall={{ name: "desenho-m" }} />;
/** 4. Orçamento ligado ao mapa. */
export const ScreenBudget = () => <ScreenShot wide={{ name: "orcamento" }} tall={{ name: "orcamento-m" }} />;
/** 5. Laudo interativo, como o cliente abre. */
export const ScreenReport = () => <ScreenShot wide={{ name: "laudo", outline: true, k: 0.75 }} tall={{ name: "laudo-m" }} />;
/** Programa para Windows. */
export const ScreenCampo = () => <Shot name="campo" align="center" eager />;

/* ─────────────────── painéis menores (blocos de cor) ─────────────────── */
export const PanelCorners = () => <ShotPanel name="cantos" />;
export const PanelFlat = () => <ShotPanel name="plana" />;
export const PanelInputs = () => <ShotPanel name="entradas" />;
export const PanelMap = () => <ShotPanel name="mapa" outline k={0.95} align="center" />;
export const PanelOutline = () => <ShotPanel name="contorno" outline="um" k={1.15} align="right" cursor={{ x: 222, y: 356, label: "1 clique" }} />;
export const PanelDetect = () => <ShotPanel name="deteccao" outline tags sweep k={0.95} align="right" />;
export const PanelCompare = () => <ShotPanel name="comparar" align="center" />;
export const PanelBudget = () => <ShotPanel name="orcamento-c" />;
export const PanelPriority = () => <ShotPanel name="prioridade" />;
export const PanelReport = () => <ShotPanel name="laudo-c" align="center" />;
export const PanelSheet = () => <ShotPanel name="prancha" align="center" />;
export const PanelCloud = () => <ShotPanel name="nuvem" align="center" />;
export const PanelDraw = () => <ShotPanel name="desenho-c" align="center" />;
