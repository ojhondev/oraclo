import { CONVENTO } from "@/lib/hub/demo";
import { DamageImage, PanelBudget, PanelCompare, PanelCorners, PanelDetect, PanelFlat, PanelOutline, PanelPriority, PanelReport, PanelSheet, PanelVideo } from "./screens";

function PanelMap() {
  return (
    <div className="absolute inset-0 px-[7%] pt-[8%]">
      <div className="h-full overflow-hidden rounded-t-[14px]">
        <DamageImage view="convento" damages={CONVENTO} box={[380, 520, 2900, 1940]} />
      </div>
    </div>
  );
}

const PANELS: Record<string, () => React.ReactNode> = {
  cantos: PanelCorners,
  plana: PanelFlat,
  entradas: PanelVideo,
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
