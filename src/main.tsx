import { startTransition, useLayoutEffect, useState, useRef, useMemo } from 'react'
import { flushSync } from 'react-dom'
import { Gallery, type GalleryControls } from './components/Gallery'
import { Certificates } from './components/Certificates'
import { Profile, Education, Skills, Footer } from './components/Profile'
import { Stack } from './components/Stack'
import { Contact } from './components/Contact'
import { Cinema } from './components/Cinema'
import { Descent } from './components/Chapters'
import './descent.css'
import { createRoot } from 'react-dom/client'
import { Navigation, Opening } from './components/Opening'
import { compact, motion } from './config'
import './loader.css'
import './style.css'
import './expedition.css'

document.documentElement.style.setProperty('--ease', motion.ease)
function App() {
  const gallery = useRef<GalleryControls>(null)
  // Stable elements let React add one chapter at a time without rendering the previous ones again.
  const elements = useMemo(() => {
    const openProject: GalleryControls['open'] = (project) => gallery.current?.open(project)
    return {
      cinema: <Cinema />,
      nav: <Navigation />,
      hero: <Opening openProject={openProject} />,
      descent: <Descent />,
      chapters: [
        <Profile key="about" />,
        <Gallery ref={gallery} key="projects" />,
        <Education key="education" openProject={openProject} />,
        <Certificates key="certificates" />,
        <Skills key="skills" openProject={openProject} />,
        <Stack key="stack" openProject={openProject} />,
        <Contact key="contact" />,
      ],
    }
  }, [])
  const total = elements.chapters.length
  const [count, show] = useState(() =>
    !compact ||
    location.hash ||
    scrollY ||
    document.documentElement.classList.contains('paused') ||
    !('WebGL2RenderingContext' in window)
      ? total
      : 0,
  )
  const complete = count === total
  useLayoutEffect(() => {
    if (complete) return
    const controller = new AbortController()
    const reveal = () => flushSync(() => show(total))
    for (const type of ['wheel', 'touchmove', 'scroll', 'keydown', 'click']) {
      window.addEventListener(type, reveal, { capture: true, passive: true, signal: controller.signal })
    }
    return () => controller.abort()
  }, [complete, total])
  useLayoutEffect(() => {
    if (complete) return
    const frame = requestAnimationFrame(() => startTransition(() => show((c) => Math.min(total, c + 1))))
    return () => cancelAnimationFrame(frame)
  }, [count, complete, total])
  return (
    <>
      {elements.cinema}
      {elements.nav}
      <main>
        {elements.hero}
        {elements.descent}
        {elements.chapters.slice(0, count)}
      </main>
      {complete && <Footer />}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)

import './sections.css'
import './polish.css'
import './idle.css'
import './orbit.css'
import './chapters.css'
import './interactions.css'
import './gallery.css'
import './depth.css'
import './story.css'
import './shore.css'

import './lab.css'
import './voyage.css'
import './ocean.css'
import './odyssey.css'
import './dive.css'
import './signals.css'

// A small, short-lived wake follows pointer taps. Keyboard focus stays still.
document.addEventListener('pointerdown', (event) => {
  if (
    !event.isPrimary ||
    event.button !== 0 ||
    !document.documentElement.classList.contains('cinematic')
  )
    return
  if (
    !(event.target instanceof Element) ||
    !event.target.closest('button,a,.zone') ||
    event.target.closest('dialog,.motion-switch,.menu')
  )
    return
  for (const x of [-22, 0, 22]) {
    const dot = document.createElement('i')
    dot.className = 'droplet'
    dot.setAttribute('aria-hidden', 'true')
    dot.style.left = event.clientX - 5 + 'px'
    dot.style.top = event.clientY - 5 + 'px'
    document.body.append(dot)
    const wake = dot.animate(
      [
        { opacity: 0.8, transform: 'scale(.3)' },
        { opacity: 0, transform: 'translate(' + x + 'px,' + (Math.abs(x) - 58) + 'px) scale(1.3)' },
      ],
      { duration: 540, easing: 'ease-out' },
    )
    wake.onfinish = () => dot.remove()
  }
})
