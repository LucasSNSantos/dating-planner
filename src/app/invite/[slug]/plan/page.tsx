import { redirect } from "next/navigation";
import {
  getInvitationWithOptions,
  getCompletedResponse,
  groupSlotsByDate,
} from "@/lib/invitation";
import { getTranslations } from "@/i18n/get-translations";
import { formatDateLabel } from "@/lib/dates";
import { Screen, Card } from "@/components/ui/screen";
import { MessageCard } from "@/components/ui/message-card";
import { PlanClient } from "@/components/plan/plan-client";
import { BookedConfirmation } from "@/components/plan/booked-confirmation";

export const dynamic = "force-dynamic";

export default async function PlanPage({
  params,
}: PageProps<"/invite/[slug]/plan">) {
  const { slug } = await params;
  const data = await getInvitationWithOptions(slug);

  if (!data) {
    const { t } = getTranslations(null);
    return <MessageCard title={t("notFoundTitle")} body={t("notFoundBody")} />;
  }

  const { invitation, dateTypes, slots } = data;
  const { locale, t } = getTranslations(invitation.locale);

  // Not accepted yet — go back and answer the invitation first.
  if (invitation.status === "pending") {
    redirect(`/invite/${slug}`);
  }

  // Already completed — show the booked confirmation.
  if (invitation.status === "completed") {
    const response = await getCompletedResponse(invitation.id, locale);
    if (response) {
      return (
        <Screen>
          <Card>
            <BookedConfirmation
              title={t("alreadyBookedTitle")}
              emoji={response.dateType.emoji}
              dateTypeTitle={response.dateType.title}
              whenLabel={`${formatDateLabel(response.slot.date, locale)} ${t(
                "at"
              )} ${response.slot.startTime}`}
              thanksText={t("successThanks")}
              quote={t("quote")}
              quoteAuthor={t("quoteAuthor")}
            />
          </Card>
        </Screen>
      );
    }
    // Data inconsistency fallback — let them choose again.
  }

  const slotGroups = groupSlotsByDate(slots);

  return (
    <Screen wide>
      <PlanClient
        slug={invitation.slug}
        locale={locale}
        dateTypes={dateTypes}
        slotGroups={slotGroups}
      />
    </Screen>
  );
}
