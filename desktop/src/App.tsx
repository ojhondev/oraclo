import { useEffect, useState } from "react";
import { Home } from "./screens/home";
import { ProjectView } from "./screens/project";
import { VistaFlow } from "./screens/vista";
import { persist } from "./lib/store";

export type Route = { screen: "home" } | { screen: "project"; id: string } | { screen: "vista"; projectId: string; vistaId: string };

export function App() {
  const [route, setRoute] = useState<Route>({ screen: "home" });
  useEffect(() => {
    void persist();
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route]);

  if (route.screen === "project") return <ProjectView id={route.id} go={setRoute} />;
  if (route.screen === "vista") return <VistaFlow projectId={route.projectId} vistaId={route.vistaId} go={setRoute} />;
  return <Home go={setRoute} />;
}
