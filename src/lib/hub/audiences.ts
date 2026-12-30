import { IMG } from "./demo";

export type Audience = {
  id: string;
  tag: string;
  title: string;
  short: string;
  hero: [string, string];
  lead: string;
  pains: [string, string][];
  does: string[];
  docs: string[];
  faq: [string, string][];
  img: string;
  pos: string;
  strip: { src: string; label: string; pos?: string }[];
  color: string;
};

/** Públicos do HubScan (/para-quem/[slug]). Só descreve o que a plataforma faz de verdade. */
export const AUDIENCES: Audience[] = [
  {
    id: "restauro",
    tag: "Restauro de bens tombados",
    title: "Restauro e patrimônio",
    short: "Fachadas altas e ornamentadas, com a documentação que o órgão de preservação pede.",
    hero: ["Cada ornamento conta.", "Cada dano também."],
    lead: "Mapeie igrejas, casarões e bens tombados sobre a própria imagem da fachada, sem redesenhar cada moldura antes.",
    pains: [
      ["Redesenhar a fachada inteira antes de marcar o primeiro dano.", "O mapa é feito sobre a foto em escala. O ornamento já está lá."],
      ["Provar para o órgão de preservação o que mudou depois da obra.", "Vistorias por data, comparadas sobre a mesma fachada."],
      ["Separar pátina, sujidade e biodeterioração na mesma parede.", "Biblioteca de danos com cor e hachura próprias para cada um."],
    ],
    does: ["Biblioteca com 22 tipos de dano", "Prancha A3 com hachuras e legenda", "Comparação entre vistorias", "Ficha do bem com proteção e processo"],
    docs: ["Laudo de estado de conservação", "Prancha de mapa de danos", "DXF em camadas"],
    faq: [
      ["Funciona em fachada barroca, cheia de relevo?", "Sim, para mapear danos na elevação. Partes muito salientes ou curvas têm menos precisão na foto e podem pedir uma vista própria."],
      ["Atende às exigências do IPHAN?", "O HubScan gera mapa, legenda e laudo com os seus textos. As exigências mudam conforme o processo, então confira com o órgão responsável."],
    ],
    img: IMG.restauro,
    pos: "50% 30%",
    strip: [
      { src: IMG.igreja, label: "Igrejas", pos: "30% 40%" },
      { src: IMG.reboco, label: "Casarões" },
      { src: IMG.conservacao, label: "Bens integrados" },
      { src: IMG.convento, label: "Conventos", pos: "30% 50%" },
      { src: IMG.restauro, label: "Escultura e cantaria", pos: "50% 25%" },
    ],
    color: "var(--hub-lilac)",
  },
  {
    id: "arquitetura",
    tag: "Projeto e consultoria",
    title: "Escritórios de arquitetura",
    short: "Uma base em escala do existente para começar o projeto já sabendo o estado do imóvel.",
    hero: ["Comece o projeto sabendo", "o que está na parede."],
    lead: "O levantamento da fachada e o diagnóstico ficam no mesmo lugar e seguem para o CAD ou BIM que você já usa.",
    pains: [
      ["Levantar o existente come o prazo do projeto.", "Fotos e uma medida de referência criam a base em escala."],
      ["Cada pessoa guarda os arquivos do seu jeito.", "Um projeto por imóvel, com acesso para a equipe toda."],
      ["O cliente não entende por que a fachada custa tanto.", "Orçamento por tipo de dano, apontado no desenho."],
    ],
    does: ["Vista em escala a partir de foto", "DXF para Archicad, Revit e AutoCAD", "Equipe com papéis de acesso", "Laudo com a marca do escritório"],
    docs: ["DXF em metros", "Laudo com logotipo e registro", "Prancha A3"],
    faq: [
      ["Uso Archicad. Consigo aproveitar o mapa?", "Sim. Exporte em DXF e abra ou mescle no Archicad. Os danos chegam em camadas separadas."],
      ["Preciso trocar o meu programa de projeto?", "Não. O HubScan cuida do diagnóstico e entrega arquivos para o programa que você já usa."],
    ],
    img: IMG.arquiteta,
    pos: "50% 22%",
    strip: [
      { src: IMG.mesa, label: "Reforma" },
      { src: IMG.escritorio, label: "Retrofit", pos: "85% 50%" },
      { src: IMG.maquete, label: "Projeto novo no existente" },
      { src: IMG.cadNote, label: "Compatibilização" },
      { src: IMG.equipe, label: "Consultoria" },
    ],
    color: "var(--hub-peach)",
  },
  {
    id: "engenharia",
    tag: "Patologia das construções",
    title: "Engenharia e patologia",
    short: "Fissuras em metros, áreas em m² e a margem de erro de cada medida no documento.",
    hero: ["Número no laudo", "precisa de método."],
    lead: "Cada área e cada comprimento sai de uma vista com escala, precisão estimada e pontos de conferência.",
    pains: [
      ["Alguém contesta a medida e falta como demonstrar.", "A vista guarda como foi medida e com qual precisão."],
      ["Fissura mapeada em papel, sem comprimento total.", "Linhas somadas por tipo, em metros, na fachada inteira."],
      ["Explicar prioridade sem uma regra clara.", "Gravidade, urgência e tendência numa nota que vai até 125."],
    ],
    does: ["Comprimento e área com margem de erro", "Precisão estimada da vista", "Matriz de prioridade", "Causa e recomendação por dano"],
    docs: ["Laudo técnico editável", "Tabela de danos com quantidades", "DXF com fissuras em camadas"],
    faq: [
      ["Mede abertura de fissura?", "Não pela foto da fachada. Registre a abertura medida em campo na ficha do dano; o HubScan calcula o comprimento."],
      ["Posso escrever a minha metodologia?", "Sim. O texto padrão é editável antes de gerar o PDF."],
    ],
    img: IMG.engenheira,
    pos: "50% 25%",
    strip: [
      { src: IMG.mofo, label: "Umidade", pos: "50% 30%" },
      { src: IMG.reboco, label: "Revestimentos", pos: "50% 20%" },
      { src: IMG.engenheira, label: "Estruturas" },
      { src: IMG.convento, label: "Fachadas", pos: "60% 50%" },
      { src: IMG.tela, label: "Consultoria" },
    ],
    color: "var(--hub-sky)",
  },
  {
    id: "inspecao",
    tag: "Condomínios e edifícios",
    title: "Inspeção predial",
    short: "O condomínio recebe o que tratar primeiro e quanto custa, sem precisar decifrar o laudo.",
    hero: ["Um laudo que a assembleia", "consegue votar."],
    lead: "Mostre onde está o problema, o que é urgente e quanto custa tratar, na mesma página.",
    pains: [
      ["Laudo de oitenta páginas que ninguém lê.", "Mapa, lista de prioridades e orçamento resumem a decisão."],
      ["Todo ano começar a inspeção do zero.", "A vistoria anterior continua no projeto, pronta para comparar."],
      ["Esquecer a data da próxima inspeção.", "O projeto mostra quando a visita está perto ou atrasada."],
    ],
    does: ["Orçamento por tipo e por prazo", "Lista do que é imediato", "Próxima vistoria no projeto", "Fotos e danos pelo celular"],
    docs: ["Laudo com prioridades", "Orçamento do tratamento", "Fachadas marcadas"],
    faq: [
      ["Segue a NBR 16747?", "O laudo tem estrutura e textos editáveis, que você adequa à norma. A conformidade depende do trabalho e da assinatura do profissional."],
      ["O síndico consegue acessar?", "Há um papel que só visualiza, para dividir o projeto sem risco de alteração."],
    ],
    img: IMG.inspecao,
    pos: "58% 40%",
    strip: [
      { src: IMG.inspecao, label: "Residenciais", pos: "55% 40%" },
      { src: IMG.mofo, label: "Fachadas com umidade", pos: "50% 60%" },
      { src: IMG.tablet, label: "Vistoria com tablet", pos: "70% 50%" },
      { src: IMG.celular, label: "Registro pelo celular" },
      { src: IMG.equipe, label: "Apresentação" },
    ],
    color: "var(--hub-green)",
  },
  {
    id: "obra",
    tag: "Antes de fechar o preço",
    title: "Construtoras e retrofit",
    short: "Quantitativos da recuperação antes de fechar preço, com cada m² apontado na fachada.",
    hero: ["Feche o preço sabendo", "quantos metros são."],
    lead: "Cada linha do orçamento aponta para um lugar da fachada. Menos discussão no aditivo, menos surpresa na obra.",
    pains: [
      ["Orçar recuperação de fachada no chute.", "Quantidade medida por tipo de tratamento."],
      ["Discutir com o cliente o que estava incluído.", "O mapa mostra o que foi contado e onde."],
      ["Passar a informação para quem vai executar.", "Prancha e DXF com cada área identificada."],
    ],
    does: ["Quantidades em m², metro e unidade", "Tabela de preços própria", "DXF para o executivo", "Comparação antes e depois"],
    docs: ["Orçamento por tratamento", "Prancha para a obra", "DXF"],
    faq: [
      ["Uso a tabela SINAPI. Dá para usar aqui?", "Você cadastra os preços que quiser, incluindo valores tirados da SINAPI. Não há importação automática da tabela."],
      ["Serve para medir serviço executado?", "Ajuda a comparar o que foi tratado entre duas vistorias. A medição contratual continua com a sua equipe."],
    ],
    img: IMG.obra,
    pos: "50% 25%",
    strip: [
      { src: IMG.obra, label: "Execução", pos: "50% 25%" },
      { src: IMG.reboco, label: "Recuperação de reboco" },
      { src: IMG.mesa, label: "Orçamento" },
      { src: IMG.cad, label: "Projeto executivo" },
      { src: IMG.mofo, label: "Impermeabilização", pos: "50% 70%" },
    ],
    color: "var(--hub-sand)",
  },
  {
    id: "pericia",
    tag: "Registro com data",
    title: "Perícias e seguros",
    short: "O estado do imóvel numa data, medido, e comparável com o que se viu depois.",
    hero: ["O que já existia,", "com data e medida."],
    lead: "Vistoria cautelar e sinistro dependem do antes. Guarde a foto original, a vista em escala e cada dano medido.",
    pains: [
      ["Provar que a fissura é anterior à obra vizinha.", "Vistorias datadas, com a foto original guardada."],
      ["Fotos sem escala não dizem o tamanho do dano.", "A vista em escala dá área e comprimento."],
      ["Saber quem marcou e quem conferiu cada item.", "O dano registra a origem e quem revisou."],
    ],
    does: ["Foto original junto da vista", "Danos por data de vistoria", "Origem e revisão de cada dano", "Comparação entre duas datas"],
    docs: ["Laudo com metodologia", "Vistas com danos numerados", "Relação de medidas"],
    faq: [
      ["O documento vale como prova?", "Quem avalia é o juiz ou a seguradora. O HubScan ajuda a documentar com método, data e medida."],
      ["Posso incluir quesitos e respostas?", "Sim, nos textos editáveis do laudo."],
    ],
    img: IMG.pericia,
    pos: "62% 35%",
    strip: [
      { src: IMG.pericia, label: "Vistoria cautelar", pos: "60% 40%" },
      { src: IMG.convento, label: "Sinistros", pos: "30% 50%" },
      { src: IMG.celular, label: "Registro em campo" },
      { src: IMG.tela, label: "Assistência técnica" },
      { src: IMG.mofo, label: "Vícios construtivos", pos: "50% 30%" },
    ],
    color: "var(--hub-violet)",
  },
];
export const audienceBy = (id: string) => AUDIENCES.find((a) => a.id === id);
