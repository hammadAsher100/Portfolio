import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { journey } from './journey'
import { motion } from '../config'

export function activate() {
  gsap.registerPlugin(ScrollTrigger)
  const lenis = new Lenis({
    lerp: motion.lerp,
    anchors: true,
    stopInertiaOnNavigate: true,
    prevent: () => !!document.querySelector('dialog[open]'),
  })
  const tick = (time: number) => {
    lenis.raf(time * 1000)
    journey.velocity += (Math.tanh(lenis.velocity / 65) - journey.velocity) * 0.12
  }
  gsap.ticker.add(tick)
  lenis.on('scroll', ScrollTrigger.update)
  const scope = gsap.context(() => {
    gsap.utils.toArray<HTMLElement>('.zone>div').forEach((target, index) => {
      gsap.fromTo(
        target,
        { opacity: 0.75, scale: 0.9 + index * 0.018, y: 44 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          ease: 'none',
          scrollTrigger: { trigger: target, start: 'top 94%', end: 'top 58%', scrub: true },
        },
      )
    })
    gsap.utils
      .toArray<HTMLElement>(
        '.chapter header,.timeline article,.skill-group,.rail,.biography,.contact-route',
      )
      .forEach((target) => {
        gsap.from(target, {
          opacity: 0.76,
          y: 36,
          ease: 'power1.out',
          scrollTrigger: { trigger: target, start: 'top 99%', end: 'top 77%', scrub: true },
        })
      })
    gsap.utils.toArray<HTMLElement>('.chapter h2').forEach((trigger) => {
      gsap.from(trigger.querySelectorAll('.word'), {
        yPercent: 42,
        opacity: 0.18,
        rotateX: 35,
        stagger: 0.13,
        ease: 'power2.out',
        scrollTrigger: { trigger, start: 'top 95%', end: 'top 60%', scrub: true },
      })
    })
    gsap.fromTo(
      '.timeline',
      { '--path': 0 },
      {
        '--path': 1,
        ease: 'none',
        scrollTrigger: { trigger: '.timeline', start: 'top 80%', end: 'bottom 70%', scrub: true },
      },
    )
  })
  const observer = new ResizeObserver(() => ScrollTrigger.refresh())
  observer.observe(document.body)
  const cursor = document.createElement('div')
  cursor.className = 'cursor'
  cursor.ariaHidden = 'true'
  document.body.append(cursor)
  const cta = document.querySelector<HTMLElement>('.magnetic')!
  let attracted = false
  const move = (e: PointerEvent) => {
    journey.pointerX = e.clientX / innerWidth - 0.5
    journey.pointerY = 0.5 - e.clientY / innerHeight
    if (e.pointerType !== 'mouse') return
    const target = (e.target as Element).closest('a,button,summary')
    const hit = e.target as Element
    cursor.dataset.label = hit.closest('.preview,.print')
      ? '＋'
      : hit.closest('.rail-track,.satellite')
        ? '↔'
        : hit.closest('a')
          ? '↗'
          : ''
    cursor.classList.toggle('over', !!target)
    cursor.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)'
    if (target === cta) {
      const r = cta.getBoundingClientRect()
      gsap.to(cta, {
        x: (e.clientX - r.x - r.width / 2) * 0.09,
        y: (e.clientY - r.y - r.height / 2) * 0.28,
        duration: 0.35,
        overwrite: true,
      })
      attracted = true
    } else if (attracted) {
      gsap.to(cta, { x: 0, y: 0, duration: 0.5, overwrite: true })
      attracted = false
    }
  }
  addEventListener('pointermove', move)
  return () => {
    removeEventListener('pointermove', move)
    cursor.remove()
    gsap.killTweensOf(cta)
    cta.style.transform = ''
    observer.disconnect()
    scope.revert()
    gsap.ticker.remove(tick)
    lenis.destroy()
  }
}
