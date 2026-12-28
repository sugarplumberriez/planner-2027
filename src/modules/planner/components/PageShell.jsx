export default function PageShell({
  eyebrow,
  title,
  subtitle,
  badge,
  accent = 'bg-sand/60',
  headerRight,
  children,
}) {
  return (
    <section className="space-y-8">
      <header className="flex flex-col gap-4 border-b border-oat/70 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          {eyebrow && (
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted">
              {eyebrow}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-serif text-4xl font-normal tracking-tight text-ink sm:text-5xl">
              {title}
            </h1>
            {badge && (
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium text-ink-soft ${accent}`}
              >
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">{subtitle}</p>
          )}
        </div>
        {headerRight && <div className="shrink-0">{headerRight}</div>}
      </header>

      {children}
    </section>
  )
}

export function SaveBadge({ state = 'saved' }) {
  const isSaving = state === 'saving'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition ${
        isSaving
          ? 'border-butter bg-butter/50 text-ink-soft'
          : 'border-oat/80 bg-paper text-ink-muted'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${isSaving ? 'bg-amber-600/70' : 'bg-sage-deep'}`}
      />
      {isSaving ? 'Saving…' : 'Saved'}
    </span>
  )
}

export function PlaceholderCard({ title, description, note, tone = 'bg-paper', children }) {
  return (
    <div
      className={`rounded-3xl border border-oat/80 p-6 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-8 ${tone}`}
    >
      <div className="space-y-2">
        {title && <h2 className="font-serif text-2xl font-normal text-ink">{title}</h2>}
        {description && <p className="text-sm leading-relaxed text-ink-soft">{description}</p>}
        {note && <p className="pt-1 text-xs italic text-ink-muted">{note}</p>}
      </div>
      {children && <div className="mt-6">{children}</div>}
    </div>
  )
}
