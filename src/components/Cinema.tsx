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
import { journey } from '../lib/journey'
import { useJourney } from '../hooks/useJourney'
import cover from '../cover.webp'
import figure from '../freefall.webp'
import { assets, compact, motion } from '../config'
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
  // Phones can paint the cover before downloading Three or initializing a GPU context.
  useEffect(() => {
    if (!active || !compact) return
    const poster = new Image()
    poster.src = cover
    const still = new Image()
    still.src = figure
    const loads = [
      poster.decode(),
      still.decode(),
      document.fonts.load('600 36px Space'),
      document.fonts.load('12px Plex'),
    ]
    let complete = 0
    Promise.all(
      loads.map((p) => p.then(() => report(Math.round((100 * ++complete) / loads.length)))),
    ).then(finish, fail)
  }, [active, finish, fail])
  const probeNow = active && (!compact || started)
  useEffect(() => {
    if (!probeNow) return
    const url = assets.model
    if (compact && url)
      void import('../lib/preloadModel').then((m) => m.preloadModel(url)).catch(() => null)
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
  }, [probeNow, fail])
  useLayoutEffect(() => {
    if (!active || started) return
    // Defer full chapter layout and smooth scrolling until navigation begins.
    const root = document.documentElement
    root.classList.add('at-cover')
    const begin = () => {
      // Restore accurate chapter positions before an anchor or a scroll trigger reads them.
      root.classList.remove('at-cover')
      start(true)
    }
    const controller = new AbortController()
    const preview = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') {
        journey.pointerX = event.clientX / innerWidth - 0.5
        journey.pointerY = 0.5 - event.clientY / innerHeight
      }
    }
    if (!compact) window.addEventListener('pointermove', preview, { signal: controller.signal })
    const events = ['wheel', 'touchstart', 'scroll', 'keydown', 'pointerdown']
    events.forEach((event) => window.addEventListener(event, begin, { passive: true }))
    return () => {
      root.classList.remove('at-cover')
      controller.abort()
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
          {!compact && !done && <Progress report={report} finish={finish} fail={fail} />}
          {capable ? <World ready={finish} fail={fail} /> : <div className="stage idle" />}
        </Suspense>
      </Safety>
      {!done && <Preloader ready={ready} progress={ready ? 100 : progress} done={() => setDone(true)} />}
    </>
  )
}
