import type { Metadata } from "next";
import { getUser } from "@/lib/auth";
import { findInvite } from "@/lib/tokens";
import { InviteExpired, InviteWelcome, InviteWrongAccount } from "./view";

export const metadata: Metadata = { title: "Convite", robots: { index: false } };

export default async function InvitePage({ params }: PageProps<"/convite/[token]">) {
  const { token } = await params;
  const [inv, user] = await Promise.all([findInvite(token), getUser()]);
  if (!inv) return <InviteExpired />;
  if (user) return <InviteWrongAccount inv={inv} email={user.email} token={token} />;
  return <InviteWelcome inv={inv} token={token} />;
}
