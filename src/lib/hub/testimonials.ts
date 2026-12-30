/**
 * Depoimentos REAIS e autorizados por escrito. Vazio = a seção não aparece no site.
 * Nunca preencher com texto inventado, nem usar foto de banco de imagem.
 */
export type Testimonial = { quote: string; name: string; role: string };
export const TESTIMONIALS: Testimonial[] = [];
