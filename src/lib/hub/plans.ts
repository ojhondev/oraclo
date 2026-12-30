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
    items: ["Equipe com papéis de acesso", "Tabela de preços do escritório", "Laudo com a sua marca e o seu registro", "Detecção automática e comparação de vistorias"],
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
