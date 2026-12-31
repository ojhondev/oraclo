"use client";

import { useEffect } from "react";
import { countView } from "@/app/r/[token]/actions";

/** Uma abertura por aba: recarregar a página não conta de novo. */
export function CountView({ token }: { token: string }) {
  useEffect(() => {
    const key = `hubscan:laudo:${token.slice(0, 12)}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // sem armazenamento: conta assim mesmo
    }
    void countView(token).catch(() => {});
  }, [token]);
  return null;
}
