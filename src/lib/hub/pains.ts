/** Situações comuns de escritório e o que o HubScan faz em cada uma. Não são depoimentos. */
export type Pain = { scene: string; fix: string; tag: string; ai?: boolean };

export const PAINS: Pain[] = [
  { tag: "Contorno", ai: true, scene: "Dois dias no CAD contornando mancha, vértice por vértice.", fix: "Você toca na mancha e a IA desenha o contorno, já com a área em m²." },
  { tag: "Conferência", ai: true, scene: "Ampliar foto por foto com medo de deixar um dano passar.", fix: "A IA percorre a fachada e sugere o que encontrou. Você só confirma." },
  { tag: "Levantamento", scene: "O laser scanner não cabe no orçamento, e a trena não alcança a torre.", fix: "Um vídeo do celular gera a nuvem de pontos, e você mede na tela." },
  { tag: "Planilha", scene: "O cliente tirou um item. Refaz a área, o preço, o texto e exporta tudo de novo.", fix: "Você muda o dano uma vez. Mapa, orçamento e laudo acompanham." },
  { tag: "Desenho", ai: true, scene: "Copiar a mesma janela catorze vezes e acertar uma por uma.", fix: "Você indica uma janela e a IA encontra as parecidas na fachada." },
  { tag: "Campo", scene: "Voltou da vistoria e percebeu que faltou uma medida.", fix: "Se ela aparece na vista em escala ou na nuvem, você mede sem voltar lá." },
  { tag: "Reunião", scene: "O cliente leu o laudo inteiro e perguntou: afinal, o que é urgente?", fix: "Cada dano recebe uma nota de prioridade, e a lista mostra por onde começar." },
  { tag: "Memória", scene: "Essa fissura cresceu ou sempre foi assim? Ninguém lembra.", fix: "Duas vistorias alinhadas mostram o que surgiu, cresceu ou sumiu." },
];
