import { Link, useParams } from 'react-router-dom'
import { DASHBOARD_MODULES } from '../config/modules'

export default function ComingSoonPage() {
  const { slug } = useParams()
  const mod = DASHBOARD_MODULES.find((m) => m.id === slug && m.status === 'coming-soon')

  if (!mod) {
    return (
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-8">
        <div className="rounded-3xl border border-oat/80 bg-paper p-8 text-center">
          <h1 className="font-serif text-4xl text-ink">Module not found</h1>
          <p className="mt-2 text-sm text-ink-soft">
            Modul &ldquo;{slug}&rdquo; belum terdaftar di dashboard.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex rounded-full bg-sage px-5 py-2 text-xs font-medium text-ink transition hover:bg-sage/80"
          >
            ← Kembali ke Overview
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-8 sm:py-12">
      <div className="rounded-3xl border border-oat/80 bg-paper p-8 shadow-[0_2px_16px_rgba(62,55,49,0.03)] sm:p-10">
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-medium text-ink-soft ${mod.tone}`}
        >
          Coming soon
        </span>
        <h1 className="mt-4 font-serif text-4xl font-normal text-ink sm:text-5xl">{mod.name}</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">{mod.description}</p>
        <p className="mt-2 text-xs italic text-ink-muted">
          Struktur dashboard sudah siap — modul ini akan ditambahkan pada folder{' '}
          <code className="rounded bg-sand px-1.5 py-0.5 text-[11px] not-italic text-ink">
            src/modules/{mod.id}/
          </code>{' '}
          saat mulai dikembangkan.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/"
            className="rounded-full border border-oat bg-cream px-4 py-2 text-xs font-medium text-ink-soft transition hover:bg-sand hover:text-ink"
          >
            ← Kembali ke Overview
          </Link>
          <Link
            to="/planner/start"
            className="rounded-full bg-sage px-4 py-2 text-xs font-medium text-ink transition hover:bg-sage/80"
          >
            Buka Planner 2027 →
          </Link>
        </div>
      </div>
    </main>
  )
}
