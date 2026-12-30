/** Situações comuns de escritório e o que o HubScan faz em cada uma. Não são depoimentos. */
export type Pain = { scene: string; fix: string; tag: string };

export const PAINS: Pain[] = [
  { tag: "Desenho", scene: "Dois dias contornando mancha no CAD, vértice por vértice.", fix: "Você clica na mancha e a IA desenha o contorno. O ajuste fino continua na sua mão." },
  { tag: "Medida", scene: "A foto ficou ótima, mas não dá para medir nada nela.", fix: "Quatro cantos e uma medida real transformam a foto numa vista em escala." },
  { tag: "Planilha", scene: "O cliente pediu para tirar um item. Refaz a área, refaz o preço, refaz o texto, exporta tudo de novo.", fix: "Medida, orçamento e laudo saem do mesmo mapa. Você muda o dano uma vez e o resto acompanha." },
  { tag: "Campo", scene: "Voltou da vistoria e percebeu que faltou uma medida.", fix: "Se ela aparece na foto em escala, você mede na tela, sem voltar ao imóvel." },
  { tag: "Reunião", scene: "O condomínio leu o laudo inteiro e perguntou: afinal, o que é urgente?", fix: "Cada dano ganha uma nota de prioridade. A lista mostra o que tratar agora e o que pode esperar." },
  { tag: "Memória", scene: "Essa fissura cresceu ou sempre foi assim? Ninguém lembra.", fix: "Duas vistorias alinhadas lado a lado mostram o que surgiu, cresceu ou sumiu." },
  { tag: "Equipe", scene: "Só uma pessoa sabe montar o mapa de danos, e ela está de férias.", fix: "Biblioteca de danos, preços e modelo de laudo ficam no projeto, abertos para a equipe." },
];
