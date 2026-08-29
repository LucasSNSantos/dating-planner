import type { Locale } from "@/i18n/translations";

/** Small inline SVG flags (reliable across platforms, unlike flag emoji). */
export function Flag({
  code,
  className = "",
}: {
  code: Locale;
  className?: string;
}) {
  if (code === "pt-BR") {
    return (
      <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
        <rect width="28" height="20" fill="#009c3b" />
        <polygon points="14,2.5 25,10 14,17.5 3,10" fill="#ffdf00" />
        <circle cx="14" cy="10" r="4" fill="#002776" />
        <path
          d="M10.3 9.2a4 4 0 0 1 7.4 1.9"
          fill="none"
          stroke="#fff"
          strokeWidth="0.9"
        />
      </svg>
    );
  }

  if (code === "en") {
    // Union Jack (simplified)
    return (
      <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
        <rect width="28" height="20" fill="#012169" />
        <path d="M0 0 L28 20 M28 0 L0 20" stroke="#fff" strokeWidth="4" />
        <path d="M0 0 L28 20 M28 0 L0 20" stroke="#c8102e" strokeWidth="2" />
        <path d="M14 0 V20 M0 10 H28" stroke="#fff" strokeWidth="6" />
        <path d="M14 0 V20 M0 10 H28" stroke="#c8102e" strokeWidth="3.5" />
      </svg>
    );
  }

  // it — Italy
  return (
    <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
      <rect width="28" height="20" fill="#fff" />
      <rect width="9.33" height="20" fill="#008c45" />
      <rect x="18.66" width="9.34" height="20" fill="#cd212a" />
    </svg>
  );
}
