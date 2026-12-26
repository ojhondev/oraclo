# ArchRay Campo (Windows, offline)

Motor de campo do ArchRay: foto → 4 cantos de um retângulo conhecido → vista retificada em escala →
danos com IA e contorno assistido → revisão → arquivo `.archray`, que o site abre em `/bens/importar`. Tudo roda no computador, sem internet.

- Interface: Vite + React + Tailwind v4 nesta pasta; o motor é o mesmo do site (`../src/lib`, alias `@`).
- Dados: IndexedDB (projetos com fotos e vistas como Blob). Backup e envio ao site: pacote `.archray`
  (zip com `manifest.json` + `fotos/` + `vistas/`, formato `archray-campo` v1, definido em `../src/lib/campo/format.ts`).
- Janela: Tauri v2 (`src-tauri/`), só abre o WebView2; o .exe é gerado no GitHub Actions
  (`.github/workflows/campo-windows.yml`), sem Rust na máquina local.

## Comandos

- `npm run dev`: interface em http://localhost:3031 (preview "archray-campo")
- `npm run check`: tipos (inclui os arquivos do motor em `../src/lib`)
- `npm run build:app`: build da interface (`dist/`)
- Instalador: Actions → "ArchRay Campo (Windows)" → Run workflow → baixar em Artifacts.
  Tag `campo-vX.Y.Z` publica uma Release.
- `node scripts/teste-fluxo.mjs <porta>`: fluxo completo pela porta de depuração (Edge ou o app instalado).

## Etapas

1. Feita — base offline: retificação por retângulo, danos com o motor clássico cv-2, `.archray`, build do .exe.
2. Feita — contorno assistido (SlimSAM) dentro do instalador. `npm run dev` sem os modelos usa os da internet.
3. Feita — o site importa o `.archray`.
4. 3D opcional: chamar o ODM nativo do Windows como processo externo.
