const variants = {
  fed: { text: "text-ink", tint: "bg-fed-tint", dot: "bg-fed" },
  pending: {
    text: "text-ink",
    tint: "bg-pending-tint",
    dot: "bg-pending",
  },
  attention: {
    text: "text-ink",
    tint: "bg-attention-tint",
    dot: "bg-attention",
  },
  neutral: {
    text: "text-ink",
    tint: "bg-neutral-status-tint",
    dot: "bg-neutral-status",
  },
};

export function Badge({
  children,
  variant = "neutral",
  className = "",
}) {
  const colors = variants[variant] || variants.neutral;

  return (
    <span
      className={`inline-flex min-h-7 items-center gap-1.5 rounded-full border border-transparent px-2.5 py-1 text-xs font-medium ${colors.text} ${colors.tint} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`h-2 w-2 shrink-0 rounded-full ${colors.dot}`}
      />
      {children}
    </span>
  );
}
