"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { createInvitation } from "@/actions/create-invitation";
import { DEFAULT_DATE_TYPES } from "@/lib/defaults";
import { formatDateLabel } from "@/lib/dates";
import { LOCALES, DEFAULT_LOCALE, type Locale } from "@/i18n/translations";
import { Heart } from "@/components/ui/heart";
import { Flag } from "@/components/ui/flags";

type Slot = { date: string; startTime: string };

const LOCALE_LABELS: Record<Locale, string> = {
  "pt-BR": "Português",
  en: "English",
  it: "Italiano",
};

const PRESET_TIMES = ["18:00", "19:00", "20:00", "21:00"];

export function CreateForm() {
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE);
  const [selected, setSelected] = useState<Set<number>>(new Set([0, 3]));
  const [draftDate, setDraftDate] = useState("");
  const [draftTime, setDraftTime] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]);

  const [error, setError] = useState<string | null>(null);
  const [createdSlug, setCreatedSlug] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const inviteUrl = useMemo(() => {
    if (!createdSlug) return "";
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return `${origin}/invite/${createdSlug}`;
  }, [createdSlug]);

  // Slots grouped by date for a tidy display.
  const grouped = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const s of slots) {
      const arr = map.get(s.date) ?? [];
      arr.push(s.startTime);
      map.set(s.date, arr);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, times]) => ({
        date,
        times: [...times].sort((a, b) => a.localeCompare(b)),
      }));
  }, [slots]);

  const canSubmit =
    name.trim().length > 0 &&
    selected.size > 0 &&
    slots.length > 0 &&
    !isPending;

  const toggleType = (i: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const scrollCarousel = (dir: 1 | -1) => {
    trackRef.current?.scrollBy({ left: dir * 240, behavior: "smooth" });
  };

  const addSlot = (date: string, time: string) => {
    if (!date || !time) return;
    setSlots((prev) => {
      if (prev.some((s) => s.date === date && s.startTime === time)) return prev;
      return [...prev, { date, startTime: time }];
    });
  };

  const removeSlot = (date: string, time: string) => {
    setSlots((prev) =>
      prev.filter((s) => !(s.date === date && s.startTime === time))
    );
  };

  const handleSubmit = () => {
    if (!canSubmit) return;
    setError(null);
    startTransition(async () => {
      const result = await createInvitation({
        recipientName: name,
        locale,
        dateTypeIndexes: Array.from(selected),
        slots,
      });
      if (result.ok) {
        setCreatedSlug(result.slug);
      } else if (result.error === "limit_reached") {
        setError(
          "Limite de convites atingido. Aumente app_config.max_invitations no banco para criar mais."
        );
      } else {
        setError(
          "Não foi possível criar o convite. Confira os campos e tente novamente."
        );
      }
    });
  };

  const reset = () => {
    setName("");
    setLocale(DEFAULT_LOCALE);
    setSelected(new Set([0, 3]));
    setDraftDate("");
    setDraftTime("");
    setSlots([]);
    setError(null);
    setCreatedSlug(null);
    setCopied(false);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  // ---- Success view --------------------------------------------------------
  if (createdSlug) {
    return (
      <div className="animate-pop text-center">
        <Heart filled className="mx-auto mb-4 h-10 w-10 text-rose-deep" />
        <h1 className="mb-2 font-serif text-3xl text-wine">Convite pronto ❤️</h1>
        <p className="mb-6 text-muted">Envie este link para {name.trim()}.</p>

        <div className="mb-4 flex items-center gap-2 rounded-2xl border border-line bg-blush/50 p-3">
          <input
            readOnly
            value={inviteUrl}
            onFocus={(e) => e.currentTarget.select()}
            className="min-w-0 flex-1 bg-transparent px-2 text-sm text-ink outline-none"
          />
          <button
            type="button"
            onClick={copy}
            className="shrink-0 rounded-full bg-rose-deep px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-wine"
          >
            {copied ? "Copiado!" : "Copiar"}
          </button>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <a
            href={`/invite/${createdSlug}`}
            className="rounded-full border border-rose px-5 py-2.5 text-sm font-semibold text-rose-deep transition-colors hover:bg-blush"
          >
            Abrir o convite
          </a>
          <button
            type="button"
            onClick={reset}
            className="rounded-full px-5 py-2.5 text-sm font-semibold text-muted hover:text-ink"
          >
            Criar outro
          </button>
        </div>
      </div>
    );
  }

  // ---- Form view -----------------------------------------------------------
  return (
    <div>
      <div className="mb-8 text-center">
        <p className="mb-1 inline-flex items-center gap-2 font-serif text-4xl text-wine">
          Date Rate
          <Heart filled className="h-7 w-7 text-rose-deep" />
        </p>
        <p className="text-muted">Monte um convite e gere o link.</p>
      </div>

      {/* Name */}
      <label className="mb-6 block">
        <span className="mb-2 block font-serif text-xl text-ink">
          Para quem é o convite?
        </span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nome da pessoa"
          maxLength={40}
          className="w-full rounded-2xl border border-line bg-white px-4 py-3 text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-rose"
        />
      </label>

      {/* Locale — flag picker */}
      <div className="mb-8">
        <span className="mb-2 block font-serif text-xl text-ink">
          Idioma da pessoa
        </span>
        <div className="flex gap-3">
          {LOCALES.map((l) => {
            const active = locale === l;
            return (
              <button
                key={l}
                type="button"
                onClick={() => setLocale(l)}
                aria-label={LOCALE_LABELS[l]}
                aria-pressed={active}
                title={LOCALE_LABELS[l]}
                className={`overflow-hidden rounded-lg border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-petal ${
                  active
                    ? "border-rose-deep ring-2 ring-rose-deep/40 scale-105"
                    : "border-line opacity-60 hover:opacity-100"
                }`}
              >
                <Flag code={l} className="h-7 w-10 block" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Date types — carousel */}
      <div className="mb-8">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="font-serif text-xl text-ink">
            O que vocês podem fazer?
          </h2>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => scrollCarousel(-1)}
              aria-label="Anterior"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:border-rose hover:text-rose-deep"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(1)}
              aria-label="Próximo"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-white text-ink transition-colors hover:border-rose hover:text-rose-deep"
            >
              ›
            </button>
          </div>
        </div>
        <p className="mb-3 text-sm text-muted">
          Deslize e toque para escolher as opções.
        </p>

        <div
          ref={trackRef}
          className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]"
        >
          {DEFAULT_DATE_TYPES.map((type, i) => {
            const active = selected.has(i);
            const text = type.i18n[locale];
            return (
              <button
                key={i}
                type="button"
                onClick={() => toggleType(i)}
                aria-pressed={active}
                className={`relative w-56 shrink-0 snap-start rounded-2xl border p-4 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-petal ${
                  active
                    ? "border-rose-deep bg-blush shadow-[var(--shadow-card)]"
                    : "border-line bg-white hover:border-rose hover:bg-blush/50"
                }`}
              >
                {active && (
                  <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-rose-deep text-xs font-bold text-white">
                    ✓
                  </span>
                )}
                <p className="text-3xl">{type.emoji}</p>
                <p className="mt-2 font-serif text-lg text-ink">{text.title}</p>
                <p className="mt-1 text-sm leading-snug text-muted">
                  {text.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Chosen options — small list */}
        {selected.size > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-sm font-semibold text-rose-deep">
              Escolhidos
            </p>
            <ul className="flex flex-wrap gap-2">
              {Array.from(selected)
                .sort((a, b) => a - b)
                .map((i) => (
                  <li
                    key={i}
                    className="inline-flex items-center gap-2 rounded-full border border-rose bg-blush px-3 py-1.5 text-sm text-ink"
                  >
                    <span>
                      {DEFAULT_DATE_TYPES[i].emoji}{" "}
                      {DEFAULT_DATE_TYPES[i].i18n[locale].title}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleType(i)}
                      aria-label={`Remover ${DEFAULT_DATE_TYPES[i].i18n[locale].title}`}
                      className="text-rose-deep hover:text-wine"
                    >
                      ✕
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        )}
      </div>

      {/* Availability */}
      <div className="mb-8">
        <h2 className="mb-1 font-serif text-xl text-ink">
          Quando vocês podem se encontrar?
        </h2>
        <p className="mb-3 text-sm text-muted">
          Escolha uma data e adicione um ou mais horários.
        </p>

        <input
          type="date"
          value={draftDate}
          min={today}
          onChange={(e) => setDraftDate(e.target.value)}
          className="mb-3 w-full rounded-2xl border border-line bg-white px-4 py-3 text-ink outline-none focus:border-rose"
        />

        {/* Quick-add preset times */}
        <div className="mb-3 flex flex-wrap gap-2">
          {PRESET_TIMES.map((tm) => {
            const added =
              !!draftDate &&
              slots.some((s) => s.date === draftDate && s.startTime === tm);
            return (
              <button
                key={tm}
                type="button"
                disabled={!draftDate}
                onClick={() =>
                  added ? removeSlot(draftDate, tm) : addSlot(draftDate, tm)
                }
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
                  added
                    ? "border-rose-deep bg-rose-deep text-white"
                    : "border-line bg-white text-ink hover:border-rose hover:bg-blush"
                }`}
              >
                {tm}
              </button>
            );
          })}
        </div>

        {/* Custom time */}
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="time"
            value={draftTime}
            onChange={(e) => setDraftTime(e.target.value)}
            className="flex-1 rounded-2xl border border-line bg-white px-4 py-3 text-ink outline-none focus:border-rose"
          />
          <button
            type="button"
            onClick={() => {
              addSlot(draftDate, draftTime);
              setDraftTime("");
            }}
            disabled={!draftDate || !draftTime}
            className="rounded-2xl bg-rose px-5 py-3 font-semibold text-white transition-colors hover:bg-rose-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            Adicionar horário
          </button>
        </div>
        {!draftDate && (
          <p className="mt-2 text-xs text-muted">
            Selecione uma data para liberar os horários.
          </p>
        )}

        {/* Added slots, grouped by date */}
        {grouped.length > 0 && (
          <div className="mt-4 flex flex-col gap-3">
            {grouped.map((g) => (
              <div key={g.date}>
                <p className="mb-2 text-sm font-semibold text-rose-deep">
                  {formatDateLabel(g.date, locale)}
                </p>
                <ul className="flex flex-wrap gap-2">
                  {g.times.map((tm) => (
                    <li
                      key={tm}
                      className="inline-flex items-center gap-2 rounded-full border border-rose bg-blush px-3 py-1.5 text-sm text-ink"
                    >
                      <span>{tm}</span>
                      <button
                        type="button"
                        onClick={() => removeSlot(g.date, tm)}
                        aria-label="Remover horário"
                        className="text-rose-deep hover:text-wine"
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      {error && (
        <p className="mb-4 text-center text-sm text-rose-deep">{error}</p>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="w-full rounded-full bg-rose-deep px-8 py-4 text-lg font-bold text-white shadow-[var(--shadow-card)] transition-all duration-200 hover:bg-wine focus:outline-none focus-visible:ring-4 focus-visible:ring-petal disabled:cursor-not-allowed disabled:bg-petal disabled:text-white/80 disabled:shadow-none"
      >
        {isPending ? "Gerando..." : "Gerar link do convite ❤️"}
      </button>
    </div>
  );
}
