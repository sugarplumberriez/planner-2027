import { useCallback, useEffect, useRef, useState } from 'react'
import { arrayMove } from '@dnd-kit/sortable'
import { KANBAN_STORAGE_KEY, createKanbanId } from '../constants'

function createDefaultColumns() {
  return [
    { id: createKanbanId(), title: 'To Do', tasks: [] },
    { id: createKanbanId(), title: 'In Progress', tasks: [] },
    { id: createKanbanId(), title: 'Revision', tasks: [] },
    { id: createKanbanId(), title: 'Done', tasks: [] },
  ]
}

function createDefaultBoard(name = 'Thesis 2027') {
  return {
    id: createKanbanId(),
    name,
    columns: createDefaultColumns(),
  }
}

function readBoardsFromStorage() {
  try {
    const raw = window.localStorage.getItem(KANBAN_STORAGE_KEY)
    if (!raw) return [createDefaultBoard('Thesis 2027')]
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((board) => ({
        id: board.id ?? createKanbanId(),
        name: typeof board.name === 'string' ? board.name : 'Untitled board',
        columns: Array.isArray(board.columns)
          ? board.columns.map((col) => ({
              id: col.id ?? createKanbanId(),
              title: typeof col.title === 'string' ? col.title : 'Untitled column',
              tasks: Array.isArray(col.tasks)
                ? col.tasks
                    .map((task, idx) => ({
                      id: task.id ?? createKanbanId(),
                      title: String(task.title ?? ''),
                      description: String(task.description ?? ''),
                      labels: Array.isArray(task.labels) ? task.labels : [],
                      dueDate: String(task.dueDate ?? ''),
                      createdAt: task.createdAt ?? new Date().toISOString(),
                      order: typeof task.order === 'number' ? task.order : idx,
                    }))
                    .sort((a, b) => a.order - b.order)
                : [],
            }))
          : [],
      }))
    }
    return [createDefaultBoard('Thesis 2027')]
  } catch {
    return [createDefaultBoard('Thesis 2027')]
  }
}

function writeBoardsToStorage(boards) {
  try {
    window.localStorage.setItem(KANBAN_STORAGE_KEY, JSON.stringify(boards))
  } catch {
    // Ignore storage quota errors
  }
}

function reindexTasks(tasks) {
  return tasks.map((task, index) => ({ ...task, order: index }))
}

