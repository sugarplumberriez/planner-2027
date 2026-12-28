import { Link } from 'react-router-dom'
import { usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { readStorage } from '../../../utils/storage'
import { StarRating, TextInput, TplCard } from '../shared'

export default function RecipeIndexTemplate({ slug }) {
  const [meta, setMeta] = usePlannerStorage(`template-${slug}`, {})
  const rawRecipes = readStorage('template-recipe-card', [])
  const recipes = Array.isArray(rawRecipes) ? rawRecipes : []

  const updateMeta = (recipeId, field, value) => {
    setMeta((prev) => ({
      ...(prev ?? {}),
      [recipeId]: {
        ...(prev?.[recipeId] ?? {}),
        [field]: value,
      },
    }))
  }

  return (
    <TplCard
      title="Recipe index"
      subtitle="Automatically pulled from your saved Recipe cards (name & rating), with editable Type, Time, and Where to find columns."
      action={
        <Link
          to="/planner/templates/recipe-card"
          className="rounded-full bg-sage/80 px-3.5 py-1.5 text-[11px] font-medium text-ink transition hover:bg-sage"
        >
          Manage recipe cards →
        </Link>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead>
            <tr className="border-b border-oat/70 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
              <th className="pb-2 pr-2">Recipe name</th>
              <th className="w-32 pb-2 px-1">Rating</th>
              <th className="w-36 pb-2 px-1">Type</th>
              <th className="w-28 pb-2 px-1">Time</th>
              <th className="w-48 pb-2 pl-1">Where to find</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-oat/45">
            {recipes.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center italic text-ink-muted">
                  No recipes yet — add one in{' '}
                  <Link to="/planner/templates/recipe-card" className="underline hover:text-ink">
                    Recipe card
                  </Link>{' '}
                  and it will appear here automatically.
                </td>
              </tr>
            ) : (
              recipes.map((recipe) => {
                const entry = meta?.[recipe.id] ?? {}
                return (
                  <tr key={recipe.id}>
                    <td className="py-2.5 pr-2 font-medium text-ink">
                      {recipe.name || <span className="italic text-ink-muted">Untitled recipe</span>}
                    </td>
                    <td className="py-2.5 px-1">
                      <StarRating value={recipe.rating ?? 0} readOnly ariaLabel="Recipe rating" />
                    </td>
                    <td className="py-2 px-1">
                      <TextInput
                        value={entry.type ?? ''}
                        onChange={(e) => updateMeta(recipe.id, 'type', e.target.value)}
                        ariaLabel={`${recipe.name || 'Recipe'} type`}
                        placeholder="Pasta, Dessert…"
                        className="w-full"
                      />
                    </td>
                    <td className="py-2 px-1">
                      <TextInput
                        value={entry.time ?? ''}
                        onChange={(e) => updateMeta(recipe.id, 'time', e.target.value)}
                        ariaLabel={`${recipe.name || 'Recipe'} time`}
                        placeholder="25 min"
                        className="w-full"
                      />
                    </td>
                    <td className="py-2 pl-1">
                      <TextInput
                        value={entry.source ?? ''}
                        onChange={(e) => updateMeta(recipe.id, 'source', e.target.value)}
                        ariaLabel={`${recipe.name || 'Recipe'} where to find`}
                        placeholder="Cookbook p.42 / URL"
                        className="w-full"
                      />
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </TplCard>
  )
}
