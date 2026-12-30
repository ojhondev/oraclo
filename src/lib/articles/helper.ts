import type { Post } from "../updates";

/** Data de publicação dos guias. */
export const DATE = "2026-11-09";

/** Fotos próprias do site usadas como capa dos guias. */
export const IMG = {
  fachada: { image: "/site/showcase-fachada.jpg", imageAlt: "Fachada de edifício histórico fotografada para vistoria técnica" },
  vista: { image: "/site/showcase-vista.jpg", imageAlt: "Vista de fachada em escala preparada para o mapa de danos" },
  tablet: { image: "/site/tablet-mapa-de-danos.jpg", imageAlt: "Mapa de danos de fachada aberto num tablet" },
  retificada: { image: "/hub/bonfim-plana.webp", imageAlt: "Fachada de igreja histórica corrigida em escala" },
  igreja2010: { image: "/hub/se.webp", imageAlt: "Fachada de igreja histórica brasileira" },
  igreja2021: { image: "/hub/ouro-preto.webp", imageAlt: "Igreja histórica em Ouro Preto" },
  convento: { image: "/hub/capela.webp", imageAlt: "Capela histórica brasileira" },
  arquiteta: { image: "/site/arquiteta-escritorio.jpg", imageAlt: "Arquiteta analisando projeto de restauro no escritório" },
  livros: { image: "/site/notebook-livros.jpg", imageAlt: "Notebook e livros técnicos sobre patologia das construções" },
} as const;

/** Endereços do Estúdio Restaura, para os temas de restauro e patrimônio. */
export const ER = {
  servicos: "https://estudiorestaura.com.br/servicos",
  projetos: "https://estudiorestaura.com.br/projetos",
  sobre: "https://estudiorestaura.com.br/sobre",
  blog: "https://estudiorestaura.com.br/blog",
  contato: "https://estudiorestaura.com.br/contato",
};

type ArticleInput = Omit<Post, "banner" | "author" | "date"> & Partial<Pick<Post, "date" | "author">>;

/** Monta um guia com os campos fixos (data, autor, sem banner no app). */
export const article = (a: ArticleInput): Post => ({ date: DATE, updated: DATE, author: "Equipe HubScan", banner: "", ...a });
