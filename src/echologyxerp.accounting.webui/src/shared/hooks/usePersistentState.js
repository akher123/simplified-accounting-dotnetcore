import { useEffect, useState } from 'react'

/** useState that remembers its value in localStorage. For UI preferences only. */
export function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored === null ? initialValue : JSON.parse(stored)
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // The preference is simply not remembered when storage is blocked.
    }
  }, [key, value])

  return [value, setValue]
}
