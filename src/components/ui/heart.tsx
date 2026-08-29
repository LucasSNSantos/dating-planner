export function Heart({
  className = "",
  filled = false,
}: {
  className?: string;
  filled?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20.5s-7.5-4.7-9.6-9.1C1.1 8.6 2.4 5.5 5.4 5c2-.3 3.7.7 4.6 2.2.4.6 1.6.6 2 0C12.9 5.7 14.6 4.7 16.6 5c3 .5 4.3 3.6 3 6.4-2.1 4.4-9.6 9.1-9.6 9.1z" />
    </svg>
  );
}