export function useKanbanStore() {
  const [boards, setBoardsState] = useState(() => {
    const initial = readBoardsFromStorage()
    if (!window.localStorage.getItem(KANBAN_STORAGE_KEY)) {
      writeBoardsToStorage(initial)
    }
    return initial
  })
  const [activeBoardId, setActiveBoardId] = useState(() => boards[0]?.id ?? null)
  const boardsRef = useRef(boards)
  boardsRef.current = boards

  const activeBoard = boards.find((b) => b.id === activeBoardId) ?? boards[0] ?? null

  useEffect(() => {
    if (activeBoard && activeBoard.id !== activeBoardId) {
      setActiveBoardId(activeBoard.id)
    }
  }, [activeBoard, activeBoardId])

  const commitBoards = useCallback((updater, persist = true) => {
    const next = typeof updater === 'function' ? updater(boardsRef.current) : updater
    boardsRef.current = next
    setBoardsState(next)
    if (persist) {
      writeBoardsToStorage(next)
    }
    return next
  }, [])

  const persistCurrent = useCallback(() => {
    writeBoardsToStorage(boardsRef.current)
  }, [])

  // --- Board operations ---
  const addBoard = useCallback(
    (name) => {
      const trimmed = String(name ?? '').trim()
      if (!trimmed) return null
      const nextBoard = createDefaultBoard(trimmed)
      commitBoards((prev) => [...prev, nextBoard], true)
      setActiveBoardId(nextBoard.id)
      return nextBoard
    },
    [commitBoards],
  )

  const renameBoard = useCallback(
    (boardId, name) => {
      commitBoards((prev) => prev.map((b) => (b.id === boardId ? { ...b, name } : b)), true)
    },
    [commitBoards],
  )

  const deleteBoard = useCallback(
    (boardId) => {
      const current = boardsRef.current
      if (current.length <= 1) return
      const next = current.filter((b) => b.id !== boardId)
      commitBoards(next, true)
      if (activeBoardId === boardId) {
        setActiveBoardId(next[0]?.id ?? null)
      }
    },
    [activeBoardId, commitBoards],
  )

  // --- Column operations ---
  const addColumn = useCallback(
    (boardId, title) => {
      const trimmed = String(title ?? '').trim()
      if (!trimmed) return
      commitBoards(
        (prev) =>
          prev.map((b) =>
            b.id === boardId
              ? { ...b, columns: [...b.columns, { id: createKanbanId(), title: trimmed, tasks: [] }] }
              : b,
          ),
        true,
      )
    },
    [commitBoards],
  )

  const renameColumn = useCallback(
    (boardId, columnId, title) => {
      commitBoards(
        (prev) =>
          prev.map((b) =>
            b.id === boardId
              ? {
                  ...b,
                  columns: b.columns.map((c) => (c.id === columnId ? { ...c, title } : c)),
                }
              : b,
          ),
        true,
      )
    },
    [commitBoards],
  )

  const deleteColumn = useCallback(
    (boardId, columnId) => {
      commitBoards(
        (prev) =>
          prev.map((b) =>
            b.id === boardId
              ? { ...b, columns: b.columns.filter((c) => c.id !== columnId) }
              : b,
          ),
        true,
      )
    },
    [commitBoards],
  )

  const reorderColumns = useCallback(
    (boardId, fromColId, toColId) => {
      if (fromColId === toColId) return
      commitBoards(
        (prev) =>
          prev.map((b) => {
            if (b.id !== boardId) return b
            const oldIndex = b.columns.findIndex((c) => c.id === fromColId)
            const newIndex = b.columns.findIndex((c) => c.id === toColId)
            if (oldIndex < 0 || newIndex < 0) return b
            return { ...b, columns: arrayMove(b.columns, oldIndex, newIndex) }
          }),
        true,
      )
    },
    [commitBoards],
  )

  // --- Task operations ---
  const addTask = useCallback(
    (boardId, columnId, title) => {
      const trimmed = String(title ?? '').trim()
      if (!trimmed) return null
      const newTask = {
        id: createKanbanId(),
        title: trimmed,
        description: '',
        labels: [],
        dueDate: '',
        createdAt: new Date().toISOString(),
        order: 0,
      }
      commitBoards(
        (prev) =>
          prev.map((b) =>
            b.id === boardId
              ? {
                  ...b,
                  columns: b.columns.map((c) => {
                    if (c.id !== columnId) return c
                    return { ...c, tasks: reindexTasks([...c.tasks, newTask]) }
                  }),
                }
              : b,
          ),
        true,
      )
      return newTask
    },
    [commitBoards],
  )

  const updateTask = useCallback(
    (boardId, columnId, taskId, patch) => {
      commitBoards(
        (prev) =>
          prev.map((b) =>
            b.id === boardId
              ? {
                  ...b,
                  columns: b.columns.map((c) =>
                    c.id === columnId
                      ? {
                          ...c,
                          tasks: c.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)),
                        }
                      : c,
                  ),
                }
              : b,
          ),
        true,
      )
    },
    [commitBoards],
  )

  const deleteTask = useCallback(
    (boardId, columnId, taskId) => {
      commitBoards(
        (prev) =>
          prev.map((b) =>
            b.id === boardId
              ? {
                  ...b,
                  columns: b.columns.map((c) =>
                    c.id === columnId
                      ? { ...c, tasks: reindexTasks(c.tasks.filter((t) => t.id !== taskId)) }
                      : c,
                  ),
                }
              : b,
          ),
        true,
      )
    },
    [commitBoards],
  )

  const findTaskLocation = useCallback((boardId, taskId) => {
    const board = boardsRef.current.find((b) => b.id === boardId)
    if (!board) return null
    for (const col of board.columns) {
      const index = col.tasks.findIndex((t) => t.id === taskId)
      if (index >= 0) {
        return { columnId: col.id, index, task: col.tasks[index] }
      }
    }
    return null
  }, [])

  /**
   * Move a task between columns or reorder within a column.
   * Pass `persist = false` during drag-over preview, and `persist = true` on drop.
   */
  const moveTask = useCallback(
    (boardId, taskId, targetColId, targetIndex = null, persist = true) => {
      commitBoards((prev) => {
        return prev.map((board) => {
          if (board.id !== boardId) return board
          let sourceColIdx = -1
          let sourceTaskIdx = -1

          board.columns.forEach((col, cIdx) => {
            const tIdx = col.tasks.findIndex((t) => t.id === taskId)
            if (tIdx >= 0) {
              sourceColIdx = cIdx
              sourceTaskIdx = tIdx
            }
          })

          const targetColIdx = board.columns.findIndex((c) => c.id === targetColId)
          if (sourceColIdx < 0 || targetColIdx < 0) return board

          const nextCols = board.columns.map((c) => ({ ...c, tasks: [...c.tasks] }))
          const [movedTask] = nextCols[sourceColIdx].tasks.splice(sourceTaskIdx, 1)

          const destTasks = nextCols[targetColIdx].tasks
          const insertAt =
            targetIndex === null || targetIndex < 0 || targetIndex > destTasks.length
              ? destTasks.length
              : targetIndex

          destTasks.splice(insertAt, 0, movedTask)

          nextCols[sourceColIdx].tasks = reindexTasks(nextCols[sourceColIdx].tasks)
          if (targetColIdx !== sourceColIdx) {
            nextCols[targetColIdx].tasks = reindexTasks(nextCols[targetColIdx].tasks)
          }

          return { ...board, columns: nextCols }
        })
      }, persist)
    },
    [commitBoards],
  )

  return {
    boards,
    activeBoard,
    activeBoardId: activeBoard?.id ?? null,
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
  }
}
