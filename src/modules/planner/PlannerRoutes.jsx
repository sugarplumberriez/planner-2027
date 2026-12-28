import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import StartPage from './pages/StartPage'
import YearPage from './pages/YearPage'
import DatesPage from './pages/DatesPage'
import GoalsPage from './pages/GoalsPage'
import VisionPage from './pages/VisionPage'
import BucketListPage from './pages/BucketListPage'
import HabitPage from './pages/HabitPage'
import HighlightsPage from './pages/HighlightsPage'
import MemoriesPage from './pages/MemoriesPage'
import MonthLayout from './pages/MonthLayout'
import MonthCalendarTab from './pages/month/MonthCalendarTab'
import MonthGoalsTab from './pages/month/MonthGoalsTab'
import MonthTodoTab from './pages/month/MonthTodoTab'
import MonthHabitsTab from './pages/month/MonthHabitsTab'
import MonthBudgetTab from './pages/month/MonthBudgetTab'
import WeekPage from './pages/WeekPage'
import DayPage from './pages/DayPage'
import TemplatesPage from './pages/TemplatesPage'
import TemplateDetailPage from './pages/TemplateDetailPage'
import NotFoundPage from './pages/NotFoundPage'

export default function PlannerRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="start" replace />} />
        <Route path="start" element={<StartPage />} />
        <Route path="year" element={<YearPage />} />
        <Route path="dates" element={<DatesPage />} />
        <Route path="goals" element={<GoalsPage />} />
        <Route path="vision" element={<VisionPage />} />
        <Route path="bucket-list" element={<BucketListPage />} />
        <Route path="habit" element={<HabitPage />} />
        <Route path="highlights" element={<HighlightsPage />} />
        <Route path="memories" element={<MemoriesPage />} />

        {/* 12 months × 5 sub-tabs */}
        <Route path="month/:month" element={<MonthLayout />}>
          <Route index element={<Navigate to="calendar" replace />} />
          <Route path="calendar" element={<MonthCalendarTab />} />
          <Route path="goals" element={<MonthGoalsTab />} />
          <Route path="todo" element={<MonthTodoTab />} />
          <Route path="habits" element={<MonthHabitsTab />} />
          <Route path="budget" element={<MonthBudgetTab />} />
        </Route>

        {/* 53 weekly pages & 365 daily pages (generated from 1 template each) */}
        <Route path="week/:week" element={<WeekPage />} />
        <Route path="day/:date" element={<DayPage />} />

        {/* 31 freestanding templates */}
        <Route path="templates" element={<TemplatesPage />} />
        <Route path="templates/:slug" element={<TemplateDetailPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
