import { useRef } from 'react'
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
import { motion } from './config'
import './loader.css'
import './style.css'

document.documentElement.style.setProperty('--ease', motion.ease)
function App() {
  const gallery = useRef<GalleryControls>(null)
  return (
    <>
      <Cinema />
      <Navigation />
      <main>
        <Opening openProject={(project) => gallery.current?.open(project)} />
        <Descent />
        <Profile />
        <Gallery ref={gallery} />
        <Education openProject={(project) => gallery.current?.open(project)} />
        <Certificates />
        <Skills openProject={(project) => gallery.current?.open(project)} />
        <Stack />
        <Contact />
      </main>
      <Footer />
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
