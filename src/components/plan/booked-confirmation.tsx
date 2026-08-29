import { Heart } from "@/components/ui/heart";

/** Presentational "it's booked" summary — reused by the server (reopened
 * completed invite) and the client (right after submitting). */
export function BookedConfirmation({
  title,
  emoji,
  dateTypeTitle,
  whenLabel,
  savedText,
  thanksText,
  quote,
  quoteAuthor,
}: {
  title: string;
  emoji: string | null;
  dateTypeTitle: string;
  whenLabel: string;
  savedText?: string;
  thanksText?: string;
  quote?: string;
  quoteAuthor?: string;
}) {
  return (
    <div className="animate-pop text-center">
      <Heart filled className="mx-auto mb-4 h-10 w-10 text-rose-deep" />
      <h1 className="mb-6 font-serif text-3xl text-wine sm:text-4xl">
        {title} ❤️
      </h1>

      <div className="mx-auto mb-6 max-w-xs rounded-2xl border border-line bg-blush/60 p-5">
        <p className="font-serif text-2xl text-ink">
          {emoji ? `${emoji} ` : ""}
          {dateTypeTitle}
        </p>
        <p className="mt-1 text-muted">{whenLabel}</p>
      </div>

      {savedText && <p className="text-ink">{savedText}</p>}
      {thanksText && <p className="mt-1 text-muted">{thanksText}</p>}

      {quote && (
        <figure className="mx-auto mt-8 max-w-sm border-t border-line pt-6">
          <blockquote className="font-serif text-lg italic leading-relaxed text-wine">
            “{quote}”
          </blockquote>
          {quoteAuthor && (
            <figcaption className="mt-2 text-sm text-muted">
              — {quoteAuthor}
            </figcaption>
          )}
        </figure>
      )}
    </div>
  );
}
