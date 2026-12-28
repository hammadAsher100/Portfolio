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
import { useMotion } from '../hooks/useMotion'
import CapabilityWorker from '../lib/capability.worker?worker&inline'
import { Preloader } from './Preloader'
import { journey } from '../lib/journey'
import { useJourney } from '../hooks/useJourney'
import cover from '../cover.webp'
import figure from '../freefall.webp'
import { assets, compact, motion } from '../config'
const Progress = lazy(() => import('../scenes/Progress'))
const World = lazy(() => import('../scenes/World'))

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
  const enabled = useMotion()
  const [failed, setFailed] = useState(false)
  const active = enabled && !failed && 'WebGL2RenderingContext' in window
  const [warm, warmUp] = useState(false)
  const [drawn, setDrawn] = useState(false)
  const firstFrame = useCallback(() => setDrawn(true), [])
  const [capable, setCapable] = useState(false)
  const [started, start] = useState(scrollY > 0 || !!location.hash)
  const [jumped, setJumped] = useState(false)

  const [ready, setReady] = useState(false)
  const [done, setDone] = useState(false)
  const [progress, report] = useState(0)
  const finish = useCallback(() => setReady(true), [])
  const fail = useCallback(() => setFailed(true), [])
  useJourney(active, started)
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
  // Give the cover, links and fonts priority over GPU setup on desktop too.
  useEffect(() => {
    if (!active) {
      setCapable(false)
      setDrawn(false)
      return
    }
    if (compact || started || warm) return
    const prepare = () => {
      if (!document.querySelector('dialog[open]')) warmUp(true)
      else timer = setTimeout(prepare, 500)
    }
    let timer = setTimeout(prepare, 3200)
    return () => clearTimeout(timer)
  }, [active, started, warm])
  // Direct chapter links bypass the fall. Give the destination and its controls the first
  // frames, and wait for a break in input before compiling the WebGL scene.
  useEffect(() => {
    if (!jumped || !active) return
    const controller = new AbortController()
    let timer = 0
    const resume = () => {
      if (document.hidden || document.querySelector('dialog[open]'))
        timer = window.setTimeout(resume, 1350)
      else setJumped(false)
    }
    function schedule() {
      clearTimeout(timer)
      timer = window.setTimeout(resume, scrollY < innerHeight * 2 ? 0 : 1350)
    }
    for (const type of ['pointerdown', 'keydown', 'scroll']) {
      window.addEventListener(type, schedule, { passive: true, signal: controller.signal })
    }
    // Anchor scrolling happens after the click listener.
    timer = window.setTimeout(resume, 1350)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [jumped, active])
  const probeNow = active && (warm || (started && !jumped))
  useEffect(() => {
    if (!probeNow || drawn) return
    const limit = setTimeout(fail, 14000)
    return () => clearTimeout(limit)
  }, [probeNow, drawn, fail])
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
    window.addEventListener(
      'click',
      (e) => {
        const link = e.target instanceof Element && e.target.closest<HTMLAnchorElement>('a[href^="#"]')
        if (!link) return
        if (!warm && !['#hero', '#descent', '#achievements', '#main-content'].includes(link.hash))
          setJumped(true)
        begin()
      },
      { capture: true, signal: controller.signal },
    )
    // Resolve one chapter per frame while the visitor chooses a destination.
    // Keep the synchronous fallback for immediate jumps and browser find.
    const next = () => {
      const chapter = document.querySelector('main .chapter:not(.prepared)')
      if (!chapter) return
      chapter.classList.add('prepared')
      frame = requestAnimationFrame(next)
    }
    let frame = 0
    const menu = document.getElementById('navigation')!
    const prepare = new MutationObserver(() => {
      if (menu.hasAttribute('open') && !frame)
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(next)
        })
    })
    prepare.observe(menu, { attributeFilter: ['open'] })
    for (const event of ['wheel', 'touchmove', 'scroll']) {
      window.addEventListener(
        event,
        () => {
          if (!document.querySelector('dialog[open]')) begin()
        },
        { passive: true, signal: controller.signal },
      )
    }
    return () => {
      root.classList.remove('at-cover')
      controller.abort()
      prepare.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [active, started, warm])
  useEffect(() => {
    if (!active || done || (!compact && !probeNow)) return
    const timeout = setTimeout(ready ? () => setDone(true) : fail, ready ? motion.wipe + 250 : 14000)
    return () => clearTimeout(timeout)
  }, [active, ready, done, fail, probeNow])
  // Resolve an incoming fragment once. A later GPU warmup must not undo the visitor's scroll.
  useLayoutEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [])
  useEffect(() => {
    if (!ready || !active || !started) return
    let cancelled = false
    let dispose: (() => void) | undefined
    const timer = setTimeout(
      () =>
        void import('../lib/motion')
          .then(({ activate }) => {
            if (!cancelled) dispose = activate()
          })
          .catch(() => console.warn('Using native scrolling')),
      220,
    )
    return () => {
      clearTimeout(timer)
      cancelled = true
      dispose?.()
    }
  }, [active, ready, started])
  if (!active) return null
  return (
    <>
      <Safety fallback={fail}>
        <Suspense fallback={<div className="stage idle" />}>
          {probeNow && !compact && !done && <Progress report={report} finish={finish} fail={fail} />}
          {capable ? <World ready={firstFrame} fail={fail} /> : <div className="stage idle" />}
        </Suspense>
      </Safety>
      {!done && (compact || probeNow) && (
        <Preloader ready={ready} progress={ready ? 100 : progress} done={() => setDone(true)} />
      )}
    </>
  )
}
