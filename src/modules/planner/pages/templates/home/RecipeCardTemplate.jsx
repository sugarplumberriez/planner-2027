import { useState } from 'react'
import { createId, usePlannerStorage } from '../../../hooks/usePlannerStorage'
import { DeleteBtn, PillButton, StarRating, TextInput, TplCard } from '../shared'

function createRecipe() {
  return {
    id: createId(),
    name: '',
    ingredients: [],
    steps: Array(12).fill(''),
    rating: 0,
  }
}

function RecipeCardItem({ recipe, index, onUpdate, onRemove }) {
  const [ingDraft, setIngDraft] = useState('')

  const handleAddIng = (e) => {
    e.preventDefault()
    const trimmed = ingDraft.trim()
    if (!trimmed) return
    onUpdate({ ingredients: [...(recipe.ingredients ?? []), { id: createId(), text: trimmed }] }, true)
    setIngDraft('')
  }

  const updateIng = (id, text) => {
    onUpdate({ ingredients: (recipe.ingredients ?? []).map((i) => (i.id === id ? { ...i, text } : i)) })
  }

  const removeIng = (id) => {
    onUpdate({ ingredients: (recipe.ingredients ?? []).filter((i) => i.id !== id) }, true)
  }

  const updateStep = (stepIdx, text) => {
    const next = Array.from({ length: 12 }, (_, i) => recipe.steps?.[i] ?? '')
    next[stepIdx] = text
    onUpdate({ steps: next })
  }

  return (
    <TplCard
      title={`Recipe ${index + 1}${recipe.name ? ` · ${recipe.name}` : ''}`}
      tone={index % 2 === 0 ? 'bg-paper' : 'bg-butter/20'}
      action={
        <div className="flex items-center gap-3">
          <StarRating
            value={recipe.rating ?? 0}
            onChange={(rating) => onUpdate({ rating }, true)}
            ariaLabel={`Rating for ${recipe.name || `recipe ${index + 1}`}`}
          />
          <DeleteBtn onClick={onRemove} ariaLabel={`Delete recipe ${recipe.name || index + 1}`} />
        </div>
      }
    >
      <label className="mb-5 block space-y-1">
        <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-muted">Recipe name</span>
        <TextInput
          value={recipe.name}
          onChange={(e) => onUpdate({ name: e.target.value })}
          ariaLabel="Recipe name"
          placeholder="e.g. Honey Butter Garlic Pasta"
          className="w-full font-serif text-xl"
        />
      </label>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.5fr]">
        {/* Ingredients */}
        <div className="space-y-3">
          <h3 className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">
            Ingredients ({recipe.ingredients?.length ?? 0})
          </h3>
          <div className="space-y-1.5">
            {(recipe.ingredients ?? []).length === 0 ? (
              <p className="rounded-2xl border border-dashed border-oat bg-cream/60 py-4 text-center text-xs italic text-ink-muted">
                No ingredients yet
              </p>
            ) : (
              (recipe.ingredients ?? []).map((ing) => (
                <div key={ing.id} className="flex items-center gap-2 rounded-xl border border-oat/70 bg-cream/65 px-2.5 py-1.5">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-taupe" />
                  <input
                    type="text"
                    value={ing.text}
                    onChange={(e) => updateIng(ing.id, e.target.value)}
                    aria-label="Ingredient"
                    className="min-w-0 flex-1 bg-transparent text-xs text-ink outline-none"
                  />
                  <DeleteBtn onClick={() => removeIng(ing.id)} ariaLabel="Remove ingredient" />
                </div>
              ))
            )}
          </div>
          <form onSubmit={handleAddIng} className="flex gap-2">
            <input
              type="text"
              value={ingDraft}
              onChange={(e) => setIngDraft(e.target.value)}
              placeholder="Add ingredient…"
              aria-label="New ingredient"
              className="min-w-0 flex-1 rounded-xl border border-oat/80 bg-cream/70 px-3 py-1.5 text-xs text-ink outline-none focus:border-taupe focus:bg-paper"
            />
            <PillButton type="submit">+ Add</PillButton>
          </form>
        </div>

        {/* 12 numbered steps */}
        <div className="space-y-2.5">
          <h3 className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted">
            Method (12 steps)
          </h3>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {Array.from({ length: 12 }, (_, stepIdx) => (
              <div key={stepIdx} className="flex items-center gap-2">
                <span className="w-5 shrink-0 text-right text-[11px] font-medium tabular-nums text-ink-muted">
                  {stepIdx + 1}.
                </span>
                <input
                  type="text"
                  value={recipe.steps?.[stepIdx] ?? ''}
                  onChange={(e) => updateStep(stepIdx, e.target.value)}
                  aria-label={`Step ${stepIdx + 1}`}
                  placeholder={`Step ${stepIdx + 1}…`}
                  className="min-w-0 flex-1 rounded-xl border border-oat/70 bg-cream/60 px-2.5 py-1.5 text-xs text-ink outline-none transition placeholder:text-ink-muted/50 focus:border-taupe focus:bg-paper"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </TplCard>
  )
}

export default function RecipeCardTemplate({ slug }) {
  const [recipes, setRecipes] = usePlannerStorage(`template-${slug}`, () => [createRecipe()])
  const list = Array.isArray(recipes) ? recipes : []

  const addRecipe = () => {
    setRecipes((prev) => [...(Array.isArray(prev) ? prev : []), createRecipe()], { immediate: true })
  }

  const updateRecipe = (id, patch, immediate = false) => {
    setRecipes(
      (prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      { immediate },
    )
  }

  const removeRecipe = (id) => {
    setRecipes((prev) => prev.filter((r) => r.id !== id), { immediate: true })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-ink-soft">
          Every recipe saved here automatically appears in the <strong>Recipe index</strong> template.
        </p>
        <PillButton onClick={addRecipe}>+ New recipe card</PillButton>
      </div>

      {list.length === 0 ? (
        <TplCard>
          <p className="py-6 text-center text-xs italic text-ink-muted">No recipe cards yet.</p>
        </TplCard>
      ) : (
        list.map((recipe, idx) => (
          <RecipeCardItem
            key={recipe.id}
            recipe={recipe}
            index={idx}
            onUpdate={(patch, immediate) => updateRecipe(recipe.id, patch, immediate)}
            onRemove={() => removeRecipe(recipe.id)}
          />
        ))
      )}
    </div>
  )
}
