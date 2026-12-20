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
      <main id="main-content">
        <Opening />
        <Descent />
        <section id="about" />
      </main>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
