"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Loader2 } from "lucide-react";
import { parsePointCloud } from "@/lib/pointcloud";
import type { ReportDamage, ReportModel } from "@/lib/report";
import { cn } from "@/lib/utils";

const VIEWS = [
  { label: "Frente", dir: [0, 0, 1] },
  { label: "Lado", dir: [1, 0, 0] },
  { label: "Topo", dir: [0, 1, 0.001] },
  { label: "3D", dir: [0.6, 0.35, 1] },
] as const;

async function download(url: string, onProgress: (p: number) => void, signal: AbortSignal) {
  const res = await fetch(url, { signal });
  if (!res.ok || !res.body) throw new Error("O modelo não pôde ser baixado.");
  const len = Number(res.headers.get("content-length")) || 0;
  const reader = res.body.getReader();
  const parts: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    total += value.length;
    if (len) onProgress(Math.min(95, Math.round((total / len) * 95)));
  }
  const buf = new Uint8Array(total);
  let o = 0;
  for (const p of parts) {
    buf.set(p, o);
    o += p.length;
  }
  return buf.buffer;
}

/** Só visualização: girar, aproximar e tocar nos danos. O visualizador com medidas é o da área logada. */
export default function ModelStage({ model, damages, selected, onSelect }: { model: ReportModel; damages: ReportDamage[]; selected: string | null; onSelect: (id: string) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const pinEls = useRef(new Map<string, HTMLButtonElement>());
  const look = useRef<(dir: readonly [number, number, number]) => void>(() => {});
  const [progress, setProgress] = useState<number | null>(0);
  const [error, setError] = useState<string | null>(null);
  const byId = new Map(damages.map((d) => [d.id, d]));

  useEffect(() => {
    const el = wrap.current!;
    const abort = new AbortController();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError("Este aparelho não consegue mostrar modelos 3D.");
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, model.meta?.potree ? 1.5 : 2));
    renderer.outputColorSpace = model.format === "glb" ? THREE.SRGBColorSpace : THREE.LinearSRGBColorSpace;
    renderer.domElement.style.touchAction = "none";
    el.prepend(renderer.domElement);
    const scene = new THREE.Scene();
    // a nuvem sai sem conversão de cor: o fundo precisa ir no mesmo espaço
    scene.background = new THREE.Color().setStyle("#201515", renderer.outputColorSpace);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.01, 1e5);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    // a roda continua rolando a página; aproximar é com Ctrl, pinça ou botões
    controls.enableZoom = false;
    const onWheel = (e: WheelEvent) => {
      controls.enableZoom = e.ctrlKey || e.metaKey;
    };
    const onTouch = (e: PointerEvent) => {
      if (e.pointerType === "touch") controls.enableZoom = true;
    };
    el.addEventListener("wheel", onWheel, { capture: true });
    el.addEventListener("pointerdown", onTouch, { capture: true });
    const root = new THREE.Group();
    if ((model.meta?.upAxis ?? (model.format === "glb" ? "y" : "z")) === "z") root.rotation.x = -Math.PI / 2;
    if (model.meta?.level) root.quaternion.multiply(new THREE.Quaternion(...model.meta.level));
    scene.add(root);
    let origin: [number, number, number] = [0, 0, 0];
    let pins: { id: string; at: THREE.Vector3 }[] = [];
    let pot: { potree: import("potree-core").Potree; pco: import("potree-core").PointCloudOctree } | null = null;

    const resize = () => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      camera.aspect = el.clientWidth / Math.max(1, el.clientHeight);
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e!.isIntersecting));
    io.observe(el);
    const v = new THREE.Vector3();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      controls.update();
      if (pot) pot.potree.updatePointClouds([pot.pco], camera, renderer);
      renderer.render(scene, camera);
      for (const p of pins) {
        const b = pinEls.current.get(p.id);
        if (!b) continue;
        v.copy(p.at).project(camera);
        b.style.visibility = v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 ? "visible" : "hidden";
        b.style.transform = `translate(${((v.x + 1) / 2) * el.clientWidth}px, ${((1 - v.y) / 2) * el.clientHeight}px) translate(-50%, -50%)`;
      }
    };
    loop();

    (async () => {
      try {
        if (model.meta?.potree) {
          const lib = await import("potree-core");
          const base = model.meta.potree;
          const potree = new lib.Potree();
          potree.pointBudget = innerWidth < 768 ? 600_000 : 1_500_000;
          const pco = await potree.loadPointCloud("metadata.json", {
            getUrl: async (url: string) => (url.startsWith("http") ? url : base + url),
            // o armazenamento recusa o content-type da biblioteca: pedimos só o intervalo de bytes
            fetch: (input: RequestInfo | URL, init?: RequestInit) => {
              const range = new Headers(init?.headers).get("range");
              return fetch(input, { signal: abort.signal, ...(range && { headers: { Range: range } }) });
            },
          });
          pco.material.pointSizeType = lib.PointSizeType.ADAPTIVE;
          pco.material.shape = lib.PointShape.CIRCLE;
          pco.material.inputColorEncoding = 1;
          pco.material.outputColorEncoding = 1;
          root.add(pco);
          pot = { potree, pco };
        } else {
          const buf = await download(model.url, setProgress, abort.signal);
          if (model.format === "glb") {
            const draco = new DRACOLoader().setDecoderPath("/draco/");
            const gltf = await new GLTFLoader().setDRACOLoader(draco).parseAsync(buf, "");
            draco.dispose();
            // a fotogrametria já traz a luz na textura
            gltf.scene.traverse((o) => {
              const m = o as THREE.Mesh;
              if (!m.isMesh) return;
              const old = m.material as THREE.MeshStandardMaterial;
              m.material = new THREE.MeshBasicMaterial({ map: old.map ?? null, color: old.map ? 0xffffff : (old.color ?? 0xcccccc), side: THREE.DoubleSide, vertexColors: !!m.geometry.attributes.color });
            });
            root.add(gltf.scene);
          } else {
            const pc = parsePointCloud(model.format, buf);
            origin = pc.origin;
            const geo = new THREE.BufferGeometry();
            geo.setAttribute("position", new THREE.BufferAttribute(pc.positions, 3));
            if (pc.colors) geo.setAttribute("color", new THREE.BufferAttribute(pc.colors, 3, true));
            root.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 2.5, sizeAttenuation: false, vertexColors: !!pc.colors, color: pc.colors ? 0xffffff : 0xbbbbbb })));
          }
        }
        if (abort.signal.aborted) return;
        root.updateMatrixWorld(true);
        const bounds = pot ? new THREE.Box3().copy(pot.pco.boundingBox).applyMatrix4(pot.pco.matrixWorld) : new THREE.Box3().setFromObject(root);
        const size = bounds.getSize(new THREE.Vector3()).length() || 1;
        const center = bounds.getCenter(new THREE.Vector3());
        camera.near = size / 5000;
        camera.far = size * 20;
        camera.updateProjectionMatrix();
        controls.minDistance = size / 40;
        controls.maxDistance = size * 3;
        look.current = (dir) => {
          camera.position.copy(center).addScaledVector(new THREE.Vector3(...dir).normalize(), size * (camera.aspect < 0.8 ? 1.15 : 0.9));
          controls.target.copy(center);
        };
        look.current(VIEWS[3].dir);
        pins = model.pins.map((p) => ({ id: p.damageId, at: root.localToWorld(new THREE.Vector3(p.at[0] - origin[0], p.at[1] - origin[1], p.at[2] - origin[2])) }));
        setProgress(null);
      } catch (e) {
        if (abort.signal.aborted) return;
        console.error(e);
        setError("Não foi possível abrir o modelo agora. Recarregue a página para tentar de novo.");
        setProgress(null);
      }
    })();

    return () => {
      abort.abort();
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("wheel", onWheel, { capture: true });
      el.removeEventListener("pointerdown", onTouch, { capture: true });
      controls.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        for (const mat of [m.material].flat()) {
          (mat as THREE.MeshBasicMaterial | undefined)?.map?.dispose();
          mat?.dispose?.();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [model]);

  return (
    <div ref={wrap} className="absolute inset-0 overflow-hidden bg-[#201515] text-white">
      {progress === null &&
        !error &&
        model.pins.map((p) => {
          const d = byId.get(p.damageId);
          if (!d) return null;
          return (
            <button
              key={p.damageId}
              type="button"
              ref={(b) => void (b ? pinEls.current.set(p.damageId, b) : pinEls.current.delete(p.damageId))}
              onClick={() => onSelect(p.damageId)}
              aria-label={`${d.name} (${d.tag})`}
              title={d.name}
              className="invisible absolute top-0 left-0 grid size-9 place-items-center"
            >
              <span className={cn("rounded-full border-2 border-white shadow-(--shadow-float)", selected === p.damageId ? "size-6" : "size-4")} style={{ background: d.color }} />
            </button>
          );
        })}
      {(progress !== null || error) && (
        <div role="status" className="absolute inset-0 grid place-content-center justify-items-center gap-3 px-6 text-center text-[15px]">
          {error ?? (
            <>
              <Loader2 className="size-6 animate-spin" /> Abrindo o modelo{progress ? ` · ${progress}%` : "…"}
            </>
          )}
        </div>
      )}
      {progress === null && !error && (
        <div className="absolute inset-x-0 bottom-4 mx-auto flex w-fit overflow-hidden rounded-xl border bg-card text-foreground shadow-(--shadow-float)">
          {VIEWS.map((x) => (
            <button key={x.label} type="button" onClick={() => look.current(x.dir)} className="h-10 border-r px-4 text-[14px] font-medium last:border-r-0 hover:bg-primary-soft">
              {x.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
