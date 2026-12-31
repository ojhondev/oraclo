import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { SamRequest, SamResponse } from "../src/lib/sam/protocol";

/** Worker de mentira: `react` decide o que cada um responde. */
class FakeWorker {
  static all: FakeWorker[] = [];
  static react: (w: FakeWorker, m: SamRequest) => void;
  onmessage: ((e: { data: SamResponse }) => void) | null = null;
  onerror: ((e: { message: string; preventDefault(): void }) => void) | null = null;
  threads = 0;
  constructor() {
    FakeWorker.all.push(this);
  }
  terminate() {}
  postMessage(m: SamRequest) {
    if (m.type === "init") this.threads = m.maxThreads;
    queueMicrotask(() => FakeWorker.react(this, m));
  }
  reply(data: SamResponse) {
    this.onmessage?.({ data });
  }
  crash() {
    this.onerror?.({ message: "Uncaught [object Event]", preventDefault() {} });
  }
}

const region = { x: 0, y: 0, w: 10, h: 10 };
const ok = (w: FakeWorker, m: SamRequest) => {
  if (m.type === "init") w.reply({ type: "ready", id: m.id, backend: "wasm", threads: w.threads });
  if (m.type === "encode") w.reply({ type: "encoded", id: m.id, ms: 1 });
  if (m.type === "decode") w.reply({ type: "decoded", id: m.id, masks: [{ points: [], score: 1 }] });
};

beforeEach(() => {
  vi.resetModules();
  FakeWorker.all = [];
  vi.stubGlobal("Worker", FakeWorker);
  vi.stubGlobal("navigator", {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => vi.unstubAllGlobals());

test("erro atrasado do worker antigo não derruba a nova tentativa com 1 thread", async () => {
  FakeWorker.react = (w, m) => {
    if (m.type === "init" && w.threads > 1) return w.crash();
    // o aviso das outras threads do worker antigo chega depois que o novo já começou
    FakeWorker.all[0]!.crash();
    ok(w, m);
  };
  const { getSam } = await import("../src/lib/sam/client");
  await expect(getSam().load()).resolves.toEqual({ backend: "wasm", threads: 1 });
});

test("falha ao decodificar refaz a imagem com 1 thread e entrega o contorno", async () => {
  FakeWorker.react = (w, m) => (m.type === "decode" && w.threads > 1 ? w.crash() : ok(w, m));
  const { getSam } = await import("../src/lib/sam/client");
  const sam = getSam();
  await sam.encode("a.jpg", region);
  await expect(sam.decode([[1, 1]], [1])).resolves.toHaveLength(1);
  expect(sam.threads).toBe(1);
});
