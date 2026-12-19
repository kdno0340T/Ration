import { LoaderCircle } from "lucide-react";

const variants = {
  primary:
    "border border-primary bg-primary text-surface hover:bg-primary-hover hover:border-primary-hover",
  secondary:
    "border border-border bg-surface text-ink hover:border-primary/40 hover:bg-tinted-panel",
  ghost: "border border-transparent bg-transparent text-ink hover:bg-tinted-panel",
  fed: "border border-fed bg-fed text-surface hover:bg-fed/90",
  attention:
    "border border-attention bg-attention text-surface hover:bg-attention/90",
};

const sizes = {
  sm: "min-h-11 px-3 text-sm",
  md: "min-h-11 px-4 text-sm",
  lg: "min-h-12 px-5 text-base",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  type = "button",
  className = "",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-control font-medium transition duration-200 ease-out hover:shadow-soft active:scale-[0.98] motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-55 ${variants[variant] || variants.primary} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && (
        <LoaderCircle
          aria-hidden="true"
          className="h-4 w-4 animate-spin motion-reduce:animate-none"
        />
      )}
      {children}
    </button>
  );
}
