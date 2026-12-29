import { useEffect, useRef, useState } from 'react'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import TaskCard from './TaskCard'

export default function KanbanColumn({
  column,
  isDropTarget = false,
  onRenameColumn,
  onDeleteColumn,
  onAddTask,
  onOpenTask,
  isOverlay = false,
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [editingTitle, setEditingTitle] = useState(false)
  const [titleDraft, setTitleDraft] = useState(column.title)
  const [addingTask, setAddingTask] = useState(false)
  const [taskDraft, setTaskDraft] = useState('')

  const menuRef = useRef(null)
  const titleInputRef = useRef(null)
  const taskInputRef = useRef(null)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `col:${column.id}`,
    data: {
      type: 'column',
      columnId: column.id,
    },
  })

  useEffect(() => {
    setTitleDraft(column.title)
  }, [column.title])

  useEffect(() => {
    if (editingTitle) {
      titleInputRef.current?.focus()
      titleInputRef.current?.select()
    }
  }, [editingTitle])

  useEffect(() => {
    if (addingTask) {
      taskInputRef.current?.focus()
    }
  }, [addingTask])

  useEffect(() => {
    if (!menuOpen) return
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [menuOpen])

  const commitTitle = () => {
    const trimmed = titleDraft.trim()
    if (trimmed && trimmed !== column.title) {
      onRenameColumn(column.id, trimmed)
    } else {
      setTitleDraft(column.title)
    }
    setEditingTitle(false)
  }

  const handleAddTaskSubmit = (e) => {
    e.preventDefault()
    const trimmed = taskDraft.trim()
    if (!trimmed) return
    onAddTask(column.id, trimmed)
    setTaskDraft('')
  }

  const style = isOverlay
    ? undefined
    : {
        transform: CSS.Transform.toString(transform),
        transition,
      }

  const taskIds = column.tasks.map((t) => `task:${t.id}`)

  return (
    <div
      ref={isOverlay ? undefined : setNodeRef}
      style={style}
      data-column-id={column.id}
      className={`flex w-[272px] shrink-0 flex-col rounded-3xl border p-3.5 transition ${
        isOverlay
          ? 'rotate-1 border-sage-deep/50 bg-sand/95 shadow-[0_18px_40px_rgba(62,55,49,0.18)]'
          : isDragging
            ? 'border-dashed border-taupe bg-sand/55 opacity-45'
            : isDropTarget
              ? 'border-sage-deep/70 bg-sage/35 ring-2 ring-sage-deep/20'
              : 'border-oat/85 bg-sand/55 shadow-[0_2px_12px_rgba(62,55,49,0.03)]'
      }`}
    >
      {/* Column header */}
      <div className="mb-3 flex items-center gap-2 px-1">
        {/* Drag handle for reordering columns */}
        <button
          type="button"
          aria-label={`Drag column ${column.title}`}
          title="Drag to reorder column"
          className="cursor-grab rounded-lg p-1 text-ink-muted transition hover:bg-paper/70 hover:text-ink active:cursor-grabbing"
          {...(isOverlay ? {} : attributes)}
          {...(isOverlay ? {} : listeners)}
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
            <circle cx="5.5" cy="3.5" r="1.1" />
            <circle cx="10.5" cy="3.5" r="1.1" />
            <circle cx="5.5" cy="8" r="1.1" />
            <circle cx="10.5" cy="8" r="1.1" />
            <circle cx="5.5" cy="12.5" r="1.1" />
            <circle cx="10.5" cy="12.5" r="1.1" />
          </svg>
        </button>

        {/* Inline editable title */}
        <div className="min-w-0 flex-1">
          {editingTitle ? (
            <input
              ref={titleInputRef}
              type="text"
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitTitle()
                if (e.key === 'Escape') {
                  setTitleDraft(column.title)
                  setEditingTitle(false)
                }
              }}
              aria-label="Edit column title"
              className="w-full rounded-lg border border-taupe bg-paper px-2 py-0.5 text-sm font-semibold text-ink outline-none"
            />
          ) : (
            <button
              type="button"
              onClick={() => setEditingTitle(true)}
              className="block max-w-full truncate rounded-lg px-1 py-0.5 text-left font-serif text-xl font-medium text-ink transition hover:bg-paper/70"
              title="Click to rename column"
            >
              {column.title}
            </button>
          )}
        </div>

        {/* Task count */}
        <span
          data-testid={`col-count-${column.id}`}
          className="shrink-0 rounded-full bg-paper/90 px-2 py-0.5 text-[11px] font-medium tabular-nums text-ink-soft"
        >
          {column.tasks.length}
        </span>

        {/* Three-dot menu */}
        {!isOverlay && (
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={`Column menu for ${column.title}`}
              className="rounded-lg px-1.5 py-1 text-sm leading-none text-ink-muted transition hover:bg-paper/80 hover:text-ink"
            >
              ⋯
            </button>
            {menuOpen && (
              <div className="absolute right-0 z-20 mt-1 w-40 rounded-2xl border border-oat bg-paper p-1.5 shadow-[0_8px_24px_rgba(62,55,49,0.12)]">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    setEditingTitle(true)
                  }}
                  className="block w-full rounded-xl px-3 py-1.5 text-left text-xs text-ink transition hover:bg-sand/70"
                >
                  Rename column
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    onDeleteColumn(column.id)
                  }}
                  className="block w-full rounded-xl px-3 py-1.5 text-left text-xs text-[#b4322b] transition hover:bg-[#fdeceb]"
                >
                  Delete column
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tasks list */}
      <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
        <div className="flex min-h-[64px] flex-1 flex-col gap-2.5">
          {column.tasks.length === 0 ? (
            <div className="flex min-h-[64px] items-center justify-center rounded-2xl border border-dashed border-oat/90 bg-paper/35 px-3 text-center text-[11px] italic text-ink-muted">
              Drop a task here
            </div>
          ) : (
            column.tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                columnId={column.id}
                onOpen={onOpenTask}
              />
            ))
          )}
        </div>
      </SortableContext>

      {/* Bottom "+ Add task" inline creator */}
      {!isOverlay && (
        <div className="mt-3 pt-1">
          {addingTask ? (
            <form onSubmit={handleAddTaskSubmit} className="space-y-2 rounded-2xl border border-oat bg-paper p-2.5 shadow-xs">
              <input
                ref={taskInputRef}
                type="text"
                value={taskDraft}
                onChange={(e) => setTaskDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setTaskDraft('')
                    setAddingTask(false)
                  }
                }}
                placeholder="Task title… (press Enter)"
                aria-label={`New task in ${column.title}`}
                className="w-full bg-transparent text-xs text-ink outline-none placeholder:text-ink-muted/65"
              />
              <div className="flex items-center gap-1.5">
                <button
                  type="submit"
                  className="rounded-full bg-sage px-3 py-1 text-[11px] font-medium text-ink transition hover:bg-sage/80"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTaskDraft('')
                    setAddingTask(false)
                  }}
                  className="rounded-full px-2.5 py-1 text-[11px] text-ink-muted transition hover:bg-sand hover:text-ink"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setAddingTask(true)}
              className="flex w-full items-center gap-1.5 rounded-2xl px-3 py-2 text-xs font-medium text-ink-soft transition hover:bg-paper/80 hover:text-ink"
            >
              <span>+ Add task</span>
            </button>
          )}
        </div>
      )}
    </div>
  )
}
