import { LoaderCircle } from "lucide-react";

const variants = {
  primary:
    "border border-primary bg-primary text-surface hover:bg-primary/90 hover:border-primary/90",
  secondary:
    "border border-border bg-surface text-ink hover:border-primary/40 hover:bg-primary/5",
  ghost: "border border-transparent bg-transparent text-ink hover:bg-primary/5",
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
      className={`inline-flex items-center justify-center gap-2 rounded-control font-medium transition duration-200 ease-out hover:shadow-soft active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55 ${variants[variant]} ${sizes[size]} ${className}`}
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
