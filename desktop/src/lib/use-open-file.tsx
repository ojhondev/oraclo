import { useRef, useState } from "react";
import type { Route } from "../App";
import { unpackProject } from "./campo-file";
import { getProject, saveProject } from "./store";

/** Abre um .hubscan (ou um .archray, da versão antiga) do computador e vai para o projeto. Renderize `input` uma vez na tela. */
export function useOpenFile(go: (r: Route) => void) {
  const ref = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  async function open(f: File) {
    setError(null);
    try {
      const p = await unpackProject(f);
      const existing = await getProject(p.id);
      if (existing && !confirm(`O projeto "${existing.name}" já está neste computador. Substituir pela versão do arquivo?`)) return;
      await saveProject(p);
      go({ screen: "project", id: p.id });
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const input = (
    <input
      ref={ref}
      type="file"
      accept=".hubscan,.archray,application/zip"
      hidden
      onChange={(e) => {
        const f = e.target.files?.[0];
        e.target.value = "";
        if (f) void open(f);
      }}
    />
  );
  return { pick: () => ref.current?.click(), error, input };
}
