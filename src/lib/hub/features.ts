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
    lead: "A foto tirada da calçada vira uma fachada plana e medível, com a precisão à mostra.",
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
    related: ["nuvem-de-pontos-e-3d", "mapa-de-danos", "inteligencia-artificial"],
  },
  {
    slug: "nuvem-de-pontos-e-3d",
    menu: "Nuvem de pontos e 3D",
    group: "Levantar",
    eyebrow: "Nuvem de pontos e 3D, em beta",
    title: ["Filme com o celular.", "Gire a fachada em 3D."],
    lead: "Um vídeo em volta do imóvel vira nuvem de pontos e modelo 3D, que você abre, mede e transforma em vista no navegador.",
    color: "var(--hub-peri)",
    panel: "nuvem",
    points: [
      { title: "A câmera orienta a filmagem", text: "O HubScan avisa se você anda rápido demais, se está escuro ou se falta parede no quadro, e guarda só as imagens nítidas.", panel: "filmar" },
      { title: "Meça direto na nuvem", text: "Clique em dois pontos e leia a distância. Um marcador impresso numa folha A4 dá a escala ao modelo.", panel: "nuvem" },
      { title: "Da nuvem para a fachada plana", text: "Três cliques na parede geram a vista em escala, pronta para a IA e para o mapa de danos.", panel: "plana" },
    ],
    before: ["Contratar laser scanner para cada imóvel", "Arquivos que só abrem num programa pesado", "Nuvem num lugar, mapa de danos em outro"],
    after: ["Vídeo feito com o seu celular", "Nuvem e modelo abertos no navegador", "Do 3D ao mapa no mesmo projeto"],
    faq: [
      ["O que quer dizer beta?", "Que o 3D já funciona e ainda está melhorando. O resultado depende da filmagem, da luz e da textura da parede."],
      ["Substitui o laser scanner?", "Não em trabalhos que pedem precisão de laser. Para diagnóstico e fachadas em escala, o vídeo costuma ser um começo muito mais simples."],
      ["Já tenho uma nuvem ou um modelo. Consigo usar?", "Sim. O HubScan abre LAS, PLY e GLB vindos de laser, drone ou aplicativos de celular."],
    ],
    related: ["app-no-celular", "vista-em-escala", "desenho-tecnico"],
  },
  {
    slug: "app-no-celular",
    menu: "HubScan no celular",
    group: "Levantar",
    eyebrow: "HubScan no celular",
    title: ["O levantamento inteiro", "cabe no seu bolso."],
    lead: "Fotografe, filme para o 3D, marque danos com IA e consulte o projeto em pé, na frente da fachada.",
    color: "var(--hub-green)",
    panel: "celular",
    points: [
      { title: "Filme para gerar o 3D", text: "Siga as orientações na tela e caminhe em volta do imóvel. As imagens nítidas são separadas durante a gravação.", panel: "filmar" },
      { title: "Marque o dano na hora", text: "Toque na mancha e a IA desenha o contorno. A medida e o custo aparecem ali mesmo, com o cliente ao lado.", panel: "contorno" },
      { title: "Sem sinal, sem susto", text: "As fotos ficam guardadas no aparelho e sobem quando a internet volta.", panel: "fila" },
    ],
    before: ["Prancheta, câmera e trena", "Descarregar fotos no escritório", "Descobrir depois que faltou uma medida"],
    after: ["Um celular na mão", "Fotos já dentro do projeto", "Conferência antes de ir embora"],
    faq: [
      ["Preciso baixar na loja de aplicativos?", "Não. O HubScan abre no navegador e pode virar um atalho na tela inicial, como um aplicativo."],
      ["Funciona em iPhone e Android?", "Sim. No iPhone, deixe a página aberta até as fotos terminarem de subir."],
      ["Consigo trabalhar sem internet?", "As fotos de campo ficam na fila do aparelho e são enviadas depois. Para abrir projetos e gerar documentos, é preciso conexão."],
    ],
    related: ["nuvem-de-pontos-e-3d", "inteligencia-artificial", "mapa-de-danos"],
  },
  {
    slug: "mapa-de-danos",
    menu: "Mapa de danos",
    group: "Diagnosticar",
    eyebrow: "Mapa de danos",
    title: ["O dano no lugar certo,", "com medida, causa e preço."],
    lead: "Toque no dano e a IA contorna. A área, a prioridade e o custo aparecem na mesma hora, no lugar exato da fachada.",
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
    lead: "Ela encontra danos, desenha contornos e reconhece elementos repetidos. Você confere, decide e assina.",
    color: "var(--hub-violet)",
    panel: "deteccao",
    points: [
      { title: "Contorno em um clique", text: "Aponte a mancha ou desenhe uma caixa em volta do dano. O contorno aparece pronto para ajustar.", panel: "contorno" },
      { title: "Primeira leitura da fachada", text: "A IA percorre a vista e sugere fissuras, manchas e perdas, com o motivo e a confiança de cada sugestão.", panel: "deteccao" },
      { title: "Janelas iguais no desenho", text: "Indique uma janela e a IA procura as parecidas na fachada, já com a posição e a medida sugeridas.", panel: "desenho" },
    ],
    before: ["Horas de contorno manual", "Medo de deixar um dano passar", "Copiar janela por janela no desenho"],
    after: ["Contorno pronto para revisar", "Uma segunda leitura da fachada", "Elementos repetidos já sugeridos"],
    faq: [
      ["A IA pode errar?", "Pode. Por isso toda sugestão espera a sua decisão: aceitar, ajustar ou rejeitar. Nada entra no laudo sozinho."],
      ["O laudo diz que usei IA?", "Sim. O documento informa quantos danos tiveram apoio da IA e que foram revisados pelo responsável."],
      ["Minhas fotos treinam a IA?", "Só se o seu escritório autorizar. A opção vem desligada e pode ser revogada."],
      ["Preciso de um computador potente?", "Não. O contorno roda no navegador e se adapta a computadores simples."],
    ],
    related: ["mapa-de-danos", "desenho-tecnico", "nuvem-de-pontos-e-3d"],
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
    slug: "desenho-tecnico",
    menu: "Desenho técnico",
    group: "Entregar",
    eyebrow: "Desenho técnico",
    title: ["Desenhe sobre a fachada real.", "A IA repete o que é igual."],
    lead: "Um editor de desenho dentro do HubScan, com a vista em escala no fundo, camadas, cotas, blocos e pranchas.",
    color: "var(--hub-lilac)",
    panel: "desenho",
    points: [
      { title: "Desenhe uma janela, ache as outras", text: "Mostre uma janela para a IA. Ela procura as parecidas na fachada e sugere cada uma no lugar, para você aceitar ou recusar.", panel: "desenho" },
      { title: "Medida digitada, como no CAD", text: "Linha, polilinha, arco, deslocamento, cota e bloco com medidas editáveis. Os comandos lembram os que você já usa.", panel: "plana" },
      { title: "Da tela para a prancha", text: "Folhas de A4 a A0 com escala, carimbo e legenda em PDF, ou DXF com camadas para continuar no seu programa.", panel: "prancha" },
    ],
    before: ["Importar a foto e acertar a escala no olho", "Copiar janela por janela", "Mapa de danos e desenho em arquivos separados"],
    after: ["Vista em escala já no fundo", "IA sugere os elementos repetidos", "Desenho e danos no mesmo projeto"],
    faq: [
      ["Substitui o Archicad ou o AutoCAD?", "Não. Ele resolve o levantamento da fachada e entrega DXF para você seguir no programa de projeto."],
      ["A IA desenha a fachada inteira?", "Ainda não. Ela encontra elementos repetidos, como janelas, a partir de um que você indica."],
    ],
    related: ["vista-em-escala", "laudo-e-pranchas", "nuvem-de-pontos-e-3d"],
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
