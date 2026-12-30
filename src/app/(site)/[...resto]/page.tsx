import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Página não encontrada" };

/** Endereço que não existe: mostra a página 404 com o visual do site. */
export default function Resto() {
  notFound();
}
