import type { Metadata } from "next";
import { findReset } from "@/lib/tokens";
import { ResetExpired, ResetPassword } from "./view";

export const metadata: Metadata = { title: "Nova senha", robots: { index: false } };

export default async function ResetPage({ params }: PageProps<"/redefinir-senha/[token]">) {
  const { token } = await params;
  const r = await findReset(token);
  return r ? <ResetPassword r={r} token={token} /> : <ResetExpired />;
}
