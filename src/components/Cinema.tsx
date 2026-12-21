import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
} from 'react'
import CapabilityWorker from '../lib/capability.worker?worker&inline'
import { Preloader } from './Preloader'
import { useJourney } from '../hooks/useJourney'
import { motion } from '../config'
const Progress = lazy(() => import('../scenes/Progress'))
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
    () =>
      !reduced.matches &&
      !matchMedia('(forced-colors: active)').matches &&
      'WebGL2RenderingContext' in window,
  )
  const [capable, setCapable] = useState(false)
  const [started, start] = useState(scrollY > 0 || !!location.hash)
  const [ready, setReady] = useState(false)
  const [done, setDone] = useState(false)
  const [progress, report] = useState(0)
  const finish = useCallback(() => setReady(true), [])
  const fail = useCallback(() => setActive(false), [])
  useJourney(active)
  useEffect(() => {
    if (!active) return
    function probe() {
      const context = document.createElement('canvas').getContext('webgl2')
      context?.getExtension('WEBGL_lose_context')?.loseContext()
      if (context) setCapable(true)
      else fail()
    }
    if (!window.OffscreenCanvas || !window.Worker) return probe()
    try {
      const worker = new CapabilityWorker()
      worker.onmessage = ({ data }: MessageEvent<boolean>) => {
        worker.terminate()
        if (data) setCapable(true)
        else probe()
      }
      worker.onerror = (event) => {
        event.preventDefault()
        worker.terminate()
        probe()
      }
      return () => worker.terminate()
    } catch {
      probe()
    }
  }, [active, fail])
  useLayoutEffect(() => {
    if (!active || started) return
    // Keep the idle cover responsive and avoid a continuous GPU workload before input.
    const root = document.documentElement
    root.classList.add('at-cover')
    const begin = () => {
      // Restore accurate chapter positions before an anchor or a scroll trigger reads them.
      root.classList.remove('at-cover')
      start(true)
    }
    const events = ['wheel', 'touchstart', 'scroll', 'keydown', 'pointerdown']
    events.forEach((event) => window.addEventListener(event, begin, { passive: true }))
    return () => {
      root.classList.remove('at-cover')
      events.forEach((event) => window.removeEventListener(event, begin))
    }
  }, [active, started])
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
  useEffect(() => {
    if (!ready || !active || !started) return
    let cancelled = false
    let dispose: (() => void) | undefined
    void import('../lib/motion')
      .then(({ activate }) => {
        if (!cancelled) dispose = activate()
      })
      .catch(() => console.warn('Using native scrolling'))
    return () => {
      cancelled = true
      dispose?.()
    }
  }, [active, ready, started])
  if (!active) return null
  return (
    <>
      <Safety fallback={fail}>
        <Suspense fallback={<div className="stage idle" />}>
          {!done && <Progress report={report} finish={finish} fail={fail} />}
          {started && capable ? <World ready={finish} fail={fail} /> : <div className="stage idle" />}
        </Suspense>
      </Safety>
      {!done && <Preloader ready={ready} progress={ready ? 100 : progress} done={() => setDone(true)} />}
    </>
  )
}
