import type { ReactNode } from "react";
import Link from "next/link";
import { Screen, Card } from "./screen";
import { Heart } from "./heart";

/** Friendly full-screen message (used for not-found and errors). */
export function MessageCard({
  title,
  body,
  backHref,
  backLabel,
  children,
}: {
  title: string;
  body?: string;
  backHref?: string;
  backLabel?: string;
  children?: ReactNode;
}) {
  return (
    <Screen>
      <Card>
        <div className="text-center">
          <Heart className="mx-auto mb-4 h-9 w-9 text-rose" />
          <h1 className="mb-3 font-serif text-3xl text-wine">{title}</h1>
          {body && <p className="text-muted">{body}</p>}
          {children}
          {backHref && backLabel && (
            <Link
              href={backHref}
              className="mt-6 inline-block text-sm font-semibold text-rose-deep hover:text-wine"
            >
              {backLabel}
            </Link>
          )}
        </div>
      </Card>
    </Screen>
  );
}
