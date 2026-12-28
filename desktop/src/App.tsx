import { useCallback, useEffect, useState } from "react";
import { Shell } from "./components/shell";
import { Home } from "./screens/home";
import { NewProject } from "./screens/novo";
import { ProjectView } from "./screens/project";
import { VistaFlow } from "./screens/vista";
import { persist } from "./lib/store";

export type Route = { screen: "home" } | { screen: "novo" } | { screen: "project"; id: string } | { screen: "vista"; projectId: string; vistaId: string };

export function App() {
  // n: cada ida a uma tela recarrega os dados, mesmo se for a mesma tela (abrir de novo um arquivo)
  const [{ route, n }, setNav] = useState<{ route: Route; n: number }>({ route: { screen: "home" }, n: 0 });
  const go = useCallback((next: Route) => setNav((s) => ({ route: next, n: s.n + 1 })), []);
  useEffect(() => {
    void persist();
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [n]);

  // a vista ocupa a tela toda, como o editor do site
  if (route.screen === "vista") return <VistaFlow key={n} projectId={route.projectId} vistaId={route.vistaId} go={go} />;
  return (
    <Shell route={route} go={go}>
      {route.screen === "home" && <Home key={n} go={go} />}
      {route.screen === "novo" && <NewProject key={n} go={go} />}
      {route.screen === "project" && <ProjectView key={n} id={route.id} go={go} />}
    </Shell>
  );
}
