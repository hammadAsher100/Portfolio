import { Component, lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react'
import { Preloader } from './Preloader'
import { useJourney } from '../hooks/useJourney'
import { motion } from '../config'
const World = lazy(() => import('../scenes/World'))
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

class Safety extends Component<{ children: ReactNode; fallback: () => void }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.fallback()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
export function Cinema() {
  const [active, setActive] = useState(
    () => !reduced.matches && !!document.createElement('canvas').getContext('webgl2'),
  )
  const [ready, setReady] = useState(false)
  const [done, setDone] = useState(false)
  const [progress, report] = useState(0)
  const finish = useCallback(() => setReady(true), [])
  const fail = useCallback(() => setActive(false), [])
  useJourney(active)
  useEffect(() => {
    const change = () => {
      if (reduced.matches) fail()
    }
    reduced.addEventListener('change', change)
    return () => reduced.removeEventListener('change', change)
  }, [fail])
  useEffect(() => {
    if (!active || done) return
    const timeout = setTimeout(ready ? () => setDone(true) : fail, ready ? motion.wipe + 250 : 14000)
    return () => clearTimeout(timeout)
  }, [active, ready, done, fail])
  useEffect(() => {
    if (active && !ready) return
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [active, ready])
  if (!active) return null
  return (
    <>
      <Safety fallback={fail}>
        <Suspense fallback={null}>
          <World report={report} ready={finish} fail={fail} />
        </Suspense>
      </Safety>
      {!done && <Preloader ready={ready} progress={ready ? 100 : progress} done={() => setDone(true)} />}
    </>
  )
}
