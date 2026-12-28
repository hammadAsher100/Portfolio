import { startTransition, useLayoutEffect, useState, useRef } from 'react'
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

document.documentElement.style.setProperty('--ease', motion.ease)
function App() {
  const gallery = useRef<GalleryControls>(null)
  // Let the browser paint the cover before React prepares the long galleries on phones.
  const [complete, showAll] = useState(
    () =>
      !compact ||
      Boolean(location.hash || scrollY) ||
      document.documentElement.classList.contains('paused') ||
      !('WebGL2RenderingContext' in window),
  )
  useLayoutEffect(() => {
    if (complete) return
    const controller = new AbortController()
    const reveal = () => flushSync(() => showAll(true))
    for (const type of ['wheel', 'touchmove', 'scroll', 'keydown', 'click']) {
      window.addEventListener(type, reveal, { capture: true, passive: true, signal: controller.signal })
    }
    const frame = requestAnimationFrame(() => startTransition(() => showAll(true)))
    return () => {
      controller.abort()
      cancelAnimationFrame(frame)
    }
  }, [complete])
  return (
    <>
      <Cinema />
      <Navigation />
      <main>
        <Opening openProject={(project) => gallery.current?.open(project)} />
        <Descent />
        {complete && (
          <>
            <Profile />
            <Gallery ref={gallery} />
            <Education openProject={(project) => gallery.current?.open(project)} />
            <Certificates />
            <Skills openProject={(project) => gallery.current?.open(project)} />
            <Stack />
            <Contact />
          </>
        )}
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
