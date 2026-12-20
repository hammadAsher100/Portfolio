import { useProgress } from '@react-three/drei'
import { useEffect } from 'react'
export function Progress({ report }: { report: (n: number) => void }) {
  const { progress, total } = useProgress()
  useEffect(() => {
    if (total) report(Math.round(progress))
  }, [progress, total, report])
  return null
}
