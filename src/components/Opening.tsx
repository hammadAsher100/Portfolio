import { useMotion, toggleMotion } from '../hooks/useMotion'
import { preview } from '../lib/preview'
import { projects } from '../data/projects'
import { Orbit } from './Orbit'
import { useEffect, useRef, useState } from 'react'
import { profile as p } from '../data/profile'
import { useSound } from '../hooks/useSound'
import { assets } from '../config'

export function Arrow({ down = false }: { down?: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
    >
      <path d={down ? 'M12 2v19m-7-7 7 7 7-7' : 'M5 19 19 5M5 5h14v14'} />
    </svg>
  )
}
export const chapterLinks = [
  ...p.nav.slice(0, 3),
  { label: 'Experience', href: '#experience' },
  ...p.nav.slice(3, 7),
  { label: 'Tech Stack', href: '#tech-stack' },
  p.nav[7],
]
function RollingLabel({ text }: { text: string }) {
  return (
    <span className="rolling">
      <span>{text}</span>
      <span aria-hidden>{text}</span>
    </span>
  )
}
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Karachi',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

function Sky() {
  const [mode, choose] = useState(() => {
    try {
      return localStorage.getItem('sky') || 'Auto'
    } catch {
      return 'Auto'
    }
  })
  useEffect(() => {
    function paint() {
      const hour = Number(clock.format(new Date()).slice(0, 2))
      document.documentElement.dataset.sky =
        mode === 'Auto'
          ? hour < 6 || hour >= 19
            ? 'Night'
            : hour < 8 || hour >= 17
              ? 'Dusk'
              : 'Day'
          : mode
    }
    paint()
    const timer = setInterval(paint, 60000)
    return () => clearInterval(timer)
  }, [mode])
  return (
    <label className="sky-pick">
      Karachi light{' '}
      <select
        aria-label="Karachi light"
        value={mode}
        onChange={(e) => {
          choose(e.target.value)
          try {
            localStorage.setItem('sky', e.target.value)
          } catch {
            /* Session only. */
          }
        }}
      >
        {['Auto', 'Day', 'Dusk', 'Night'].map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    </label>
  )
}
function LocalTime() {
  const [now, setNow] = useState(() => clock.format(new Date()))
  useEffect(() => {
    const id = window.setInterval(() => setNow(clock.format(new Date())), 10000)
    return () => clearInterval(id)
  }, [])
  return (
    <time className="local-time" dateTime={now}>
      {now} PKT
    </time>
  )
}

function NavigationLinks() {
  const links = useRef<HTMLDivElement>(null!)
  const indicator = useRef<HTMLSpanElement>(null!)
  function point(link: HTMLAnchorElement | null) {
    const marker = indicator.current
    const active = link ?? links.current.querySelector<HTMLAnchorElement>('[aria-current]')
    marker.style.opacity = active ? '1' : '0'
    if (!active) return
    marker.style.width = active.offsetWidth + 'px'
    marker.style.transform = 'translateX(' + active.offsetLeft + 'px)'
  }
  useEffect(() => {
    const observer = new MutationObserver(() => point(null))
    observer.observe(links.current, {
      attributes: true,
      subtree: true,
      attributeFilter: ['aria-current'],
    })
    const resize = new ResizeObserver(() => point(null))
    resize.observe(links.current)
    return () => {
      observer.disconnect()
      resize.disconnect()
    }
  }, [])
  return (
    <div ref={links} className="links" onPointerLeave={() => point(null)} onBlur={() => point(null)}>
      <span ref={indicator} className="link-indicator" aria-hidden />
      {[p.nav[1], p.nav[5], p.nav[7], p.resume].map((n) => (
        <a
          key={n.href}
          href={n.href}
          download={n === p.resume}
          onPointerEnter={(event) => point(event.currentTarget)}
          onFocus={(event) => point(event.currentTarget)}
        >
          <RollingLabel text={n.label} />
          {n === p.resume && <Arrow />}
        </a>
      ))}
    </div>
  )
}

const depths = ['Sky', '↓ 10 m', '100 m', '↑ 85 m', '70 m', '60 m', '45 m', '30 m', '15 m', 'Surface']
function Sonar({
  route,
  menu,
}: {
  route: typeof chapterLinks
  menu: React.RefObject<HTMLDialogElement | null>
}) {
  const [active, point] = useState(() =>
    Math.max(
      0,
      route.findIndex((n) => n.href === location.hash),
    ),
  )
  useEffect(() => {
    const root = menu.current!
    function track(e: Event) {
      const link = (e.target as Element).closest('.route-list a')
      if (link) point(route.findIndex((n) => n.href === link.getAttribute('href')))
    }
    root.addEventListener('focusin', track)
    root.addEventListener('pointerover', track)
    return () => {
      root.removeEventListener('focusin', track)
      root.removeEventListener('pointerover', track)
    }
  }, [route, menu])
  return (
    <div className="sonar-panel">
      <div className="sonar-dial">
        <div className="bearing" aria-hidden />
        <div className="sweep" aria-hidden />
        {route.map(({ href, label }, i) => {
          const angle = (i / 10 - 0.25) * Math.PI * 2,
            r = i % 2 ? 30 : 41
          return (
            <button
              key={href}
              className="blip"
              aria-label={'Go to ' + label}
              data-active={active === i}
              style={{ left: 50 + r * Math.cos(angle) + '%', top: 50 + r * Math.sin(angle) + '%' }}
              onPointerEnter={() => point(i)}
              onFocus={() => point(i)}
              onClick={() =>
                menu.current
                  ?.querySelector<HTMLAnchorElement>('.route-list a[href="' + href + '"]')
                  ?.click()
              }
            >
              {String(i + 1).padStart(2, '0')}
            </button>
          )
        })}
        <span className="crosshair" aria-hidden>
          +
        </span>
      </div>
      <div className="sonar-reading">
        <span className="mono">Sonar / {String(active + 1).padStart(2, '0')}</span>
        <strong>{route[active]?.label}</strong>
        <span>{depths[active]}</span>
      </div>
    </div>
  )
}
export function Navigation() {
  const moving = useMotion()
  const [map, setMap] = useState(false)
  const route = [
    '#hero',
    '#achievements',
    '#about',
    '#projects',
    '#education',
    '#experience',
    '#certificates',
    '#skills',
    '#tech-stack',
    '#contact',
  ]
  const destinations = map ? route.map((id) => chapterLinks.find((n) => n.href === id)!) : chapterLinks
  const menu = useRef<HTMLDialogElement>(null)
  const { playing, toggleSound, error } = useSound()
  return (
    <>
      <a className="skip" href={p.skip.href}>
        {p.skip.label}
      </a>
      <nav aria-label="Main">
        <a className="wordmark" href={p.logo.href} aria-label={p.logo.label}>
          <svg viewBox="0 0 86 32" fill="none" stroke="currentColor" strokeWidth="5" aria-hidden>
            <path d="M3 29V5L15 20 27 5V29M35 3V29M35 16H53M53 3V29M59 29 71 4 83 29" />
            <path stroke="var(--accent)" d="M67 24h8" />
          </svg>
        </a>
        <NavigationLinks />
        <div className="tools">
          <button
            className="motion-switch circle"
            type="button"
            title={moving ? 'Pause animation' : 'Resume animation'}
            aria-label={moving ? 'Pause animation' : 'Resume animation'}
            onClick={toggleMotion}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
              <path d={moving ? 'M3 2h3v12H3zm7 0h3v12h-3z' : 'M4 2L14 8L4 14Z'} />
            </svg>
          </button>
          <button
            className="sound mono"
            onClick={toggleSound}
            disabled={!assets.sound}
            aria-pressed={playing}
            title={assets.sound ? 'Toggle sound' : 'No audio track available'}
          >
            <span className="bars" aria-hidden>
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
            {error ? 'Retry sound' : playing ? 'Sound on' : 'Sound off'}
          </button>
          <button
            className="circle menu"
            aria-label="Toggle menu"
            aria-haspopup="dialog"
            aria-controls="navigation"
            onClick={() => {
              menu.current?.showModal()
              menu.current?.scrollTo(0, 0)
            }}
          >
            <i />
            <i />
          </button>
        </div>
        <div className="progress" />
      </nav>
      <dialog
        id="navigation"
        ref={menu}
        className={map ? 'menu-panel mapped' : 'menu-panel'}
        aria-label="Navigation"
        data-lenis-prevent
      >
        <button className="circle close" aria-label="Close menu" onClick={() => menu.current?.close()}>
          ×
        </button>
        {!map && <Orbit />}
        <div className="modebar">
          <button aria-pressed={!map} onClick={() => setMap(false)}>
            Index
          </button>
          <button aria-pressed={map} onClick={() => setMap(true)}>
            Dive map
          </button>
        </div>
        {map && <Sonar route={destinations} menu={menu} />}
        <div className="route-list">
          {destinations.map((n, i) => (
            <a
              href={n.href}
              key={n.href}
              style={{ animationDelay: i * 18 + 'ms' }}
              onClick={() => menu.current?.close()}
            >
              <span className="marker" aria-hidden />
              <small aria-hidden>{String(i + 1).padStart(2, '0')}</small>
              <RollingLabel text={n.label} />
              {map && <small>{depths[i]} </small>}
            </a>
          ))}
        </div>
        <div className="menu-tools">
          <button
            onClick={() => {
              menu.current?.close()
              window.dispatchEvent(new Event('open-terminal'))
            }}
          >
            ›_ Terminal
          </button>
          <Sky />
          <a href={p.resume.href} download>
            {p.resume.label} ↗
          </a>
        </div>
      </dialog>
    </>
  )
}
type ProjectOpener = { openProject: (project: (typeof projects)[number]) => void }
function FeaturedWork({ openProject }: ProjectOpener) {
  const [index, setIndex] = useState(0)
  const project = projects[index]
  return (
    <div className="featured-work">
      <button className="featured-link" aria-haspopup="dialog" onClick={() => openProject(project)}>
        <span className="feature-thumb">
          <img
            key={project.image.src}
            src={project.image.src}
            {...preview(project.image.src, 'thumb')}
            alt=""
            loading="lazy"
          />
        </span>
        <span className="feature-title">
          <span className="mono">
            Selected work{' '}
            <b>
              {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
            </b>
          </span>
          <span className="feature-name" aria-live="polite">
            <span key={project.title}>{project.title.split(' — ')[0]}</span>
          </span>
        </span>
      </button>
      <button
        className="cycle circle"
        aria-label="Show next featured project"
        onClick={() => setIndex((index + 1) % projects.length)}
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden
        >
          <path d="M2 10h16m-7-7 7 7-7 7" />
        </svg>
      </button>
    </div>
  )
}
export function Opening({ openProject }: ProjectOpener) {
  const moving = useMotion()
  const h = p.hero
  return (
    <section id="hero">
      <div className="still" aria-hidden />
      <div className="identity">
        <p className="roles mono">
          <i />
          {h.student} <b>/</b> AI &amp; ML
        </p>
        <h1 aria-label={h.name.join(' ')}>
          {h.name
            .join(' ')
            .split(' ')
            .map((word) => (
              <span key={word}>{word}</span>
            ))}
        </h1>
        <div className="hero-links">
          {[h.actions[1], h.actions[0]].map((a) => (
            <a href={a.href} key={a.href}>
              <RollingLabel text={a.label} />
              <Arrow />
            </a>
          ))}
        </div>
      </div>
      <div className="horizon mono">
        <a href={moving ? '#descent' : '#achievements'} aria-label="Scroll down into the portfolio">
          <span className="circle">
            <svg className="dive-ring" viewBox="0 0 50 50" aria-hidden>
              <circle cx="25" cy="25" r="24" fill="none" stroke="currentColor" pathLength="1" />
            </svg>
            <Arrow down />
          </span>
          {h.scroll.label}
        </a>
        <span className="location">
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" aria-hidden>
            <circle cx="12" cy="12" r="9" />
            <ellipse cx="12" cy="12" rx="4" ry="9" />
            <path d="M3 12H21" />
          </svg>
          {h.location}
          <LocalTime />
        </span>
        <FeaturedWork openProject={openProject} />
      </div>
    </section>
  )
}
