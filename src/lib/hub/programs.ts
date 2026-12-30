/**
 * Programas que abrem os arquivos do HubScan. O HubScan NÃO se conecta a eles nem grava os formatos
 * próprios (.pln, .rvt, .dwg): exporta formatos abertos que esses programas importam. Não prometer
 * integração direta. Archicad e Revit conferidos na ajuda oficial (Graphisoft e Autodesk).
 */
export type Program = { id: string; name: string; icon: string; color: string; file: "DXF" | "GLB" | "PDF"; how: string };

export const PROGRAMS: Program[] = [
  { id: "archicad", name: "Archicad", icon: "/hub/apps/archicad.svg", color: "#2D50A5", file: "DXF", how: "Abra o DXF ou mescle no projeto aberto. As camadas de dano entram junto." },
  { id: "autocad", name: "AutoCAD", icon: "/hub/apps/autocad.svg", color: "#E51050", file: "DXF", how: "Abra direto. A fachada vem como imagem de referência, em metros." },
  { id: "revit", name: "Revit", icon: "/hub/apps/autodeskrevit.svg", color: "#186BFF", file: "DXF", how: "Use Inserir, Vincular CAD, na vista de elevação da fachada." },
  { id: "sketchup", name: "SketchUp Pro", icon: "/hub/apps/sketchup.svg", color: "#005F9E", file: "DXF", how: "Importe o DXF em metros como base do modelo." },
  { id: "vectorworks", name: "Vectorworks", icon: "/hub/apps/vectorworks.svg", color: "#142127", file: "DXF", how: "Importe em DXF e mantenha as camadas separadas." },
  { id: "rhino", name: "Rhino", icon: "/hub/apps/rhinoceros.svg", color: "#801010", file: "DXF", how: "Abra ou importe. Cada tipo de dano vira uma camada." },
  { id: "qgis", name: "QGIS", icon: "/hub/apps/qgis.svg", color: "#589632", file: "DXF", how: "Adicione como camada vetorial para juntar a outros levantamentos." },
  { id: "libreoffice", name: "LibreOffice Draw", icon: "/hub/apps/libreoffice.svg", color: "#18A303", file: "DXF", how: "Abra sem ter um CAD instalado, para conferir ou imprimir." },
  { id: "blender", name: "Blender", icon: "/hub/apps/blender.svg", color: "#E87D0D", file: "GLB", how: "Importe o modelo 3D em GLB, com textura." },
];

export const EXPORTS: [string, string, string][] = [
  ["DXF", "Mapa de danos em CAD", "Em metros, com a imagem da fachada, uma camada por tipo de dano, hachuras, rótulos e legenda."],
  ["PDF", "Laudo A4 e prancha A3", "Laudo com a marca do escritório e prancha com legenda, prontos para assinar e imprimir."],
  ["LAS", "Nuvem de pontos", "Para quem trabalha com nuvem de pontos em outro programa. Em beta."],
  ["GLB", "Modelo 3D com textura", "Abre no navegador e em programas de modelagem. Em beta."],
];

export const IMPORTS: [string, string][] = [
  ["JPG e PNG", "Fotos de celular, câmera ou drone"],
  ["Vídeo", "Gravação da fachada feita no celular"],
  ["Ortofoto", "Imagem já em escala, vinda de outro programa"],
  ["Planta", "Imagem de planta, calibrada por uma medida"],
  ["LAS, LAZ, E57, PLY, XYZ", "Nuvens de pontos, em beta"],
  ["GLB, OBJ, FBX", "Modelos 3D, em beta"],
];
