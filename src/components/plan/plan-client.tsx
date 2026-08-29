"use client";

import { useMemo, useState, useTransition } from "react";
import type {
  AvailabilitySlot,
  DateType,
} from "@/db/schema";
import { submitDate } from "@/actions/submit-date";
import { getTranslations } from "@/i18n/get-translations";
import { formatDateLabel } from "@/lib/dates";
import type { Locale } from "@/i18n/translations";
import { Card } from "@/components/ui/screen";
import { Heart } from "@/components/ui/heart";
import { BookedConfirmation } from "./booked-confirmation";

type SlotGroup = { date: string; slots: AvailabilitySlot[] };

export function PlanClient({
  slug,
  locale,
  dateTypes,
  slotGroups,
}: {
  slug: string;
  locale: Locale;
  dateTypes: DateType[];
  slotGroups: SlotGroup[];
}) {
  const { t } = getTranslations(locale);
  const [isPending, startTransition] = useTransition();

  const [slotId, setSlotId] = useState<number | null>(null);
  const [typeId, setTypeId] = useState<number | null>(null);
  const [errored, setErrored] = useState(false);
  const [done, setDone] = useState<{
    dateType: DateType;
    slot: AvailabilitySlot;
  } | null>(null);

  const canConfirm = slotId !== null && typeId !== null && !isPending;

  const selectedSlot = useMemo(
    () =>
      slotGroups.flatMap((g) => g.slots).find((s) => s.id === slotId) ?? null,
    [slotGroups, slotId]
  );
  const selectedType = useMemo(
    () => dateTypes.find((d) => d.id === typeId) ?? null,
    [dateTypes, typeId]
  );

  const handleConfirm = () => {
    if (!canConfirm || slotId === null || typeId === null) return;
    setErrored(false);
    startTransition(async () => {
      const result = await submitDate(slug, typeId, slotId);
      if (result.ok && selectedSlot && selectedType) {
        setDone({ dateType: selectedType, slot: selectedSlot });
      } else {
        setErrored(true);
      }
    });
  };

  if (done) {
    return (
      <Card>
        <BookedConfirmation
          title={t("successTitle")}
          emoji={done.dateType.emoji}
          dateTypeTitle={done.dateType.title}
          whenLabel={`${formatDateLabel(done.slot.date, locale)} ${t(
            "at"
          )} ${done.slot.startTime}`}
          savedText={t("successSaved")}
          thanksText={t("successThanks")}
          quote={t("quote")}
          quoteAuthor={t("quoteAuthor")}
        />
      </Card>
    );
  }

  return (
    <Card>
      <div className="mb-8 text-center">
        <p className="mb-2 inline-flex items-center gap-2 font-serif text-3xl text-wine sm:text-4xl">
          {t("planTitle")}
          <Heart filled className="h-6 w-6 text-rose-deep" />
        </p>
        <p className="text-muted">{t("planSubtitle")}</p>
      </div>

      {/* WHEN */}
      <section className="mb-8">
        <h2 className="mb-4 font-serif text-2xl text-ink">{t("chooseDate")}</h2>
        <div className="flex flex-col gap-4">
          {slotGroups.map((group) => (
            <div key={group.date}>
              <p className="mb-2 text-sm font-semibold text-rose-deep">
                {formatDateLabel(group.date, locale)}
              </p>
              <div className="flex flex-wrap gap-2">
                {group.slots.map((slot) => {
                  const active = slot.id === slotId;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSlotId(slot.id)}
                      aria-pressed={active}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-petal ${
                        active
                          ? "border-rose-deep bg-rose-deep text-white shadow-[var(--shadow-card)]"
                          : "border-line bg-white text-ink hover:border-rose hover:bg-blush"
                      }`}
                    >
                      {slot.startTime}
                      {slot.endTime ? `–${slot.endTime}` : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WHAT */}
      <section className="mb-8">
        <h2 className="mb-4 font-serif text-2xl text-ink">{t("choosePlan")}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {dateTypes.map((type) => {
            const active = type.id === typeId;
            return (
              <button
                key={type.id}
                type="button"
                onClick={() => setTypeId(type.id)}
                aria-pressed={active}
                className={`rounded-2xl border p-4 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-petal ${
                  active
                    ? "border-rose-deep bg-blush shadow-[var(--shadow-card)]"
                    : "border-line bg-white hover:border-rose hover:bg-blush/50"
                }`}
              >
                <p className="font-serif text-xl text-ink">
                  {type.emoji ? `${type.emoji} ` : ""}
                  {type.title}
                </p>
                {type.description && (
                  <p className="mt-1 text-sm leading-snug text-muted">
                    {type.description}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {errored && (
        <p className="mb-4 text-center text-sm text-rose-deep">
          {t("errorTitle")} {t("errorBody")}
        </p>
      )}

      <button
        type="button"
        onClick={handleConfirm}
        disabled={!canConfirm}
        className="w-full rounded-full bg-rose-deep px-8 py-4 text-lg font-bold text-white shadow-[var(--shadow-card)] transition-all duration-200 hover:bg-wine focus:outline-none focus-visible:ring-4 focus-visible:ring-petal disabled:cursor-not-allowed disabled:bg-petal disabled:text-white/80 disabled:shadow-none"
      >
        {isPending ? t("confirming") : `${t("confirm")} ❤️`}
      </button>
    </Card>
  );
}
