import { redirect } from "next/navigation";
import { getOrCreateInvitationBySlug } from "@/lib/invitation";
import { getTranslations } from "@/i18n/get-translations";
import { Screen, Card } from "@/components/ui/screen";
import { MessageCard } from "@/components/ui/message-card";
import { InvitationClient } from "@/components/invitation/invitation-client";

export const dynamic = "force-dynamic";

export default async function InvitePage({
  params,
}: PageProps<"/invite/[slug]">) {
  const { slug } = await params;
  // Auto-creates the invitation on first visit; returns the existing one (with
  // its current state) if the slug already exists.
  const result = await getOrCreateInvitationBySlug(slug);

  if (result.status === "invalid") {
    const { t } = getTranslations(null);
    return <MessageCard title={t("notFoundTitle")} body={t("notFoundBody")} />;
  }

  if (result.status === "limit_reached") {
    const { t } = getTranslations(null);
    return <MessageCard title={t("limitTitle")} body={t("limitBody")} />;
  }

  const invitation = result.invitation;

  // Already answered — send them straight to the plan step, which shows either
  // the selection UI (accepted) or the completed confirmation.
  if (invitation.status !== "pending") {
    redirect(`/invite/${slug}/plan`);
  }

  return (
    <Screen>
      <Card>
        <InvitationClient
          slug={invitation.slug}
          recipientName={invitation.recipientName}
          locale={invitation.locale}
        />
      </Card>
    </Screen>
  );
}
