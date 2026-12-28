import { Link, useParams } from 'react-router-dom'
import PageShell, { PlaceholderCard } from '../components/PageShell'
import { TEMPLATES_LIST, TEMPLATES_BY_SLUG } from '../data/navigation'
import NotFoundPage from './NotFoundPage'

// Batch 1 — Finance
import AnnualBudgetTemplate from './templates/finance/AnnualBudgetTemplate'
import SavingsChallengeTemplate from './templates/finance/SavingsChallengeTemplate'
import SavingsGoalsTemplate from './templates/finance/SavingsGoalsTemplate'
import DebtPayoffTemplate from './templates/finance/DebtPayoffTemplate'
import BillTrackerTemplate from './templates/finance/BillTrackerTemplate'
import SubscriptionsTemplate from './templates/finance/SubscriptionsTemplate'
import ExpenseLogTemplate from './templates/finance/ExpenseLogTemplate'

// Batch 2 — Home & Shopping
import WishListTemplate from './templates/home/WishListTemplate'
import MealPlannerTemplate from './templates/home/MealPlannerTemplate'
import GroceryListTemplate from './templates/home/GroceryListTemplate'
import RecipeCardTemplate from './templates/home/RecipeCardTemplate'
import RecipeIndexTemplate from './templates/home/RecipeIndexTemplate'

// Batch 3 — Travel, Health & Productivity
import TravelPlannerTemplate from './templates/wellness/TravelPlannerTemplate'
import TripItineraryTemplate from './templates/wellness/TripItineraryTemplate'
import PackingListTemplate from './templates/wellness/PackingListTemplate'
import WorkoutPlannerTemplate from './templates/wellness/WorkoutPlannerTemplate'
import WorkoutLogTemplate from './templates/wellness/WorkoutLogTemplate'
import StepsWaterTemplate from './templates/wellness/StepsWaterTemplate'
import MoodTrackerTemplate from './templates/wellness/MoodTrackerTemplate'
import SleepTrackerTemplate from './templates/wellness/SleepTrackerTemplate'
import ReadingLogTemplate from './templates/wellness/ReadingLogTemplate'
import BookReviewTemplate from './templates/wellness/BookReviewTemplate'

// Batch 4 — Entertainment & Personal
import MoviesSeriesTemplate from './templates/personal/MoviesSeriesTemplate'
import GratitudeJournalTemplate from './templates/personal/GratitudeJournalTemplate'
import SelfCarePlanTemplate from './templates/personal/SelfCarePlanTemplate'
import CleaningScheduleTemplate from './templates/personal/CleaningScheduleTemplate'
import ProjectPlannerTemplate from './templates/personal/ProjectPlannerTemplate'
import StudyPlannerTemplate from './templates/personal/StudyPlannerTemplate'
import GiftPlannerTemplate from './templates/personal/GiftPlannerTemplate'
import ContactsTemplate from './templates/personal/ContactsTemplate'
import DotGridNotesTemplate from './templates/personal/DotGridNotesTemplate'

const TEMPLATE_COMPONENTS = {
  'annual-budget': AnnualBudgetTemplate,
  'savings-challenge': SavingsChallengeTemplate,
  'savings-goals': SavingsGoalsTemplate,
  'debt-payoff': DebtPayoffTemplate,
  'bill-tracker': BillTrackerTemplate,
  subscriptions: SubscriptionsTemplate,
  'expense-log': ExpenseLogTemplate,
  'wish-list': WishListTemplate,
  'meal-planner': MealPlannerTemplate,
  'grocery-list': GroceryListTemplate,
  'recipe-card': RecipeCardTemplate,
  'recipe-index': RecipeIndexTemplate,
  'travel-planner': TravelPlannerTemplate,
  'trip-itinerary': TripItineraryTemplate,
  'packing-list': PackingListTemplate,
  'workout-planner': WorkoutPlannerTemplate,
  'workout-log': WorkoutLogTemplate,
  'steps-water': StepsWaterTemplate,
  'mood-tracker': MoodTrackerTemplate,
  'sleep-tracker': SleepTrackerTemplate,
  'reading-log': ReadingLogTemplate,
  'book-review': BookReviewTemplate,
  'movies-series': MoviesSeriesTemplate,
  'gratitude-journal': GratitudeJournalTemplate,
  'self-care-plan': SelfCarePlanTemplate,
  'cleaning-schedule': CleaningScheduleTemplate,
  'project-planner': ProjectPlannerTemplate,
  'study-planner': StudyPlannerTemplate,
  'gift-planner': GiftPlannerTemplate,
  contacts: ContactsTemplate,
  'dot-grid-notes': DotGridNotesTemplate,
}

export default function TemplateDetailPage() {
  const { slug } = useParams()
  const template = TEMPLATES_BY_SLUG.get(slug)

  if (!template) {
    return <NotFoundPage message={`Template "${slug}" was not found.`} />
  }

  const prev = template.number > 1 ? TEMPLATES_LIST[template.number - 2] : null
  const next = template.number < TEMPLATES_LIST.length ? TEMPLATES_LIST[template.number] : null
  const TemplateComponent = TEMPLATE_COMPONENTS[template.slug]

  return (
    <PageShell
      eyebrow={`Template ${String(template.number).padStart(2, '0')} of ${TEMPLATES_LIST.length} · Auto-saved locally`}
      title={template.title}
      subtitle={`${template.summary} Saved under dashboard-planner-template-${template.slug}.`}
      badge={`#${template.slug}`}
      accent="bg-lavender/75"
      headerRight={
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {prev && (
            <Link
              to={`/planner/templates/${prev.slug}`}
              className="rounded-full border border-oat bg-paper px-3.5 py-1.5 text-ink-soft transition hover:bg-sand hover:text-ink"
            >
              ← Prev
            </Link>
          )}
          <Link
            to="/planner/templates"
            className="rounded-full border border-oat bg-sage/45 px-3.5 py-1.5 font-medium text-ink transition hover:bg-sage/80"
          >
            All templates
          </Link>
          {next && (
            <Link
              to={`/planner/templates/${next.slug}`}
              className="rounded-full border border-oat bg-paper px-3.5 py-1.5 text-ink-soft transition hover:bg-sand hover:text-ink"
            >
              Next →
            </Link>
          )}
        </div>
      }
    >
      {TemplateComponent ? (
        <TemplateComponent key={template.slug} slug={template.slug} />
      ) : (
        <PlaceholderCard
          title={`${template.title} — Coming next`}
          description={template.summary}
          note="This template is queued in the upcoming batch."
        />
      )}
    </PageShell>
  )
}
