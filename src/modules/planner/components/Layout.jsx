import { Outlet } from 'react-router-dom'
import StickyNav from './StickyNav'

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-cream text-ink">
      <StickyNav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <Outlet />
      </main>
      <footer className="border-t border-oat/70 bg-paper/60 py-6 text-center text-xs text-ink-muted">
        2027 Planner · Saved locally in your browser (localStorage)
      </footer>
    </div>
  )
}
