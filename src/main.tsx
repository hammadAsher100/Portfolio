import { createRoot } from 'react-dom/client'
import { Navigation, Opening } from './components/Opening'
import { motion } from './config'
import './loader.css'
import './style.css'

document.documentElement.style.setProperty('--ease', motion.ease)
function App() {
  return (
    <>
      <Navigation />
      <main id="main-content">
        <Opening />
      </main>
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
