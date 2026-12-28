import { useCallback, useEffect, useRef, useState } from 'react'
import { readStorage, writeStorage } from '../utils/storage'

function resolveInitial(initialValue) {
  return typeof initialValue === 'function' ? initialValue() : initialValue
}

/**
 * Shared auto-save localStorage hook for the Planner 2027 module.
 * All keys are automatically stored under the `dashboard-planner-` prefix.
 *
 * - Text updates are debounced (default 300ms) for smooth typing.
 * - Discrete actions (toggle, add, delete) can pass `{ immediate: true }`.
 * - Pending writes are flushed on unmount, key change, and page unload.
 * - Side effects stay outside React state updater functions (StrictMode safe).
 */
export function usePlannerStorage(key, initialValue, { debounceMs = 300 } = {}) {
  const initialRef = useRef(initialValue)
  initialRef.current = initialValue

  const [value, setValueState] = useState(() => readStorage(key, resolveInitial(initialValue)))
  const [saveState, setSaveState] = useState('saved') // 'saved' | 'saving'

  const activeKeyRef = useRef(key)
  const valueRef = useRef(value)
  const pendingRef = useRef(null) // { key, value } | null
  const timerRef = useRef(null)
  const mountedRef = useRef(true)

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const flush = useCallback(() => {
    clearTimer()
    if (pendingRef.current) {
      const { key: pendingKey, value: pendingValue } = pendingRef.current
      writeStorage(pendingKey, pendingValue)
      pendingRef.current = null
      if (mountedRef.current) {
        setSaveState('saved')
      }
    }
  }, [clearTimer])

  // Handle key switches cleanly (e.g., switching from /month/jan to /month/feb)
  useEffect(() => {
    if (activeKeyRef.current !== key) {
      flush()
      activeKeyRef.current = key
      const next = readStorage(key, resolveInitial(initialRef.current))
      valueRef.current = next
      setValueState(next)
      setSaveState('saved')
    }
  }, [key, flush])

  // Flush on unmount and browser tab close/refresh
  useEffect(() => {
    mountedRef.current = true
    const handleBeforeUnload = () => flush()
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => {
      mountedRef.current = false
      window.removeEventListener('beforeunload', handleBeforeUnload)
      flush()
    }
  }, [flush])

  const setValue = useCallback(
    (updater, options = {}) => {
      const immediate = options.immediate ?? false
      const targetKey = activeKeyRef.current
      const next = typeof updater === 'function' ? updater(valueRef.current) : updater

      valueRef.current = next
      setValueState(next)
      clearTimer()

      if (immediate || debounceMs <= 0) {
        pendingRef.current = null
        writeStorage(targetKey, next)
        setSaveState('saved')
      } else {
        pendingRef.current = { key: targetKey, value: next }
        setSaveState('saving')
        timerRef.current = setTimeout(() => {
          if (pendingRef.current) {
            writeStorage(pendingRef.current.key, pendingRef.current.value)
            pendingRef.current = null
          }
          timerRef.current = null
          if (mountedRef.current) {
            setSaveState('saved')
          }
        }, debounceMs)
      }
    },
    [clearTimer, debounceMs],
  )

  return [value, setValue, { saveState, flush }]
}

export function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}
