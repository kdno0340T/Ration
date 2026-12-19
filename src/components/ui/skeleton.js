export function Skeleton({ className = "", label = "Loading content" }) {
  return (
    <div
      role="status"
      aria-label={label}
      className={`rounded-control bg-border/70 ${className}`}
    />
  );
}
