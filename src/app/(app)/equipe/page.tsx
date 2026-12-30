import type { Metadata } from "next";
import { and, asc, desc, eq, gt, isNull } from "drizzle-orm";
import { requireUser } from "@/lib/auth";
import { db, schema } from "@/lib/db";
import { emailEnabled } from "@/lib/email";
import { TeamView } from "./team-view";

export const metadata: Metadata = { title: "Equipe" };

export default async function TeamPage() {
  const me = await requireUser();
  const isAdmin = me.role === "admin";
  const { users, invitations, organizations } = schema;
  const [members, invites, [org]] = await Promise.all([
    db
      .select({ id: users.id, name: users.name, email: users.email, role: users.role, active: users.active, professionalId: users.professionalId })
      .from(users)
      .where(eq(users.orgId, me.orgId))
      .orderBy(desc(users.active), asc(users.name)),
    isAdmin
      ? db
          .select({ id: invitations.id, email: invitations.email, role: invitations.role, expiresAt: invitations.expiresAt })
          .from(invitations)
          .where(and(eq(invitations.orgId, me.orgId), isNull(invitations.acceptedAt), isNull(invitations.revokedAt), gt(invitations.expiresAt, new Date())))
          .orderBy(desc(invitations.createdAt))
      : Promise.resolve([]),
    db
      .select({
        consent: organizations.trainingConsent,
        at: organizations.trainingConsentAt,
        name: organizations.name,
        legalName: organizations.legalName,
        document: organizations.document,
        registry: organizations.registry,
        contact: organizations.contact,
        logoUrl: organizations.logoUrl,
      })
      .from(organizations)
      .where(eq(organizations.id, me.orgId)),
  ]);

  return <TeamView me={me} isAdmin={isAdmin} members={members} invites={invites} org={org} emailOn={emailEnabled()} />;
}
