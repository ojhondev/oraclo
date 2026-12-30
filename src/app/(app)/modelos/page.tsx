import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { listAllModels } from "@/lib/overview";
import { ModelsView } from "./models-view";

export const metadata: Metadata = { title: "Modelo 3D (beta)" };

export default async function ModelsPage() {
  const user = await requireUser();
  return <ModelsView rows={await listAllModels(user.orgId)} />;
}
