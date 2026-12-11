import { useEffect, useState } from 'react'

/** A message that clears itself after 6s. */
export function useNotice() {
  const [notice, setNotice] = useState('')
  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(''), 6000)
    return () => clearTimeout(t)
  }, [notice])
  return [notice, setNotice] as const
}
