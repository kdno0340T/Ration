export function PageHeader({ title, description, actions, eyebrow, meta }) {
  return (
    <header className="mb-6 flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="grid gap-2">
        {eyebrow && (
          <p className="type-label">
            {eyebrow}
          </p>
        )}
        <h1 className="type-page-title">{title}</h1>
        {description && (
          <p className="max-w-2xl text-sm leading-6 text-muted">
            {description}
          </p>
        )}
        {meta && <p className="type-caption">{meta}</p>}
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2 sm:pb-0.5">
          {actions}
        </div>
      )}
    </header>
  );
}
