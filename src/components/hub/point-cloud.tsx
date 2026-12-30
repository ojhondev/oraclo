"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Nuvem de pontos do projeto de exemplo, desenhada em WebGL (sem biblioteca). O arquivo
 * public/hub/nuvem.bin tem n × (3 int16 de posição + 3 bytes de cor), em ordem aleatória. A nuvem só é
 * baixada quando aparece na tela, balança devagar e gira ao arrastar. Com movimento reduzido, fica parada.
 */
const VS = `attribute vec3 p;attribute vec3 c;uniform vec4 r;uniform vec4 k;uniform float s;varying vec3 v;
void main(){vec3 q=vec3(p.x,p.y-k.w,p.z+75.);float x=q.x*r.x+q.z*r.y;float z=-q.x*r.y+q.z*r.x;float y=q.y*r.z-z*r.w;z=q.y*r.w+z*r.z;
float d=k.z-z;gl_Position=vec4(x*k.x,y*k.y,d-20000.,d);gl_PointSize=max(1.,s/d);v=c;}`;
const FS = `precision mediump float;varying vec3 v;void main(){gl_FragColor=vec4(v,1.);}`;

let cache: Promise<ArrayBuffer> | null = null;
const load = () =>
  (cache ??= fetch("/hub/nuvem.bin").then((r) => {
    if (!r.ok) throw new Error("nuvem");
    return r.arrayBuffer();
  }));

export function PointCloud({ className, zoom = 1, yaw = -0.5, drag = true }: { className?: string; zoom?: number; yaw?: number; drag?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const cv = ref.current!;
    let raf = 0;
    let alive = true;
    let seen = false;
    let draw: ((t: number) => void) | null = null;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let user = 0;
    let down: number | null = null;
    let phase = 0;
    let last = 0;

    const start = async () => {
      const buf = await load().catch(() => null);
      if (!alive || !buf) return;
      const gl = cv.getContext("webgl", { antialias: true, alpha: true });
      if (!gl) return;
      const n = buf.byteLength / 9;
      const sh = (t: number, src: string) => {
        const o = gl.createShader(t)!;
        gl.shaderSource(o, src);
        gl.compileShader(o);
        return o;
      };
      const pr = gl.createProgram()!;
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
      const p = gl.getAttribLocation(pr, "p");
      const c = gl.getAttribLocation(pr, "c");
      gl.enableVertexAttribArray(p);
      gl.enableVertexAttribArray(c);
      gl.vertexAttribPointer(p, 3, gl.SHORT, false, 6, 0);
      gl.vertexAttribPointer(c, 3, gl.UNSIGNED_BYTE, true, 3, n * 6);
      gl.enable(gl.DEPTH_TEST);
      const U = (k: string) => gl.getUniformLocation(pr, k);
      const [ur, uk, us] = [U("r"), U("k"), U("s")];
      // posições guardadas × 50
      const S = 50;
      draw = (t) => {
        const w = cv.clientWidth;
        const h = cv.clientHeight;
        if (!w || !h) return;
        const dpr = Math.min(devicePixelRatio || 1, 2);
        if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
          cv.width = Math.round(w * dpr);
          cv.height = Math.round(h * dpr);
        }
        gl.viewport(0, 0, cv.width, cv.height);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        if (down == null) phase += Math.min(60, t - last);
        last = t;
        const a = yaw + user + (still ? 0 : Math.sin(phase / 5200) * 0.42);
        const b = 0.13;
        const dist = 980 * S;
        const f = 2.25 * zoom * Math.min(1, (w / h) * 1.05);
        gl.uniform4f(ur, Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b));
        gl.uniform4f(uk, (f * h) / w, f, dist, 172 * S);
        gl.uniform1f(us, 1.85 * S * cv.height * f * 0.5);
        gl.drawArrays(gl.POINTS, 0, w < 420 ? Math.round(n * 0.6) : n);
      };
      setReady(true);
      if (seen) loop(performance.now());
    };
    const loop = (t: number) => {
      cancelAnimationFrame(raf);
      draw?.(t);
      if (seen && alive) raf = requestAnimationFrame(loop);
    };
    let started = false;
    const io = new IntersectionObserver(
      ([e]) => {
        seen = e!.isIntersecting;
        if (seen && !started) {
          started = true;
          void start();
        } else if (seen) loop(performance.now());
        else cancelAnimationFrame(raf);
      },
      { rootMargin: "120px" },
    );
    io.observe(cv);

    const dn = (e: PointerEvent) => {
      down = e.clientX;
      cv.setPointerCapture(e.pointerId);
    };
    const mv = (e: PointerEvent) => {
      if (down == null) return;
      user += (e.clientX - down) / 180;
      down = e.clientX;
    };
    const up = () => (down = null);
    if (drag) {
      cv.addEventListener("pointerdown", dn);
      cv.addEventListener("pointermove", mv);
      cv.addEventListener("pointerup", up);
      cv.addEventListener("pointercancel", up);
    }
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      cv.removeEventListener("pointerdown", dn);
      cv.removeEventListener("pointermove", mv);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
      // libera a placa de vídeo: o navegador limita quantas telas 3D ficam abertas
      setTimeout(() => {
        if (!cv.isConnected) cv.getContext("webgl")?.getExtension("WEBGL_lose_context")?.loseContext();
      }, 0);
    };
  }, [yaw, zoom, drag]);

  return <canvas ref={ref} className={cn("block size-full transition-opacity duration-700", drag && "cursor-grab touch-pan-y active:cursor-grabbing", ready ? "opacity-100" : "opacity-0", className)} />;
}
