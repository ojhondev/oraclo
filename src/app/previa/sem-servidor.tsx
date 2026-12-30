"use client";

/** Na prévia nada é salvo: as chamadas ao servidor (server actions) param aqui, sem levar ao login. */
if (typeof window !== "undefined" && location.pathname.startsWith("/previa")) {
  const original = window.fetch;
  const parada = (url: string, init?: RequestInit) => new Headers(init?.headers).has("next-action") || /\/api\/(upload|demo)\b/.test(url);
  window.fetch = (input, init) =>
    location.pathname.startsWith("/previa") && parada(input instanceof Request ? input.url : String(input), init) ? new Promise<Response>(() => {}) : original(input, init);
}

export function NoServer() {
  return null;
}
