import type { ReactNode } from "react";
import { Heart } from "./heart";

/** Centered page shell with subtle decorative hearts. */
export function Screen({
  children,
  wide = false,
}: {
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden px-5 py-10 sm:py-16">
      {/* discreet decorations */}
      <Heart className="animate-floaty pointer-events-none absolute left-[8%] top-[14%] h-6 w-6 text-petal/70" />
      <Heart className="animate-floaty pointer-events-none absolute right-[10%] top-[22%] h-4 w-4 text-rose/40 [animation-delay:1.5s]" />
      <Heart className="animate-floaty pointer-events-none absolute bottom-[16%] left-[16%] h-4 w-4 text-rose/30 [animation-delay:3s]" />
      <Heart className="animate-floaty pointer-events-none absolute bottom-[12%] right-[14%] h-5 w-5 text-petal/60 [animation-delay:2.2s]" />

      <div
        className={`relative z-10 w-full ${wide ? "max-w-2xl" : "max-w-md"}`}
      >
        {children}
      </div>
    </main>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return (
    <div className="animate-rise rounded-3xl border border-line bg-white/80 p-7 shadow-[var(--shadow-soft)] backdrop-blur-sm sm:p-10">
      {children}
    </div>
  );
}
