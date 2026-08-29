"use client";

import {
  useCallback,
  useRef,
  useState,
  useTransition,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useRouter } from "next/navigation";
import { acceptInvitation } from "@/actions/accept-invitation";
import { getTranslations } from "@/i18n/get-translations";
import { Heart } from "@/components/ui/heart";

const SCALE_STEP = 0.1;
const SCALE_MAX = 2;
const EDGE = 6; // px kept between the button and the play-area edges

type Pos = { top: number; left: number } | null;

export function InvitationClient({
  slug,
  recipientName,
  locale,
}: {
  slug: string;
  recipientName: string;
  locale: string;
}) {
  const { t } = getTranslations(locale);
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errored, setErrored] = useState(false);

  const [attempts, setAttempts] = useState(0);
  const [noPos, setNoPos] = useState<Pos>(null);

  const playRef = useRef<HTMLDivElement>(null);
  const yesRef = useRef<HTMLButtonElement>(null);
  const noRef = useRef<HTMLButtonElement>(null);

  const yesScale = Math.min(1 + attempts * SCALE_STEP, SCALE_MAX);

  const fleeNo = useCallback(() => {
    const area = playRef.current;
    const noEl = noRef.current;
    if (!area || !noEl) return;

    const areaRect = area.getBoundingClientRect();
    const bw = noEl.offsetWidth;
    const bh = noEl.offsetHeight;

    // Movement is bounded to the small play area, so the button is always visible.
    const maxLeft = Math.max(EDGE, areaRect.width - bw - EDGE);
    const maxTop = Math.max(EDGE, areaRect.height - bh - EDGE);

    // "Yes" rect in play-area coordinates, to avoid landing on top of it.
    const yesRect = yesRef.current?.getBoundingClientRect();
    const pad = 12;

    let left = EDGE;
    let top = EDGE;
    for (let i = 0; i < 24; i++) {
      left = EDGE + Math.random() * (maxLeft - EDGE);
      top = EDGE + Math.random() * (maxTop - EDGE);

      if (!yesRect) break;
      const yLeft = yesRect.left - areaRect.left;
      const yTop = yesRect.top - areaRect.top;
      const overlaps =
        left < yLeft + yesRect.width + pad &&
        left + bw > yLeft - pad &&
        top < yTop + yesRect.height + pad &&
        top + bh > yTop - pad;
      if (!overlaps) break;
    }

    setNoPos({ top, left });
    setAttempts((n) => n + 1);
  }, []);

  const handleNoPointer = useCallback(
    (e: ReactPointerEvent<HTMLButtonElement>) => {
      e.preventDefault(); // run before any click completes
      fleeNo();
    },
    [fleeNo]
  );

  const handleYes = useCallback(() => {
    if (isPending) return;
    setErrored(false);
    startTransition(async () => {
      const result = await acceptInvitation(slug);
      if (result.ok) {
        router.push(`/invite/${slug}/plan`);
      } else {
        setErrored(true);
      }
    });
  }, [isPending, router, slug]);

  return (
    <div className="text-center">
      <p className="mb-3 inline-flex items-center gap-2 font-serif text-3xl font-medium text-wine sm:text-4xl">
        {t("greeting", { name: recipientName })}
        <Heart filled className="h-6 w-6 text-rose-deep" />
      </p>

      <h1 className="mx-auto mb-8 max-w-sm font-serif text-2xl leading-snug text-ink sm:text-3xl">
        {t("invitation")}
      </h1>

      {/* Small bounded play area — the NÃO button can only move inside this box,
          so it never disappears off-screen. */}
      <div
        ref={playRef}
        className="relative mx-auto flex h-44 w-full max-w-xs items-center justify-center"
      >
        <button
          ref={yesRef}
          type="button"
          onClick={handleYes}
          disabled={isPending}
          style={{ transform: `scale(${yesScale})` }}
          className="z-10 rounded-full bg-rose-deep px-8 py-3.5 font-sans text-lg font-bold text-white shadow-[var(--shadow-card)] transition-transform duration-300 ease-out will-change-transform hover:bg-wine focus:outline-none focus-visible:ring-4 focus-visible:ring-petal disabled:opacity-70"
          aria-label={t("yes")}
        >
          {isPending ? "…" : t("yes")} ❤️
        </button>

        <button
          ref={noRef}
          type="button"
          onPointerEnter={handleNoPointer}
          onPointerDown={handleNoPointer}
          onClick={(e) => e.preventDefault()}
          style={
            noPos
              ? {
                  position: "absolute",
                  top: noPos.top,
                  left: noPos.left,
                  transition: "top 150ms ease, left 150ms ease",
                }
              : {
                  position: "absolute",
                  right: EDGE,
                  top: "50%",
                  transform: "translateY(-50%)",
                }
          }
          className="z-20 rounded-full border border-line bg-white px-6 py-3 font-sans text-base font-semibold text-muted shadow-sm hover:text-ink focus:outline-none"
        >
          {t("no")}
        </button>
      </div>

      {errored && (
        <p className="mt-6 text-sm text-rose-deep">
          {t("errorTitle")} {t("errorBody")}
        </p>
      )}
    </div>
  );
}
