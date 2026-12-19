export function EmptyState({
  title,
  description,
  action,
  className = "",
}) {
  return (
    <section
      className={`grid justify-items-start gap-2 rounded-card border border-dashed border-border bg-surface p-5 sm:p-6 ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 72 48"
        fill="none"
        className="mb-1 h-12 w-[4.5rem] text-ink/70"
      >
        <path
          d="M12 28h48l-4.5 12h-39L12 28Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M18 24c3-4 8-6 13-6h10c5 0 10 2 13 6M22 14h.01M36 11h.01M50 14h.01"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <h2 className="font-serif text-xl text-ink">{title}</h2>
      {description && (
        <p className="max-w-xl text-sm leading-6 text-muted">{description}</p>
      )}
      {action && <div className="pt-2">{action}</div>}
    </section>
  );
}
