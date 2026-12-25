import { useEffect, useState } from 'react'
export function useSaved(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key))
      if (
        saved &&
        typeof saved === 'object' &&
        Array.isArray(saved) === Array.isArray(initial)
      )
        return saved
    } catch {}
    return initial
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {}
  }, [key, value])
  return [value, setValue]
}
