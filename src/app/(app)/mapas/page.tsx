import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { listAllMaps } from "@/lib/overview";
import { MapsView } from "./maps-view";

export const metadata: Metadata = { title: "Mapas de danos" };

export default async function MapsPage() {
  const user = await requireUser();
  return <MapsView rows={await listAllMaps(user.orgId)} />;
}
