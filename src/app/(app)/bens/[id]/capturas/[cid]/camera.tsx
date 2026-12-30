"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CloudUpload, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { isBlurry, measureSharpness } from "@/lib/capture-queue";
import { useCameraStream } from "./use-camera-stream";

export type Shot = { blob: Blob; type: string; name: string; width: number; height: number; sharpness: number | null };

type ImageCaptureLike = { takePhoto: (o?: object) => Promise<Blob> };
type ImageCaptureCtor = new (track: MediaStreamTrack) => ImageCaptureLike;

const HINT = "Fotografe os danos de perto e a parede de frente, inteira no quadro. A foto de frente vira vista em escala.";

/**
 * Câmera guiada em tela cheia: usa a câmera traseira na maior resolução que o navegador
 * oferece (ImageCapture quando existe), mede a nitidez ao vivo e de cada foto.
 */
export function GuidedCamera({
  total,
  pending,
  recent,
  onShot,
  onClose,
}: {
  total: number;
  pending: number;
  recent: number[];
  onShot: (s: Shot) => Promise<void>;
  onClose: () => void;
}) {
  const { videoRef, streamRef, ready, res, error, setError } = useCameraStream();
  const capRef = useRef<ImageCaptureLike | null>(null);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState(false);
  const [live, setLive] = useState<number | null>(null);
  const [last, setLast] = useState<{ url: string; blurry: boolean } | null>(null);

  useEffect(() => {
    const track = streamRef.current?.getVideoTracks()[0];
    const IC = (window as unknown as { ImageCapture?: ImageCaptureCtor }).ImageCapture;
    if (ready && track && IC) capRef.current = new IC(track);
  }, [ready, streamRef]);

  // nitidez ao vivo da imagem da câmera (indicador antes de fotografar)
  useEffect(() => {
    if (!ready) return;
    const id = setInterval(() => {
      const v = videoRef.current;
      if (v && v.videoWidth) setLive(measureSharpness(v, v.videoWidth, v.videoHeight));
    }, 700);
    return () => clearInterval(id);
  }, [ready, videoRef]);

  const shoot = useCallback(async () => {
    const v = videoRef.current;
    if (!v || busy) return;
    setBusy(true);
    setFlash(true);
    setTimeout(() => setFlash(false), 120);
    try {
      let blob: Blob | null = null;
      if (capRef.current) {
        try {
          blob = await capRef.current.takePhoto();
        } catch {
          blob = null;
        }
      }
      if (!blob) {
        const c = document.createElement("canvas");
        c.width = v.videoWidth;
        c.height = v.videoHeight;
        c.getContext("2d")!.drawImage(v, 0, 0);
        blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.92));
      }
      if (!blob) throw new Error("Não foi possível capturar a foto.");
      const bmp = await createImageBitmap(blob);
      const sharp = measureSharpness(bmp, bmp.width, bmp.height);
      const shot: Shot = {
        blob,
        type: blob.type || "image/jpeg",
        name: `foto-${new Date().toISOString().replace(/[:.]/g, "-")}.jpg`,
        width: bmp.width,
        height: bmp.height,
        sharpness: sharp,
      };
      bmp.close();
      await onShot(shot);
      setLast((old) => {
        if (old) URL.revokeObjectURL(old.url);
        return { url: URL.createObjectURL(blob!), blurry: isBlurry(sharp, recent) };
      });
      navigator.vibrate?.(20);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }, [busy, onShot, recent, setError, videoRef]);

  const liveBlurry = isBlurry(live, recent);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black text-white">
      <video ref={videoRef} playsInline muted className="absolute inset-0 size-full object-cover" />
      <div className={cn("pointer-events-none absolute inset-0 bg-white transition-opacity duration-100", flash ? "opacity-70" : "opacity-0")} />

      {/* topo */}
      <div className="relative z-10 flex items-start gap-3 bg-[#142127] p-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <button onClick={onClose} aria-label="Fechar câmera" className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-[#142127]">
          <X className="size-6" />
        </button>
        <p className="min-w-0 flex-1 text-[16px] leading-snug font-medium">{HINT}</p>
      </div>

      {error && (
        <div className="relative z-10 m-4 rounded-2xl bg-white p-5 text-[16px] text-[#142127]">
          {error}
        </div>
      )}

      <div className="flex-1" />

      {/* indicador de nitidez */}
      {ready && (
        <div className="relative z-10 flex justify-center pb-3">
          <span className={cn("rounded-full px-4 py-2 text-[15px] font-semibold", liveBlurry ? "bg-white text-[#142127]" : "bg-[#142127] text-white")}>
            {liveBlurry ? "Imagem tremida ou desfocada: segure firme" : "Nítida"}
          </span>
        </div>
      )}

      {/* base */}
      <div className="relative z-10 flex items-center justify-between gap-4 bg-[#142127] px-6 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="relative size-16 overflow-hidden rounded-2xl bg-white/15">
          {last && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={last.url} alt="Última foto" className="size-full object-cover" />
          )}
          {last?.blurry && <span className="absolute inset-x-0 bottom-0 bg-white text-center text-[13px] font-semibold text-[#142127]">tremida</span>}
        </div>
        <button
          onClick={shoot}
          disabled={!ready || busy}
          aria-label="Fotografar"
          className="grid size-[84px] place-items-center rounded-full border-4 border-white transition-transform active:scale-95 disabled:opacity-40"
        >
          <span className="size-[66px] rounded-full bg-brand" />
        </button>
        <div className="grid w-16 justify-items-center text-center leading-tight">
          <span className="text-[26px] font-semibold tabular-nums">{total}</span>
          <span className="text-[14px]">fotos</span>
          {pending > 0 && (
            <span className="mt-1 flex items-center gap-1 text-[14px]">
              <CloudUpload className="size-4" /> {pending}
            </span>
          )}
        </div>
      </div>
      {busy && <Loader2 className="absolute top-1/2 left-1/2 z-10 size-8 -translate-1/2 animate-spin" />}
      {res && <span className="absolute right-3 bottom-1 z-10 text-[12px] text-white/70">{res}</span>}
    </div>
  );
}
