import { Link } from 'react-router-dom'
import PageShell, { PlaceholderCard } from '../components/PageShell'

export default function NotFoundPage({ message = 'The page you are looking for could not be found.' }) {
  return (
    <PageShell
      eyebrow="404"
      title="Page not found"
      subtitle={message}
      accent="bg-blush/80"
    >
      <PlaceholderCard>
        <Link
          to="/planner/start"
          className="inline-flex rounded-full bg-sage px-5 py-2 text-xs font-medium text-ink transition hover:bg-sage/80"
        >
          ← Back to Start here
        </Link>
      </PlaceholderCard>
    </PageShell>
  )
}
