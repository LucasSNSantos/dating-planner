import { getTranslations } from "@/i18n/get-translations";
import { MessageCard } from "@/components/ui/message-card";

export default function NotFound() {
  const { t } = getTranslations(null);
  return (
    <MessageCard
      title={t("notFoundTitle")}
      body={t("notFoundBody")}
      backHref="/"
      backLabel={t("backHome")}
    />
  );
}
