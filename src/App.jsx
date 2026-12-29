import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import DashboardLayout from './components/DashboardLayout'
import OverviewPage from './pages/OverviewPage'
import ComingSoonPage from './pages/ComingSoonPage'
import PlannerRoutes from './modules/planner/PlannerRoutes'
import HabitsPage from './modules/habits/HabitsPage'
import KanbanPage from './modules/kanban/KanbanPage'
import ReadingPage from './modules/reading/ReadingPage'
import ExpensesPage from './modules/expenses/ExpensesPage'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])
  return null
}

export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route index element={<OverviewPage />} />
          <Route path="habits" element={<HabitsPage />} />
          <Route path="kanban" element={<KanbanPage />} />
          <Route path="reading" element={<ReadingPage />} />
          <Route path="expenses" element={<ExpensesPage />} />
          <Route path="planner/*" element={<PlannerRoutes />} />
          <Route path="modules/:slug" element={<ComingSoonPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
