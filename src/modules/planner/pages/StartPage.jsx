import { Link } from 'react-router-dom'
import PageShell, { PlaceholderCard } from '../components/PageShell'
import { MAIN_NAV_ITEMS, TEMPLATES_LIST } from '../data/navigation'
import { MONTHS_2027, WEEKS_2027, DAYS_2027 } from '../data/calendar2027'

export default function StartPage() {
  return (
    <PageShell
      eyebrow="Section 01 · Table of contents"
      title="Start here"
      subtitle="Your main table of contents for the 2027 Planner. Every card and shortcut below jumps directly to each section, 12 months, 53 weeks, 365 days, and 31 templates."
      badge={`${DAYS_2027.length} days · ${WEEKS_2027.length} weeks`}
      accent="bg-sage/80"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MAIN_NAV_ITEMS.filter((item) => item.to !== '/planner/start').map((item, idx) => (
          <Link
            key={item.to}
            to={item.to}
            className="group rounded-3xl border border-oat/80 bg-paper p-6 transition hover:-translate-y-0.5 hover:border-taupe/70 hover:bg-sand/40"
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">
              {String(idx + 2).padStart(2, '0')}
            </p>
            <h2 className="mt-2 font-serif text-2xl font-normal text-ink group-hover:text-sage-deep">
              {item.label}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{item.description}</p>
          </Link>
        ))}
      </div>

      <PlaceholderCard
        title="12 Months (Jan–Dec)"
        description="Quick shortcuts to every month. Each monthly page includes 5 tabs: Calendar, Goals, To-do, Habits, and Budget."
        tone="bg-paper"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {MONTHS_2027.map((month) => (
            <Link
              key={month.slug}
              to={`/planner/month/${month.slug}/calendar`}
              className="rounded-2xl border border-oat/70 bg-cream px-4 py-3 transition hover:border-taupe/60 hover:bg-blush/40"
            >
              <div className="font-serif text-xl text-ink">{month.name}</div>
              <div className="mt-0.5 text-xs italic text-ink-muted">{month.intention}</div>
            </Link>
          ))}
        </div>
      </PlaceholderCard>

      <div className="grid gap-4 md:grid-cols-2">
        <PlaceholderCard
          title="Weekly & Daily Templates"
          description={`Generated automatically from a single reusable template and 2027 calendar data (${WEEKS_2027.length} weeks, ${DAYS_2027.length} days).`}
          tone="bg-mist/35"
        >
          <div className="flex flex-wrap gap-2">
            <Link
              to="/planner/week/1"
              className="rounded-full bg-paper px-4 py-2 text-xs font-medium text-ink shadow-xs transition hover:bg-sage/60"
            >
              Week 1 (28 Dec – 3 Jan) →
            </Link>
            <Link
              to="/planner/week/29"
              className="rounded-full bg-paper px-4 py-2 text-xs font-medium text-ink shadow-xs transition hover:bg-sage/60"
            >
              Week 29 (Mid-year) →
            </Link>
            <Link
              to="/planner/week/53"
              className="rounded-full bg-paper px-4 py-2 text-xs font-medium text-ink shadow-xs transition hover:bg-sage/60"
            >
              Week 53 (27 Dec – 2 Jan) →
            </Link>
            <Link
              to="/planner/day/2027-01-01"
              className="rounded-full bg-paper px-4 py-2 text-xs font-medium text-ink shadow-xs transition hover:bg-blush/60"
            >
              Day 1 (2027-01-01) →
            </Link>
            <Link
              to="/planner/day/2027-12-31"
              className="rounded-full bg-paper px-4 py-2 text-xs font-medium text-ink shadow-xs transition hover:bg-blush/60"
            >
              Day 365 (2027-12-31) →
            </Link>
          </div>
        </PlaceholderCard>

        <PlaceholderCard
          title="31 Freestanding Templates"
          description="Additional undated templates including Annual budget, Mood tracker, Meal planner, Dot grid notes, and more."
          tone="bg-lavender/35"
        >
          <Link
            to="/planner/templates"
            className="inline-flex rounded-full bg-paper px-4 py-2 text-xs font-medium text-ink shadow-xs transition hover:bg-sand"
          >
            Browse all {TEMPLATES_LIST.length} templates →
          </Link>
        </PlaceholderCard>
      </div>
    </PageShell>
  )
}
