/** Páginas de recurso (/recursos/[slug]). Só o que a plataforma já faz. `panel` liga à tela em feature-visual.tsx. */
export type Feature = {
  slug: string;
  menu: string;
  group: "Levantar" | "Diagnosticar" | "Entregar";
  eyebrow: string;
  /** Título em duas vozes: a primeira linha sem serifa, a segunda serifada. */
  title: [string, string];
  lead: string;
  color: string;
  panel: string;
  points: { title: string; text: string; panel: string }[];
  before: string[];
  after: string[];
  faq: [string, string][];
  related: string[];
};

export const FEATURES: Feature[] = [
  {
    slug: "vista-em-escala",
    menu: "Vista em escala",
    group: "Levantar",
    eyebrow: "Vista em escala",
    title: ["Fotografe do chão.", "Meça como se fosse planta."],
    lead: "Uma foto comum e uma medida real viram uma imagem plana da fachada, com milímetros por pixel.",
    color: "var(--hub-sky)",
    panel: "cantos",
    points: [
      { title: "Quatro cantos e uma medida", text: "Marque um retângulo real da parede e informe largura e altura. A perspectiva é corrigida no navegador.", panel: "cantos" },
      { title: "A lente também é corrigida", text: "Linhas que deveriam ser retas ajudam a tirar a distorção da câmera. A vista mostra a precisão estimada.", panel: "plana" },
      { title: "Outras entradas", text: "Ortofoto de drone, planta em imagem e vídeo do celular também viram vistas do mesmo projeto.", panel: "entradas" },
    ],
    before: ["Croqui, trena e escada", "Foto que não serve para medir", "Desenhar a fachada antes de mapear"],
    after: ["Uma medida de referência", "Imagem em escala, com precisão à mostra", "Mapear direto sobre a fachada"],
    faq: [
      ["Qual câmera eu preciso?", "A do seu celular serve. Quanto mais de frente e mais nítida a foto, melhor a precisão."],
      ["E uma fachada alta, que não cabe numa foto?", "Você pode criar mais de uma vista da mesma fachada ou trazer uma ortofoto feita com drone."],
      ["Substitui o levantamento topográfico?", "Não. Serve para diagnóstico e quantitativos. Para locação de obra ou desaprumo, continue usando o equipamento adequado."],
    ],
    related: ["mapa-de-danos", "laudo-e-pranchas", "inteligencia-artificial"],
  },
  {
    slug: "mapa-de-danos",
    menu: "Mapa de danos",
    group: "Diagnosticar",
    eyebrow: "Mapa de danos",
    title: ["O dano no lugar certo,", "com medida, causa e preço."],
    lead: "Marque áreas, fissuras e pontos sobre a fachada em escala. A área e o custo aparecem enquanto você desenha.",
    color: "var(--hub-peach)",
    panel: "mapa",
    points: [
      { title: "22 tipos de dano prontos", text: "Fissura, umidade, eflorescência, biodeterioração, perda de reboco e outros, com cor, hachura e tratamento.", panel: "contorno" },
      { title: "Cada dano vira uma ficha", text: "Gravidade, urgência, tendência, causa provável, recomendação e fotos ficam presos ao ponto da fachada.", panel: "prioridade" },
      { title: "Quantitativo que se soma sozinho", text: "Metros quadrados, metros lineares e unidades por tipo de dano, por vista e no imóvel inteiro.", panel: "orcamento" },
    ],
    before: ["Hachura desenhada à mão no CAD", "Áreas copiadas para a planilha", "Causa e foto em outro arquivo"],
    after: ["Contorno sobre a própria imagem", "Área calculada no momento", "Tudo na ficha do dano"],
    faq: [
      ["Posso marcar sem usar IA?", "Pode. O desenho manual tem áreas, linhas e pontos, com ajuste de cada vértice."],
      ["Dá para levar o mapa ao CAD?", "Sim. O DXF sai em metros, com uma camada para cada tipo de dano."],
      ["A equipe pode trabalhar no mesmo projeto?", "Sim. Cada pessoa entra com o próprio acesso e papel."],
    ],
    related: ["inteligencia-artificial", "orcamento", "comparar-vistorias"],
  },
  {
    slug: "inteligencia-artificial",
    menu: "IA do HubScan",
    group: "Diagnosticar",
    eyebrow: "IA do HubScan",
    title: ["A IA faz a parte repetitiva.", "Você faz o diagnóstico."],
    lead: "Contornar, procurar e comparar são tarefas longas. A IA adianta cada uma e deixa a decisão com quem assina.",
    color: "var(--hub-violet)",
    panel: "deteccao",
    points: [
      { title: "Contorno em um clique", text: "Aponte a mancha ou desenhe uma caixa em volta do dano. O contorno aparece pronto para ajustar.", panel: "contorno" },
      { title: "Primeira leitura da fachada", text: "A IA percorre a vista e sugere fissuras, manchas e perdas, com o motivo e a confiança de cada sugestão.", panel: "deteccao" },
      { title: "Comparação entre datas", text: "Duas vistorias alinhadas pelos mesmos pontos, com cada dano classificado como novo, maior, estável ou tratado.", panel: "comparar" },
    ],
    before: ["Horas de contorno manual", "Medo de deixar um dano passar", "Comparar fotos no olho"],
    after: ["Contorno pronto para revisar", "Uma segunda leitura da fachada", "Mudanças apontadas dano a dano"],
    faq: [
      ["A IA pode errar?", "Pode. Por isso toda sugestão espera a sua decisão: aceitar, ajustar ou rejeitar. Nada entra no laudo sozinho."],
      ["O laudo diz que usei IA?", "Sim. O documento informa quantos danos tiveram apoio da IA e que foram revisados pelo responsável."],
      ["Minhas fotos treinam a IA?", "Só se o seu escritório autorizar. A opção vem desligada e pode ser revogada."],
      ["Preciso de um computador potente?", "Não. O contorno roda no navegador e se adapta a computadores simples."],
    ],
    related: ["mapa-de-danos", "comparar-vistorias", "vista-em-escala"],
  },
  {
    slug: "comparar-vistorias",
    menu: "Comparar vistorias",
    group: "Diagnosticar",
    eyebrow: "Comparar vistorias",
    title: ["O antes e o depois,", "dano por dano."],
    lead: "Alinhe a mesma fachada em duas datas e veja o que mudou, sem depender da memória nem da pasta de fotos.",
    color: "var(--hub-lilac)",
    panel: "comparar",
    points: [
      { title: "Alinhe com poucos pontos", text: "Marque o mesmo canto nas duas imagens. Fotos de ângulos diferentes ficam na mesma posição.", panel: "cantos" },
      { title: "Situação de cada dano", text: "Novo, cresceu, estável, diminuiu ou sumiu. Você enxerga a tendência, e não só o estado atual.", panel: "comparar" },
      { title: "Próxima vistoria marcada", text: "Defina a data ou o intervalo. O projeto avisa na tela quando a visita está perto ou atrasada.", panel: "prioridade" },
    ],
    before: ["Pastas com fotos soltas", "Ângulos que não batem", "Evolução no achismo"],
    after: ["Vistorias por data no projeto", "Fachadas alinhadas", "Crescimento medido"],
    faq: [
      ["As fotos precisam ser do mesmo ponto?", "Não. O alinhamento corrige a diferença de ângulo entre as duas vistas."],
      ["Serve para acompanhar obra?", "Sim. Danos tratados deixam de aparecer e ficam marcados como resolvidos na comparação."],
    ],
    related: ["mapa-de-danos", "laudo-e-pranchas", "inteligencia-artificial"],
  },
  {
    slug: "orcamento",
    menu: "Orçamento",
    group: "Entregar",
    eyebrow: "Orçamento",
    title: ["O preço nasce no mapa,", "não em outra planilha."],
    lead: "Cada dano multiplica a medida pelo preço do seu escritório. O total muda na hora em que o mapa muda.",
    color: "var(--hub-green)",
    panel: "orcamento",
    points: [
      { title: "A tabela é sua", text: "Defina o tratamento e o preço por m², metro ou unidade. Os valores iniciais são só um ponto de partida.", panel: "orcamento" },
      { title: "O que tratar primeiro", text: "Gravidade, urgência e tendência viram uma nota. O orçamento também aparece por prazo.", panel: "prioridade" },
      { title: "Mostrar ou ocultar", text: "Você decide se o laudo do cliente leva os preços ou só os quantitativos.", panel: "laudo" },
    ],
    before: ["Quantidades redigitadas", "Fórmula quebrada na planilha", "Revisão manual a cada mudança"],
    after: ["Medida e preço ligados", "Total sempre atualizado", "Orçamento por tipo e por prazo"],
    faq: [
      ["Os preços já vêm prontos?", "Vêm valores sugeridos para começar. Eles não são tabela oficial e devem ser trocados pelos seus."],
      ["Posso entregar o laudo sem preço?", "Pode. O orçamento é uma seção opcional do documento."],
    ],
    related: ["laudo-e-pranchas", "mapa-de-danos", "comparar-vistorias"],
  },
  {
    slug: "laudo-e-pranchas",
    menu: "Laudo e pranchas",
    group: "Entregar",
    eyebrow: "Laudo e pranchas",
    title: ["Termine o mapa.", "O documento já está montado."],
    lead: "Laudo em PDF, prancha A3 e DXF saem do mesmo projeto, com os mesmos números.",
    color: "var(--hub-sand)",
    panel: "laudo",
    points: [
      { title: "Laudo com a sua marca", text: "Logotipo, registro profissional, metodologia, vistas, tabela de danos e recomendações. Todo texto é editável.", panel: "laudo" },
      { title: "Prancha pronta para imprimir", text: "A3 com a fachada em escala, hachuras, legenda e carimbo.", panel: "prancha" },
      { title: "DXF para o seu CAD", text: "Abre no Archicad, no AutoCAD e em outros programas, com camadas separadas por tipo de dano.", panel: "prancha" },
    ],
    before: ["Copiar e colar entre programas", "Legenda refeita a cada prancha", "Número do laudo diferente do desenho"],
    after: ["Um projeto, três documentos", "Legenda automática", "Mesmos números em tudo"],
    faq: [
      ["O HubScan assina o laudo?", "Não. A responsabilidade técnica e a assinatura são do profissional. O documento já traz os campos."],
      ["Exporta em .PLN, .RVT ou .DWG?", "Não nesses formatos próprios. Exporta em DXF, que esses programas importam."],
    ],
    related: ["orcamento", "vista-em-escala", "mapa-de-danos"],
  },
];
export const featureBy = (slug: string) => FEATURES.find((f) => f.slug === slug);
