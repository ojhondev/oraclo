import { useCallback, useEffect, useRef, useState } from "react";
import { polygonAreaPx } from "@/lib/geometry";
import { configureSam, getSam } from "@/lib/sam/client";
import type { SamMask, SamRegion } from "@/lib/sam/protocol";

if (__SAM_LOCAL__) configureSam({ models: "/modelos/sam/" });

export type ContourPoint = { p: [number, number]; add: boolean };
type Status = null | "Abrindo a IA" | "Analisando a imagem" | "Contornando";

/**
 * Contorno assistido (SlimSAM), com a mesma regra do editor do site: a IA analisa o que está visível
 * na tela, cada clique inclui ou tira um trecho e as opções vão do contorno mais justo ao mais amplo.
 */
export function useContour(url: string | null, visible: () => SamRegion | undefined) {
  const [points, setPoints] = useState<ContourPoint[]>([]);
  const [masks, setMasks] = useState<SamMask[]>([]);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<Status>(null);
  const [message, setMessage] = useState<string | null>(null);
  const seq = useRef(0);
  const encoded = useRef<SamRegion | null>(null);
  // um pedido de cada vez: o worker guarda só a última região analisada
  const queue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    encoded.current = null;
    return () => {
      seq.current++;
    };
  }, [url]);

  const clear = useCallback(() => {
    seq.current++;
    setPoints([]);
    setMasks([]);
    setIndex(0);
    setStatus(null);
    setMessage(null);
  }, []);

  const run = useCallback(
    (next: ContourPoint[]) => {
      setPoints(next);
      setMessage(null);
      const me = ++seq.current;
      if (!next.some((q) => q.add)) {
        setMasks([]);
        setStatus(null);
        if (next.length) setMessage("Clique primeiro dentro do dano.");
        return;
      }
      const want = visible();
      if (!url || !want) return;
      queue.current = queue.current.then(async () => {
        if (me !== seq.current) return;
        try {
          const sam = getSam();
          const pts = next.map((q) => q.p);
          for (const [x, y] of pts) {
            // pontos fora da tela (depois de aproximar) entram na região
            const x1 = Math.max(want.x + want.w, Math.ceil(x) + 8);
            const y1 = Math.max(want.y + want.h, Math.ceil(y) + 8);
            want.x = Math.max(0, Math.min(want.x, Math.floor(x) - 8));
            want.y = Math.max(0, Math.min(want.y, Math.floor(y) - 8));
            want.w = x1 - want.x;
            want.h = y1 - want.y;
          }
          const cur = encoded.current;
          const covers = cur && pts.every(([x, y]) => x >= cur.x && y >= cur.y && x <= cur.x + cur.w && y <= cur.y + cur.h);
          if (!covers || Math.max(cur.w, cur.h) > Math.max(want.w, want.h) * 1.6) {
            setStatus("Abrindo a IA");
            await sam.load();
            if (me === seq.current) setStatus("Analisando a imagem");
            encoded.current = null;
            await sam.encode(url, want);
            encoded.current = want;
          }
          if (me !== seq.current) return;
          setStatus("Contornando");
          const region = encoded.current!;
          const all = (await sam.decode(pts, next.map((q) => (q.add ? 1 : 0)))).filter((m) => m.points.length >= 3);
          if (me !== seq.current) return;
          // descarta o que pega quase tudo o que está na tela: a parede inteira não é um dano
          const local = all.filter((m) => polygonAreaPx(m.points) <= region.w * region.h * 0.4);
          const list = local.length ? local : all.slice(0, 1);
          setMasks(list);
          setIndex((i) => (next.length > 1 && i < list.length ? i : 0));
          setStatus(null);
          if (!list.length) setMessage("A IA não achou um contorno aqui. Aproxime a imagem e clique no meio do dano.");
        } catch (e) {
          console.error("[contorno]", e);
          encoded.current = null;
          if (me !== seq.current) return;
          setStatus(null);
          setMasks([]);
          setMessage(`O contorno não funcionou: ${(e as Error).message}`);
        }
      });
    },
    [url, visible],
  );

  return { points, masks, mask: masks[index] ?? null, index, setIndex, status, message, run, clear };
}
