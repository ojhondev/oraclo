import type { Metadata } from "next";
import { editors, requireUser } from "@/lib/auth";
import { listSites } from "@/lib/sites";
import { ImportView } from "./view";

export const metadata: Metadata = { title: "Abrir arquivo de campo" };

export default async function ImportPage() {
  const user = await requireUser(editors);
  const sites = (await listSites(user.orgId)).map((s) => ({ id: s.id, name: s.name }));
  return <ImportView sites={sites} />;
}
