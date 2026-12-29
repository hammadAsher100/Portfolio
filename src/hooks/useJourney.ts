import { record } from '../lib/voyage'
import { choreography } from '../config/poses'
import { useLayoutEffect } from 'react'
import { clamp, journey } from '../lib/journey'
export function useJourney(animated: boolean, started: boolean) {
  useLayoutEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--flight', choreography.airborneScreens * 100 + 'svh')
    root.classList.toggle('cinematic', animated)
    // Do not trigger layout inside skipped chapters until the visitor starts navigating.
    if (animated && !started) {
      const timer = window.setTimeout(() => record('stops', '#hero'), 500)
      return () => clearTimeout(timer)
    }
    let visit = 0
    const award = document.querySelector<HTMLElement>('#achievements')!
    const end = document.querySelector<HTMLElement>('#about')!
    const experience = document.getElementById('experience')!
    const hero = document.querySelector<HTMLElement>('#hero')!
    const note = document.querySelector<HTMLElement>('.flight-note')!
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main section'))
    const reading = document.querySelector<HTMLOutputElement>('.gauge output')
    const locations = sections.slice(2)
    const count = document.querySelector<HTMLElement>('.location-count')
    const progress = document.querySelector<HTMLElement>('nav .progress')!
    const gauge = document.querySelector<HTMLElement>('.gauge')!
    let previous = ''
    // Resolve document geometry only when layout changes, never once per scroll sample.
    let tops: number[] = []
    let awardTop = 0,
      aboutTop = 0,
      experienceTop = 0,
      max = 1
    const layout = () => {
      const y = scrollY
      max = Math.max(1, root.scrollHeight - innerHeight)
      awardTop = award.offsetTop
      aboutTop = end.offsetTop
      experienceTop = experience.getBoundingClientRect().top + y
      tops = locations.map((section) => section.offsetTop)
      measure()
    }
    const measure = () => {
      const y = scrollY,
        h = innerHeight
      const diveStart = awardTop - h * 0.55
      const diveEnd = aboutTop - h * 1.85
      const lead = h * choreography.introScreens
      journey.fall = clamp((y - lead) / Math.max(diveStart - lead, 1))
      journey.depth = clamp((y - diveStart) / Math.max(1, diveEnd - diveStart))
      journey.portal = clamp((y - diveEnd) / (h * 1.35))
      const focus = y + 0.5 * h
      const index = tops.findLastIndex((top) => top <= focus)
      if (index >= 0) {
        const top = tops[index]
        const next = tops[index + 1] ?? max + 0.5 * h
        journey.route = index + clamp((focus - top) / Math.max(1, next - top))
      } else journey.route = 0
      journey.rise = clamp((y - diveEnd) / Math.max(1, max - diveEnd))
      journey.progress = clamp(y / max)
      const current = locations[index]?.id ?? (awardTop <= focus ? award.id : hero.id)
      const inExperience = current === 'education' && experienceTop <= focus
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
        clearTimeout(visit)
        visit = window.setTimeout(() => record('stops', '#' + menuTarget), 500)
      }
      const meter = String(Math.round((journey.depth - journey.rise) * 100)).padStart(3, '0') + ' M'
      if (reading && reading.value !== meter) reading.value = meter
      root.classList.toggle('scrolled', y > 50)
      root.classList.toggle('reading', index >= 0)
      progress.style.setProperty('--progress', String(journey.progress))
      if (animated) gauge.style.setProperty('--dive-progress', String(journey.fall))
      if (animated) {
        const phone = innerWidth <= 650 && h > 500
        const appear = clamp((journey.fall - (phone ? 0.19 : 0.17)) / 0.07)
        const leave = clamp((journey.fall - 0.36) / 0.09)
        note.style.opacity = String(appear * (1 - leave))
        if (appear > 0 && leave < 1) {
          note.style.setProperty('--trace', String(clamp((journey.fall - 0.17) / 0.102)))
          note.style.setProperty('--network', String(clamp((journey.fall - 0.259) / 0.066)))
          note.style.setProperty('--scatter', String(leave))
        }
        note.style.translate = '0 ' + (Math.min(y, 2 * h) - h) * (phone ? 1 : 0.79) + 'px'
        const faded = clamp((y / h) * (phone ? 3.6 : 1.55))
        hero.classList.toggle('faded', faded === 1)
        hero.style.opacity = String(1 - faded)
        hero.style.translate = phone ? '0 ' + faded * h * 0.23 + 'px' : ''
      }
    }
    const observer = new ResizeObserver(layout)
    observer.observe(document.body)
    sections.forEach((section) => observer.observe(section))
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', layout)
    layout()
    return () => {
      clearTimeout(visit)
      observer.disconnect()
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', layout)
      hero.classList.remove('faded')
      hero.style.opacity = ''
      hero.style.translate = ''
    }
  }, [animated, started])
}
