"use client";

/** Na prévia nada é salvo: as chamadas ao servidor (server actions) param aqui, sem levar ao login. */
if (typeof window !== "undefined" && location.pathname.startsWith("/previa")) {
  const original = window.fetch;
  window.fetch = (input, init) => (location.pathname.startsWith("/previa") && new Headers(init?.headers).has("next-action") ? new Promise<Response>(() => {}) : original(input, init));
}

export function NoServer() {
  return null;
}
