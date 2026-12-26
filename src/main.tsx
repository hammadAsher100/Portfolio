import { Gallery } from './components/Gallery'
import { Certificates } from './components/Certificates'
import { Profile, Education, Skills, Footer } from './components/Profile'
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
  return (
    <>
      <Cinema />
      <Navigation />
      <main>
        <Opening />
        <Descent />
        <Profile />
        <Gallery />
        <Education />
        <Certificates />
        <Skills />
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
