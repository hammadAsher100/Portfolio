import { useEffect, useState } from 'react'

// Use a horizontal band so short and tall articles can both claim the reading position.
export function useReading(selector: string, revision = '') {
  const [current, set] = useState('')
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) set(entry.target.id)
      },
      { rootMargin: '-44% 0px -48% 0px' },
    )
    document.querySelectorAll(selector).forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [selector, revision])
  return current
}
