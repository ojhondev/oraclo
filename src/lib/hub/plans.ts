/**
 * PROPOSTA de planos, a decidir com o dono do produto: nomes, divisão de recursos e preços. Enquanto
 * `price` for null a página diz que o preço sai na abertura. Nada disso está ligado a cobrança.
 */
export type Plan = { id: string; name: string; for: string; price: string | null; featured?: boolean; intro: string; items: string[] };

export const PLANS: Plan[] = [
  {
    id: "autonomo",
    name: "Autônomo",
    for: "Para quem assina os próprios laudos.",
    price: null,
    intro: "Inclui:",
    items: ["Vistas em escala a partir de fotos", "Mapa de danos com contorno por IA", "Orçamento e prioridade automáticos", "Laudo e prancha em PDF, DXF em camadas"],
  },
  {
    id: "escritorio",
    name: "Escritório",
    for: "Para equipes que dividem vistoria, desenho e laudo.",
    price: null,
    featured: true,
    intro: "Tudo do Autônomo, mais:",
    items: ["Equipe com papéis de acesso", "Laudo com a sua marca e o seu registro", "Detecção de danos com IA", "Editor de desenho técnico", "Comparação de vistorias"],
  },
  {
    id: "instituicao",
    name: "Instituição",
    for: "Para acervos, órgãos públicos e muitos imóveis.",
    price: null,
    intro: "Tudo do Escritório, mais:",
    items: ["Acesso só de leitura para clientes", "Agenda de próximas vistorias", "Modelo 3D e nuvem de pontos, em beta", "Implantação acompanhada"],
  },
];

/** Comparativo: [recurso, explicação, autônomo, escritório, instituição]. */
type Row = [string, string, boolean, boolean, boolean];
export const COMPARE: { group: string; rows: Row[] }[] = [
  {
    group: "Levantamento",
    rows: [
      ["Vista em escala a partir de foto", "Correção de perspectiva e de lente, com precisão estimada.", true, true, true],
      ["Ortofoto e planta", "Imagens que já vêm em escala ou calibradas por uma medida.", true, true, true],
      ["Fotos e danos pelo celular", "Com fila para enviar depois, quando faltar sinal.", true, true, true],
      ["Nuvem de pontos e modelo 3D", "Gerar pelo vídeo do celular, abrir e medir no navegador. Em beta.", false, false, true],
    ],
  },
  {
    group: "Mapa de danos e IA",
    rows: [
      ["Biblioteca com 22 tipos de dano", "Cor, hachura e tratamento de cada um.", true, true, true],
      ["Contorno em um clique", "A IA desenha e você ajusta.", true, true, true],
      ["Detecção de danos com IA", "Sugestões para aceitar ou rejeitar.", false, true, true],
      ["Comparação de vistorias", "O que surgiu, cresceu ou foi tratado.", false, true, true],
    ],
  },
  {
    group: "Orçamento e documentos",
    rows: [
      ["Orçamento por tipo e por prazo", "Medida multiplicada pelo preço da sua tabela.", true, true, true],
      ["Laudo em PDF editável", "Todos os textos podem mudar antes de gerar.", true, true, true],
      ["Editor de desenho técnico", "Camadas, cotas, blocos e pranchas, com IA para janelas iguais.", false, true, true],
      ["Prancha A3 e DXF em camadas", "Para Archicad, AutoCAD, Revit e outros.", true, true, true],
      ["Logotipo e registro do escritório", "Na capa, na assinatura e no rodapé.", false, true, true],
    ],
  },
  {
    group: "Equipe e acompanhamento",
    rows: [
      ["Equipe com papéis", "Administra, edita, só captura ou só vê.", false, true, true],
      ["Acesso de leitura para clientes", "Compartilhar sem risco de alteração.", false, false, true],
      ["Agenda de próximas vistorias", "Aviso na tela quando está perto ou atrasada.", false, false, true],
      ["Implantação acompanhada", "Ajuda para trazer os primeiros imóveis.", false, false, true],
    ],
  },
];
