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
  const link = document.querySelector<HTMLAnchorElement>('.surface-link')!
  function surface(event: MouseEvent) {
    if (event.ctrlKey || event.altKey || event.shiftKey || event.metaKey || event.button !== 0) return
    event.preventDefault()
    event.stopPropagation()
    const reset = () => {
      lenis.scrollTo(0, { immediate: true, force: true })
      history.replaceState(null, '', '#hero')
      document.querySelector<HTMLElement>('.wordmark')?.focus({ preventScroll: true })
    }
    if (document.startViewTransition) document.startViewTransition(reset)
    else reset()
  }
  function deep(event: Event) {
    event.preventDefault()
    lenis.scrollTo(document.getElementById('about')!.offsetTop - innerHeight * 1.85, {
      immediate: true,
      force: true,
    })
  }
  window.addEventListener('go-deep', deep)
  function replay(event: Event) {
    event.preventDefault()
    const end = document.getElementById('about')!.offsetTop
    lenis.scrollTo(end - innerHeight * 1.85, { immediate: true, force: true })
    lenis.scrollTo(end, { duration: 2.6, lerp: 0, easing: (t) => t * t * (3 - 2 * t) })
  }
  window.addEventListener('replay-portal', replay)
  link.addEventListener('click', surface)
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
      const copies = trigger.querySelectorAll('.echo-type')
      if (copies.length) {
        ScrollTrigger.create({
          trigger,
          start: 'top 98%',
          end: 'bottom 15%',
          onToggle(self) {
            trigger.classList.toggle('trailing', self.isActive)
            if (!self.isActive) return
            const speed = Math.min(1, Math.abs(self.getVelocity()) / 2000)
            trigger.style.setProperty('--slip', String(self.direction * (0.06 + 0.13 * speed)) + 'em')
          },
        })
      }
      gsap.from(trigger.querySelectorAll('.word'), {
        yPercent: 42,
        opacity: 0.18,
        rotateX: 35,
        stagger: 0.13,
        ease: 'power2.out',
        scrollTrigger: { trigger, start: 'top 95%', end: 'top 60%', scrub: true },
      })
    })

    gsap.utils
      .toArray<HTMLElement>('.skill-group .tags, .experience-list, #contact form')
      .forEach((group) => {
        gsap.from(group.children, {
          y: 20,
          opacity: 0.4,
          stagger: 0.045,
          duration: 0.58,
          ease: 'power3.out',
          scrollTrigger: { trigger: group, start: 'top 90%', once: true },
        })
      })
    gsap.fromTo(
      '.spirograph svg',
      { rotation: -55, scale: 0.78 },
      {
        rotation: 55,
        scale: 1,
        ease: 'none',
        scrollTrigger: { trigger: '#experience', start: 'top 90%', end: 'bottom 15%', scrub: 0.4 },
      },
    )
    const portrait = document.querySelector('.portrait-frame')!
    gsap.fromTo(
      portrait.querySelectorAll('.shutters i'),
      { scaleY: 1 },
      {
        scaleY: 0,
        duration: 0.87,
        ease: 'power3.inOut',
        stagger: { each: 0.05, from: 'center' },
        scrollTrigger: { trigger: portrait, start: 'top 92%', once: true },
      },
    )
    gsap.fromTo(
      '.scan',
      { clipPath: 'inset(0 0 0 0)' },
      {
        clipPath: 'inset(100% 0 0 0)',
        duration: 1.15,
        delay: 0.42,
        ease: 'power2.inOut',
        scrollTrigger: { trigger: portrait, start: 'top 92%', once: true },
      },
    )
    gsap.utils.toArray<HTMLElement>('.study-visual').forEach((visual) => {
      const layers = visual.querySelectorAll('.glass-layer')
      const strokes = visual.querySelectorAll('.sketch')
      const drawing = gsap.timeline({
        scrollTrigger: { trigger: visual, start: 'top 92%', end: 'center 62%', scrub: 0.35 },
      })
      drawing
        .from(layers, { y: 40, opacity: 0.12, duration: 0.7, stagger: 0.08 }, 0)
        .fromTo(
          strokes,
          { strokeDasharray: 1, strokeDashoffset: 1 },
          { strokeDashoffset: 0, ease: 'none', duration: 0.85, stagger: { amount: 0.35 } },
          0,
        )
        .from(visual.querySelector('.study-focus'), { opacity: 0.3, duration: 0.6 }, 0)
    })
    gsap.utils.toArray<HTMLElement>('.award-copy').forEach((award) => {
      const entry = gsap.timeline({ scrollTrigger: { trigger: award, start: 'top 92%', once: true } })
      entry
        .from(
          award.querySelector('.medal'),
          { rotationY: -100, scale: 0.6, duration: 1, ease: 'power3.out' },
          0,
        )
        .from(award.querySelectorAll('.leaf'), { opacity: 0, stagger: 0.04, duration: 0.38 }, 0.1)
        .from(
          award.querySelectorAll('h3,.organizer,.award-links'),
          { y: 18, opacity: 0.2, stagger: 0.11, duration: 0.65, ease: 'power3.out' },
          0.08,
        )
    })
    const statement = document.querySelector('.statement p')!
    gsap.fromTo(
      statement.querySelectorAll('span'),
      { color: '#869eae' },
      {
        color: (_, el) => (el.dataset.highlight ? '#73f0ee' : '#f4fbff'),
        duration: 3,
        stagger: 1,
        ease: 'none',
        scrollTrigger: { trigger: statement, start: 'top 82%', end: 'bottom 52%', scrub: 0.25 },
      },
    )
    gsap.utils.toArray<HTMLElement>('.metrics strong span').forEach((counter, index) => {
      const final = counter.textContent!
      const value = parseFloat(final)
      const decimals = final.includes('.') ? final.split('.')[1].length : 0
      const state = { amount: 0 }
      gsap.to(state, {
        amount: value,
        duration: 1.35,
        delay: index * 0.08,
        ease: 'power3.out',
        onUpdate: () => {
          counter.textContent = state.amount.toFixed(decimals) + (final.endsWith('+') ? '+' : '')
        },
        onComplete: () => {
          counter.textContent = final
        },
        scrollTrigger: { trigger: counter, start: 'top 93%', once: true },
      })
    })
    gsap.utils.toArray<HTMLElement>('.metrics, .levels, .timeline article').forEach((group) => {
      const metrics = group.classList.contains('metrics')
      const elements = group.querySelectorAll(metrics ? 'strong' : '.level i')
      if (!elements.length) return
      gsap.from(elements, {
        ...(metrics
          ? { yPercent: 45, opacity: 0, rotateX: -40 }
          : { scaleX: 0, transformOrigin: 'left' }),
        stagger: 0.09,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: { trigger: group, start: 'top 91%', once: true },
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
  // Collapsing stories change body height every frame. Refresh once after the transition.
  let refresh = 0
  const observer = new ResizeObserver(() => {
    clearTimeout(refresh)
    refresh = window.setTimeout(() => ScrollTrigger.refresh(), 120)
  })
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
    clearTimeout(refresh)
    observer.disconnect()
    scope.revert()
    document.querySelectorAll<HTMLElement>('.chapter h2').forEach((el) => {
      el.classList.remove('trailing')
      el.style.removeProperty('--slip')
    })
    document.querySelectorAll<HTMLElement>('.metrics strong').forEach((el) => {
      if (el.firstElementChild) el.firstElementChild.textContent = el.getAttribute('aria-label')
    })
    gsap.ticker.remove(tick)
    link.removeEventListener('click', surface)
    window.removeEventListener('replay-portal', replay)
    window.removeEventListener('go-deep', deep)
    lenis.destroy()
  }
}
