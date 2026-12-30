import { DamageImage, PanelBudget, PanelCloud, PanelCompare, PanelCorners, PanelDetect, PanelDraw, PanelFlat, PanelInputs, PanelOutline, PanelPriority, PanelReport, PanelSheet } from "./screens";
import { PhoneCloud, PhoneFilm, PhoneMap, PhoneQueue } from "./phones";

function PanelMap() {
  return (
    <div className="absolute inset-0 px-[7%] pt-[8%]">
      <div className="h-full overflow-hidden rounded-t-[14px]">
        <DamageImage box={[40, 280, 1270, 980]} />
      </div>
    </div>
  );
}

function PanelPhones() {
  return (
    <div className="absolute inset-0 flex justify-center gap-[4%] overflow-hidden pt-[7%]">
      <PhoneFilm className="shrink-0 max-sm:hidden" />
      <PhoneMap className="shrink-0 sm:mt-16" />
      <PhoneCloud className="shrink-0 max-lg:hidden" />
    </div>
  );
}

function PanelFilm() {
  return (
    <div className="absolute inset-0 flex justify-center gap-[5%] overflow-hidden pt-[7%]">
      <PhoneFilm className="shrink-0" />
      <PhoneCloud className="mt-14 shrink-0 max-sm:hidden" />
    </div>
  );
}

function PanelQueue() {
  return (
    <div className="absolute inset-0 flex justify-center gap-[5%] overflow-hidden pt-[7%]">
      <PhoneQueue className="shrink-0" />
      <PhoneMap className="mt-14 shrink-0 max-sm:hidden" />
    </div>
  );
}

const PANELS: Record<string, () => React.ReactNode> = {
  cantos: PanelCorners,
  plana: PanelFlat,
  entradas: PanelInputs,
  nuvem: PanelCloud,
  desenho: PanelDraw,
  celular: PanelPhones,
  filmar: PanelFilm,
  fila: PanelQueue,
  mapa: PanelMap,
  contorno: PanelOutline,
  deteccao: PanelDetect,
  comparar: PanelCompare,
  orcamento: PanelBudget,
  prioridade: PanelPriority,
  laudo: PanelReport,
  prancha: PanelSheet,
};

/** Bloco de cor com uma tela do produto, pelo nome usado em src/lib/hub/features.ts. */
export function FeatureVisual({ panel, color, className }: { panel: string; color: string; className?: string }) {
  const P = PANELS[panel] ?? PanelMap;
  return (
    <div aria-hidden className={`relative overflow-hidden rounded-[20px] ${className ?? "aspect-[5/4]"}`} style={{ background: color }}>
      <P />
    </div>
  );
}
