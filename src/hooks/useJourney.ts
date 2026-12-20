import { choreography } from '../config/poses'
import { useLayoutEffect } from 'react'
import { clamp, journey } from '../lib/journey'
export function useJourney(animated: boolean) {
  useLayoutEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--flight', choreography.airborneScreens * 100 + 'svh')
    const award = document.querySelector<HTMLElement>('#achievements')!
    const end = document.querySelector<HTMLElement>('#about')!
    const hero = document.querySelector<HTMLElement>('#hero')!
    const sections = Array.from(document.querySelectorAll('main section'))
    const reading = document.querySelector<HTMLOutputElement>('.gauge output')
    let previous = ''
    const measure = () => {
      const y = scrollY,
        h = innerHeight
      const max = Math.max(1, root.scrollHeight - h)
      const diveStart = award.offsetTop - h * 0.55
      const diveEnd = end.offsetTop - h * 0.5
      const lead = h * choreography.introScreens
      journey.fall = clamp((y - lead) / Math.max(diveStart - lead, 1))
      journey.depth = clamp((y - diveStart) / Math.max(1, diveEnd - diveStart))
      journey.rise = clamp((y - diveEnd) / Math.max(1, max - diveEnd))
      journey.progress = y / max
      const current = sections.findLast((el) => el.getBoundingClientRect().top < h * 0.48)?.id || 'hero'
      if (previous !== current) {
        document.querySelectorAll('nav a').forEach((a) => {
          if (a.getAttribute('href') === '#' + current) a.setAttribute('aria-current', 'location')
          else a.removeAttribute('aria-current')
        })
        previous = current
      }
      if (reading)
        reading.value = String(Math.round((journey.depth - journey.rise) * 100)).padStart(3, '0') + ' M'
      root.classList.toggle('scrolled', y > 50)
      root.style.setProperty('--progress', String(journey.progress))
      if (animated) hero.style.opacity = String(1 - clamp((y / h) * 1.55))
    }
    root.classList.toggle('cinematic', animated)
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    if (scrollY) measure()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
      hero.style.opacity = ''
    }
  }, [animated])
}
