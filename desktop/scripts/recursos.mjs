// Põe em public/ o que a IA precisa para rodar sem internet:
//  - public/ort: ONNX Runtime Web (mesma versão do site, conferida pelo package-lock da raiz)
//  - public/modelos/sam: SlimSAM-77 (Apache 2.0), o modelo do contorno assistido
// Sem parâmetro só copia o que já existe no computador. Com --baixar busca o que falta e falha se
// algo não vier (é o que o build do instalador usa: ele não pode sair incompleto).
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL("..", import.meta.url));
const root = join(here, "..");
const fetchMissing = process.argv.includes("--baixar");

const ORT = ["ort.webgpu.min.mjs", "ort-wasm-simd-threaded.asyncify.mjs", "ort-wasm-simd-threaded.asyncify.wasm", "ort.wasm.min.mjs", "ort-wasm-simd-threaded.mjs", "ort-wasm-simd-threaded.wasm"];
// mesma revisão de src/lib/sam/sam.worker.ts; sha256 publicado pelo Hugging Face
const SAM_REPO = "https://huggingface.co/Xenova/slimsam-77-uniform/resolve/5850ab45f587c112167512ffef949107115e26a0/onnx/";
const SAM = {
  "vision_encoder.onnx": "9f8433273a6750b587779baa0cf5508111001bf7e7acfcf585d370139fd366d0",
  "vision_encoder_quantized.onnx": "cce23c7b2e5d4f330932738fb67ba518e04b0d99ccdd1cccd22a7da4e01f2971",
  "prompt_encoder_mask_decoder_quantized.onnx": "cb90b279f549d2cab7fd6e20c38522438c65d84bdcca3d2a764cff7d857fdce2",
};

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

const ortDir = join(here, "public", "ort");
mkdirSync(ortDir, { recursive: true });
let from = [join(root, "node_modules", "onnxruntime-web", "dist"), join(root, "public", "ort")].find((d) => ORT.every((f) => existsSync(join(d, f))));
if (!from && fetchMissing && !ORT.every((f) => existsSync(join(ortDir, f)))) {
  const { resolved, integrity } = JSON.parse(readFileSync(join(root, "package-lock.json"), "utf8")).packages["node_modules/onnxruntime-web"];
  const tgz = await get(resolved);
  const got = `sha512-${createHash("sha512").update(tgz).digest("base64")}`;
  if (got !== integrity) throw new Error("onnxruntime-web: o arquivo baixado não confere com o package-lock");
  mkdirSync(join(here, ".recursos"), { recursive: true });
  writeFileSync(join(here, ".recursos", "ort.tgz"), tgz);
  execFileSync("tar", ["-xzf", "ort.tgz"], { cwd: join(here, ".recursos") });
  from = join(here, ".recursos", "package", "dist");
}
if (from) for (const f of ORT) copyFileSync(join(from, f), join(ortDir, f));

const samDir = join(here, "public", "modelos", "sam");
for (const [f, sha] of Object.entries(SAM)) {
  const to = join(samDir, f);
  if (existsSync(to) || !fetchMissing) continue;
  const buf = await get(SAM_REPO + f);
  if (createHash("sha256").update(buf).digest("hex") !== sha) throw new Error(`${f}: o arquivo baixado não confere`);
  mkdirSync(samDir, { recursive: true });
  writeFileSync(to, buf);
}

const missing = [...ORT.map((f) => join(ortDir, f)), ...Object.keys(SAM).map((f) => join(samDir, f))].filter((f) => !existsSync(f));
if (missing.length && fetchMissing) throw new Error(`Faltam recursos: ${missing.join(", ")}`);
console.log(missing.length ? `recursos: ${missing.length} arquivo(s) fora do app; em desenvolvimento o modelo do contorno vem da internet` : "recursos: IA completa dentro do app");
