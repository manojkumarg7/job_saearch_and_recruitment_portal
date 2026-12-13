import { useEffect, useState } from 'react'

/** Only reveal a loading indicator when work lasts longer than the delay. */
export function useDelayedLoading(isLoading, delay = 2000) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!isLoading) {
      const timer = window.setTimeout(() => setVisible(false), 0)
      return () => window.clearTimeout(timer)
    }

    const timer = window.setTimeout(() => setVisible(true), delay)
    return () => window.clearTimeout(timer)
  }, [isLoading, delay])

  return visible
}
