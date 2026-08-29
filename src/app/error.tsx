"use client";

import { useEffect } from "react";
import { Screen, Card } from "@/components/ui/screen";
import { Heart } from "@/components/ui/heart";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app error]", error);
  }, [error]);

  return (
    <Screen>
      <Card>
        <div className="text-center">
          <Heart className="mx-auto mb-4 h-9 w-9 text-rose" />
          <h1 className="mb-2 font-serif text-3xl text-wine">
            Ops, alguma coisa deu errado.
          </h1>
          <p className="text-muted">Tenta novamente em alguns segundos ❤️</p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 rounded-full bg-rose-deep px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-wine"
          >
            Tentar de novo
          </button>
        </div>
      </Card>
    </Screen>
  );
}
