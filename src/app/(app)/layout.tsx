import { cookies } from "next/headers";
import { requireUser } from "@/lib/auth";
import { listRecent } from "@/lib/recent";
import { AppShell } from "@/components/app-nav";
import { COLLAPSE_COOKIE } from "@/lib/ui-prefs";
import { HelpCenter } from "@/components/help";
import { Tour } from "@/components/tour";
import { DemoTour } from "@/components/demo-tour";
import { UpdatesBanner } from "@/components/updates-banner";
import { latestPost } from "@/lib/updates";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const user = await requireUser();
  const [recent, jar] = await Promise.all([listRecent(user.orgId), cookies()]);
  return (
    <>
      <AppShell
        user={user}
        recent={recent}
        initialPinned={jar.get(COLLAPSE_COOKIE)?.value === "0"}
        banner={<UpdatesBanner slug={latestPost.slug} text={latestPost.banner} />}
      >
        {children}
      </AppShell>
      <HelpCenter />
      <Tour autoStart={!user.onboarded} />
      <DemoTour />
    </>
  );
}
