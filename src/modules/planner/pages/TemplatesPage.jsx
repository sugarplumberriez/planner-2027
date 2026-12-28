import { Link } from 'react-router-dom'
import PageShell from '../components/PageShell'
import { TEMPLATES_LIST } from '../data/navigation'

const CATEGORY_GROUPS = [
  { label: 'Finance', range: [1, 7], tone: 'bg-sage/50' },
  { label: 'Home & Shopping', range: [8, 12], tone: 'bg-butter/55' },
  { label: 'Travel, Health & Productivity', range: [13, 22], tone: 'bg-mist/55' },
  { label: 'Entertainment & Personal', range: [23, 31], tone: 'bg-lavender/55' },
]

export default function TemplatesPage() {
  return (
    <PageShell
      eyebrow="Section 17 · Freestanding pages"
      title="Templates"
      subtitle="31 undated, reusable planner templates saved locally under dashboard-planner-template-{slug}. Click any card to open and start filling it in."
      badge={`${TEMPLATES_LIST.length} templates`}
      accent="bg-lavender/80"
    >
      <div className="space-y-8">
        {CATEGORY_GROUPS.map((group) => {
          const items = TEMPLATES_LIST.filter(
            (t) => t.number >= group.range[0] && t.number <= group.range[1],
          )
          return (
            <section key={group.label} className="space-y-3.5">
              <div className="flex items-center gap-2.5">
                <span className={`h-2.5 w-2.5 rounded-full ${group.tone}`} aria-hidden="true" />
                <h2 className="font-serif text-2xl font-normal text-ink">{group.label}</h2>
                <span className="text-xs text-ink-muted">({items.length})</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((tpl) => (
                  <Link
                    key={tpl.slug}
                    to={`/planner/templates/${tpl.slug}`}
                    className="group rounded-3xl border border-oat/80 bg-paper p-5 shadow-[0_2px_16px_rgba(62,55,49,0.03)] transition hover:-translate-y-0.5 hover:border-taupe/70 hover:bg-sand/40"
                  >
                    <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                      Template {String(tpl.number).padStart(2, '0')}
                    </p>
                    <h3 className="mt-1.5 font-serif text-2xl font-normal text-ink group-hover:text-sage-deep">
                      {tpl.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-soft">{tpl.summary}</p>
                  </Link>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </PageShell>
  )
}
