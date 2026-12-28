import { Link } from 'react-router-dom'
import { COMING_SOON_MODULES } from '../config/modules'
import { DAYS_2027, MONTHS_2027, WEEKS_2027 } from '../modules/planner/data/calendar2027'

export default function OverviewPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 sm:py-12">
      <section className="space-y-8">
        <header className="flex flex-col gap-4 border-b border-oat/70 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted">
              Dashboard · Overview
            </p>
            <h1 className="font-serif text-4xl font-normal tracking-tight text-ink sm:text-5xl">
              Welcome back
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">
              Pusat ringkasan seluruh modul workspace kamu. Untuk sekarang, modul{' '}
              <span className="font-medium text-ink">Planner 2027</span> sudah aktif dan kartu
              ringkasan di bawah ini masih berupa placeholder.
            </p>
          </div>
          <Link
            to="/planner/start"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-sage px-5 py-2.5 text-xs font-medium text-ink shadow-[0_1px_2px_rgba(62,55,49,0.06)] transition hover:bg-sage/80"
          >
            Buka Planner 2027 →
          </Link>
        </header>

        {/* Summary placeholders from Planner 2027 */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl border border-oat/80 bg-paper p-6 shadow-[0_2px_16px_rgba(62,55,49,0.03)]">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                Habit minggu ini
              </p>
              <span className="rounded-full bg-sage/80 px-2.5 py-0.5 text-[10px] font-medium text-ink-soft">
                Placeholder
              </span>
            </div>
            <p className="mt-3 font-serif text-4xl text-ink">— / 7</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-sand">
              <div className="h-full w-1/3 rounded-full bg-sage-deep/45" />
            </div>
            <p className="mt-3 text-xs text-ink-soft">
              Nanti menampilkan progres habit mingguan dari Planner 2027.
            </p>
            <Link
              to="/planner/habit"
              className="mt-4 inline-block text-xs font-medium text-sage-deep transition hover:underline"
            >
              Lihat Annual habit →
            </Link>
          </div>

          <div className="rounded-3xl border border-oat/80 bg-paper p-6 shadow-[0_2px_16px_rgba(62,55,49,0.03)]">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                Goals bulan ini
              </p>
              <span className="rounded-full bg-butter/80 px-2.5 py-0.5 text-[10px] font-medium text-ink-soft">
                Placeholder
              </span>
            </div>
            <p className="mt-3 font-serif text-4xl text-ink">0 / 3</p>
            <p className="mt-3 text-xs leading-relaxed text-ink-soft">
              Ringkasan target bulan berjalan (Action steps, deadline, dan status selesai).
            </p>
            <Link
              to="/planner/month/jan/goals"
              className="mt-4 inline-block text-xs font-medium text-sage-deep transition hover:underline"
            >
              Buka JAN Goals →
            </Link>
          </div>

          <div className="rounded-3xl border border-oat/80 bg-paper p-6 shadow-[0_2px_16px_rgba(62,55,49,0.03)]">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">
                Planner 2027
              </p>
              <span className="rounded-full bg-blush/80 px-2.5 py-0.5 text-[10px] font-medium text-ink-soft">
                Active
              </span>
            </div>
            <p className="mt-3 font-serif text-4xl text-ink">{DAYS_2027.length} days</p>
            <p className="mt-3 text-xs leading-relaxed text-ink-soft">
              {MONTHS_2027.length} bulan · {WEEKS_2027.length} minggu · 31 template siap digunakan
              di prefix <code className="rounded bg-sand px-1 text-[10px]">#/planner/</code>.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <Link
                to="/planner/day/2027-01-01"
                className="rounded-full bg-cream px-3 py-1 text-ink-soft transition hover:bg-blush/50 hover:text-ink"
              >
                Day 1 →
              </Link>
              <Link
                to="/planner/week/1"
                className="rounded-full bg-cream px-3 py-1 text-ink-soft transition hover:bg-mist/70 hover:text-ink"
              >
                Week 1 →
              </Link>
              <Link
                to="/planner/year"
                className="rounded-full bg-cream px-3 py-1 text-ink-soft transition hover:bg-sand hover:text-ink"
              >
                Year →
              </Link>
            </div>
          </div>
        </div>

        {/* Upcoming modules directory */}
        <div className="space-y-4">
          <h2 className="font-serif text-2xl font-normal text-ink">Modules roadmap</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {COMING_SOON_MODULES.map((mod) => (
              <Link
                key={mod.id}
                to={mod.path}
                className="group rounded-3xl border border-dashed border-oat bg-paper/75 p-5 transition hover:border-taupe/70 hover:bg-paper"
              >
                <span
                  className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-medium text-ink-soft ${mod.tone}`}
                >
                  Coming soon
                </span>
                <h3 className="mt-3 font-serif text-xl text-ink group-hover:text-sage-deep">
                  {mod.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">{mod.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
