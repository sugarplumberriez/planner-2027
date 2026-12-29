import { useRef, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import { useKanbanStore } from './hooks/useKanbanStore'
import KanbanColumn from './components/KanbanColumn'
import { TaskCardBody } from './components/TaskCard'
import TaskDetailModal from './components/TaskDetailModal'

export default function KanbanPage() {
  const {
    boards,
    activeBoard,
    activeBoardId,
    setActiveBoardId,
    addBoard,
    renameBoard,
    deleteBoard,
    addColumn,
    renameColumn,
    deleteColumn,
    reorderColumns,
    addTask,
    updateTask,
    deleteTask,
    findTaskLocation,
    moveTask,
    persistCurrent,
  } = useKanbanStore()

  const [addingColumn, setAddingColumn] = useState(false)
  const [columnDraft, setColumnDraft] = useState('')
  const [addingBoard, setAddingBoard] = useState(false)
  const [boardDraft, setBoardDraft] = useState('')
  const [editingBoardName, setEditingBoardName] = useState(false)
  const [boardNameDraft, setBoardNameDraft] = useState('')
  const [selectedTask, setSelectedTask] = useState(null) // { taskId }

  // Drag state
  const [activeDrag, setActiveDrag] = useState(null) // { type: 'column'|'task', task?, column? }
  const [overColumnId, setOverColumnId] = useState(null)
  const dragMovedRef = useRef(false)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  if (!activeBoard) return null

  const columns = activeBoard.columns ?? []
  const columnSortableIds = columns.map((c) => `col:${c.id}`)
  const totalTasks = columns.reduce((s, c) => s + c.tasks.length, 0)

  const selectedLocation = selectedTask
    ? findTaskLocation(activeBoard.id, selectedTask.taskId)
    : null
  const selectedColumn = selectedLocation
    ? columns.find((c) => c.id === selectedLocation.columnId)
    : null

  const handleBoardTitleSubmit = () => {
    const trimmed = boardNameDraft.trim()
    if (trimmed) renameBoard(activeBoard.id, trimmed)
    setEditingBoardName(false)
  }

  const handleAddBoardSubmit = (e) => {
    e.preventDefault()
    const trimmed = boardDraft.trim()
    if (!trimmed) return
    addBoard(trimmed)
    setBoardDraft('')
    setAddingBoard(false)
  }

  const handleAddColumnSubmit = (e) => {
    e.preventDefault()
    const trimmed = columnDraft.trim()
    if (!trimmed) return
    addColumn(activeBoard.id, trimmed)
    setColumnDraft('')
    setAddingColumn(false)
  }

  // --- Drag & Drop Handlers ---
  const handleDragStart = ({ active }) => {
    dragMovedRef.current = false
    const data = active.data.current
    if (!data) return
    if (data.type === 'column') {
      const col = columns.find((c) => c.id === data.columnId)
      if (col) setActiveDrag({ type: 'column', column: col })
    } else if (data.type === 'task') {
      const loc = findTaskLocation(activeBoard.id, data.taskId)
      if (loc) setActiveDrag({ type: 'task', task: loc.task })
    }
  }

  const handleDragOver = ({ active, over }) => {
    if (!over) {
      setOverColumnId(null)
      return
    }
    const activeData = active.data.current
    const overData = over.data.current
    if (!activeData || !overData) return

    if (activeData.type === 'task') {
      const targetColId = overData.columnId
      setOverColumnId(targetColId ?? null)

      const sourceLoc = findTaskLocation(activeBoard.id, activeData.taskId)
      if (!sourceLoc || !targetColId || sourceLoc.columnId === targetColId) return

      const targetCol = columns.find((c) => c.id === targetColId)
      if (!targetCol) return

      const targetIndex =
        overData.type === 'task'
          ? targetCol.tasks.findIndex((t) => t.id === overData.taskId)
          : targetCol.tasks.length

      dragMovedRef.current = true
      moveTask(activeBoard.id, activeData.taskId, targetColId, targetIndex, false)
    } else if (activeData.type === 'column') {
      setOverColumnId(overData.columnId ?? null)
    }
  }

  const handleDragEnd = ({ active, over }) => {
    const activeData = active.data.current
    const overData = over?.data.current

    if (activeData?.type === 'column' && overData?.type === 'column') {
      if (activeData.columnId !== overData.columnId) {
        reorderColumns(activeBoard.id, activeData.columnId, overData.columnId)
      }
    } else if (activeData?.type === 'task') {
      if (overData) {
        const sourceLoc = findTaskLocation(activeBoard.id, activeData.taskId)
        const targetColId = overData.columnId
        if (sourceLoc && targetColId) {
          if (sourceLoc.columnId === targetColId && overData.type === 'task') {
            const col = columns.find((c) => c.id === targetColId)
            const targetIndex = col ? col.tasks.findIndex((t) => t.id === overData.taskId) : -1
            if (targetIndex >= 0 && targetIndex !== sourceLoc.index) {
              moveTask(activeBoard.id, activeData.taskId, targetColId, targetIndex, true)
            } else if (dragMovedRef.current) {
              persistCurrent()
            }
          } else if (sourceLoc.columnId !== targetColId) {
            const col = columns.find((c) => c.id === targetColId)
            const targetIndex =
              overData.type === 'task' && col
                ? col.tasks.findIndex((t) => t.id === overData.taskId)
                : null
            moveTask(activeBoard.id, activeData.taskId, targetColId, targetIndex, true)
          } else if (dragMovedRef.current) {
            persistCurrent()
          }
        } else if (dragMovedRef.current) {
          persistCurrent()
        }
      } else if (dragMovedRef.current) {
        persistCurrent()
      }
    }

    setActiveDrag(null)
    setOverColumnId(null)
    dragMovedRef.current = false
  }

  const handleDragCancel = () => {
    if (dragMovedRef.current) persistCurrent()
    setActiveDrag(null)
    setOverColumnId(null)
    dragMovedRef.current = false
  }

  return (
    <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-4 py-8 sm:px-8 sm:py-10">
      {/* Header */}
      <header className="mb-7 space-y-4 border-b border-oat/70 pb-5">
        {/* Multi-board tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {boards.map((board) => {
            const active = board.id === activeBoardId
            return (
              <button
                key={board.id}
                type="button"
                onClick={() => {
                  setActiveBoardId(board.id)
                  setEditingBoardName(false)
                }}
                className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-ink text-paper shadow-xs'
                    : 'border border-oat bg-paper text-ink-soft hover:bg-sand hover:text-ink'
                }`}
              >
                {board.name || 'Untitled board'}
              </button>
            )
          })}

          {addingBoard ? (
            <form onSubmit={handleAddBoardSubmit} className="inline-flex items-center gap-1.5">
              <input
                type="text"
                autoFocus
                value={boardDraft}
                onChange={(e) => setBoardDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setBoardDraft('')
                    setAddingBoard(false)
                  }
                }}
                placeholder="Board name…"
                aria-label="New board name"
                className="w-36 rounded-full border border-taupe bg-paper px-3 py-1 text-xs text-ink outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-sage px-3 py-1 text-xs font-medium text-ink"
              >
                Create
              </button>
              <button
                type="button"
                onClick={() => {
                  setBoardDraft('')
                  setAddingBoard(false)
                }}
                className="rounded-full px-2 py-1 text-xs text-ink-muted hover:text-ink"
              >
                Cancel
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setAddingBoard(true)}
              className="rounded-full border border-dashed border-taupe/70 bg-transparent px-3 py-1 text-xs font-medium text-ink-soft transition hover:border-taupe hover:bg-paper hover:text-ink"
            >
              + New board
            </button>
          )}
        </div>

        {/* Active board editable title + Add column */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink-muted">
              Module · Project board · {columns.length} columns · {totalTasks}{' '}
              {totalTasks === 1 ? 'task' : 'tasks'}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {editingBoardName ? (
                <input
                  type="text"
                  autoFocus
                  value={boardNameDraft}
                  onChange={(e) => setBoardNameDraft(e.target.value)}
                  onBlur={handleBoardTitleSubmit}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleBoardTitleSubmit()
                    if (e.key === 'Escape') setEditingBoardName(false)
                  }}
                  aria-label="Edit board name"
                  className="rounded-2xl border border-taupe bg-paper px-3 py-1 font-serif text-4xl font-normal text-ink outline-none"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setBoardNameDraft(activeBoard.name)
                    setEditingBoardName(true)
                  }}
                  title="Click to rename board"
                  className="rounded-2xl px-1 text-left font-serif text-4xl font-normal tracking-tight text-ink transition hover:bg-sand/60 sm:text-5xl"
                >
                  {activeBoard.name}
                </button>
              )}

              {boards.length > 1 && (
                <button
                  type="button"
                  onClick={() => deleteBoard(activeBoard.id)}
                  className="rounded-full border border-oat bg-paper px-3 py-1 text-[11px] text-ink-muted transition hover:bg-[#fdeceb] hover:text-[#b4322b]"
                >
                  Delete board
                </button>
              )}
            </div>
          </div>

          <div className="shrink-0">
            {addingColumn ? (
              <form onSubmit={handleAddColumnSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  autoFocus
                  value={columnDraft}
                  onChange={(e) => setColumnDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setColumnDraft('')
                      setAddingColumn(false)
                    }
                  }}
                  placeholder="Column name…"
                  aria-label="New column name"
                  className="w-44 rounded-full border border-taupe bg-paper px-3.5 py-2 text-xs text-ink outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full bg-sage px-4 py-2 text-xs font-medium text-ink transition hover:bg-sage/80"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setColumnDraft('')
                    setAddingColumn(false)
                  }}
                  className="rounded-full border border-oat bg-paper px-3 py-2 text-xs text-ink-muted hover:text-ink"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAddingColumn(true)}
                className="rounded-full bg-sage px-5 py-2 text-xs font-medium text-ink shadow-[0_1px_2px_rgba(62,55,49,0.06)] transition hover:bg-sage/80"
              >
                + Add column
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Horizontal scrollable Kanban board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="flex-1 overflow-x-auto pb-6">
          <div className="flex items-start gap-4">
            <SortableContext items={columnSortableIds} strategy={horizontalListSortingStrategy}>
              {columns.map((column) => (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  isDropTarget={
                    activeDrag?.type === 'task' && overColumnId === column.id
                  }
                  onRenameColumn={(colId, title) => renameColumn(activeBoard.id, colId, title)}
                  onDeleteColumn={(colId) => deleteColumn(activeBoard.id, colId)}
                  onAddTask={(colId, title) => addTask(activeBoard.id, colId, title)}
                  onOpenTask={(taskId) => setSelectedTask({ taskId })}
                />
              ))}
            </SortableContext>

            {columns.length === 0 && (
              <div className="w-full rounded-3xl border border-dashed border-oat bg-paper p-12 text-center">
                <p className="font-serif text-2xl text-ink">No columns yet</p>
                <p className="mt-1 text-xs text-ink-soft">
                  Click “+ Add column” above to start building your board.
                </p>
              </div>
            )}
          </div>
        </div>

        <DragOverlay>
          {activeDrag?.type === 'task' && activeDrag.task && (
            <div className="w-[244px]">
              <TaskCardBody task={activeDrag.task} isOverlay />
            </div>
          )}
          {activeDrag?.type === 'column' && activeDrag.column && (
            <KanbanColumn
              column={activeDrag.column}
              isOverlay
              onRenameColumn={() => {}}
              onDeleteColumn={() => {}}
              onAddTask={() => {}}
              onOpenTask={() => {}}
            />
          )}
        </DragOverlay>
      </DndContext>

      <TaskDetailModal
        task={selectedLocation?.task ?? null}
        columnTitle={selectedColumn?.title ?? ''}
        onClose={() => setSelectedTask(null)}
        onUpdate={(patch) => {
          if (!selectedLocation) return
          updateTask(activeBoard.id, selectedLocation.columnId, selectedLocation.task.id, patch)
        }}
        onDelete={() => {
          if (!selectedLocation) return
          deleteTask(activeBoard.id, selectedLocation.columnId, selectedLocation.task.id)
          setSelectedTask(null)
        }}
      />
    </main>
  )
}
