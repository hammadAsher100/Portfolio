import { choreography } from '../config/poses'
import { useLayoutEffect } from 'react'
import { clamp, journey } from '../lib/journey'
export function useJourney(animated: boolean) {
  useLayoutEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--flight', choreography.airborneScreens * 100 + 'svh')
    const award = document.querySelector<HTMLElement>('#achievements')!
    const end = document.querySelector<HTMLElement>('#about')!
    const experience = document.getElementById('experience')!
    const hero = document.querySelector<HTMLElement>('#hero')!
    const note = document.querySelector<HTMLElement>('.flight-note')!
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main section'))
    const reading = document.querySelector<HTMLOutputElement>('.gauge output')
    const locations = sections.slice(2)
    const count = document.querySelector<HTMLElement>('.location-count')
    let previous = ''
    const measure = () => {
      const y = scrollY,
        h = innerHeight
      const max = Math.max(1, root.scrollHeight - h)
      const diveStart = award.offsetTop - h * 0.55
      const diveEnd = end.offsetTop - h * 1.85
      const lead = h * choreography.introScreens
      journey.fall = clamp((y - lead) / Math.max(diveStart - lead, 1))
      journey.depth = clamp((y - diveStart) / Math.max(1, diveEnd - diveStart))
      journey.portal = clamp((y - diveEnd) / (h * 1.35))
      const focus = y + 0.5 * h
      const index = locations.findLastIndex((section) => section.offsetTop <= focus)
      if (index >= 0) {
        const top = locations[index].offsetTop
        const next = locations[index + 1]?.offsetTop ?? max + 0.5 * h
        journey.route = index + clamp((focus - top) / Math.max(1, next - top))
      } else journey.route = 0
      journey.rise = clamp((y - diveEnd) / Math.max(1, max - diveEnd))
      journey.progress = clamp(y / max)
      const current = locations[index]?.id ?? (award.offsetTop <= focus ? award.id : hero.id)
      const inExperience = current === 'education' && experience.getBoundingClientRect().top <= h * 0.5
      const menuTarget = inExperience ? experience.id : current
      if (previous !== menuTarget) {
        if (count)
          count.textContent =
            index < 0 ? '' : String(index + 1).padStart(2, '0') + ' / 0' + locations.length
        document.querySelectorAll('nav a, .menu-panel a, .chapter-jumps a').forEach((a) => {
          const target = a.closest('.menu-panel') ? menuTarget : current
          if (a.getAttribute('href') === '#' + target) a.setAttribute('aria-current', 'location')
          else a.removeAttribute('aria-current')
        })
        previous = menuTarget
      }
      if (reading)
        reading.value = String(Math.round((journey.depth - journey.rise) * 100)).padStart(3, '0') + ' M'
      root.classList.toggle('scrolled', y > 50)
      root.classList.toggle('reading', index >= 0)
      root.style.setProperty('--progress', String(journey.progress))
      if (animated) root.style.setProperty('--dive-progress', String(journey.fall))
      if (animated) {
        const phone = innerWidth <= 650 && h > 500
        const appear = clamp((journey.fall - (phone ? 0.19 : 0.17)) / 0.07)
        const leave = clamp((journey.fall - 0.36) / 0.09)
        note.style.opacity = String(appear * (1 - leave))
        note.style.translate = '0 ' + (Math.min(y, 2 * h) - h) * (phone ? 1 : 0.79) + 'px'
        const faded = clamp((y / h) * (phone ? 3.6 : 1.55))
        hero.classList.toggle('faded', faded === 1)
        hero.style.opacity = String(1 - faded)
        hero.style.translate = phone ? '0 ' + faded * h * 0.23 + 'px' : ''
      }
    }
    root.classList.toggle('cinematic', animated)
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    measure()
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
      hero.classList.remove('faded')
      hero.style.opacity = ''
      hero.style.translate = ''
    }
  }, [animated])
}
