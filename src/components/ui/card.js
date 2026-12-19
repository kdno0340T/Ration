export function Card({ children, className = "", ...props }) {
  const hasBackground = className
    .split(/\s+/)
    .some((classNamePart) => classNamePart.startsWith("bg-"));

  return (
    <div
      className={`rounded-card border border-border ${
        hasBackground ? "" : "bg-surface"
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
