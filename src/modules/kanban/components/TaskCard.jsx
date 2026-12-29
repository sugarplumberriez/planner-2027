import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { formatShortDueDate, getLabelStyle, isDueDateOverdue } from '../constants'

export function TaskCardBody({ task, isOverlay = false, isDragging = false, onClick }) {
  const overdue = isDueDateOverdue(task.dueDate)
  const hasLabels = Array.isArray(task.labels) && task.labels.length > 0
  const hasDescription = Boolean(task.description && task.description.trim().length > 0)

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onClick()
              }
            }
          : undefined
      }
      className={`group rounded-2xl border bg-paper p-3.5 transition select-none ${
        isOverlay
          ? 'rotate-2 cursor-grabbing border-sage-deep/50 shadow-[0_14px_30px_rgba(62,55,49,0.16)]'
          : isDragging
            ? 'cursor-grabbing border-dashed border-taupe opacity-40 shadow-none'
            : 'cursor-grab border-oat/85 shadow-[0_2px_8px_rgba(62,55,49,0.06)] hover:-translate-y-0.5 hover:border-taupe hover:shadow-[0_6px_16px_rgba(62,55,49,0.09)]'
      }`}
    >
      {hasLabels && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {task.labels.map((label) => {
            const style = getLabelStyle(label.color)
            return (
              <span
                key={label.id}
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide ${style.bg} ${style.text} ${style.border}`}
              >
                {label.text || style.name}
              </span>
            )
          })}
        </div>
      )}

      <p className="text-[13px] font-medium leading-snug text-ink">{task.title}</p>

      {(task.dueDate || hasDescription) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[10px]">
          {task.dueDate && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
                overdue
                  ? 'bg-[#fde4e2] text-[#b4322b]'
                  : 'bg-sand/80 text-ink-soft'
              }`}
            >
              <span aria-hidden="true">📅</span>
              <span>{formatShortDueDate(task.dueDate)}</span>
              {overdue && <span className="font-semibold">· Overdue</span>}
            </span>
          )}
          {hasDescription && (
            <span
              className="inline-flex items-center gap-1 text-ink-muted"
              title="Has description"
            >
              <svg
                viewBox="0 0 16 16"
                className="h-3 w-3"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M2.5 4h11M2.5 8h11M2.5 12h7" />
              </svg>
            </span>
          )}
        </div>
      )}
    </div>
  )
}

export default function TaskCard({ task, columnId, onOpen }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `task:${task.id}`,
    data: {
      type: 'task',
      taskId: task.id,
      columnId,
    },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div ref={setNodeRef} style={style} data-task-id={task.id} {...attributes} {...listeners}>
      <TaskCardBody task={task} isDragging={isDragging} onClick={() => onOpen(task.id, columnId)} />
    </div>
  )
}
