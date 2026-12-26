import { Orbit } from './Orbit'
import { useRef, useState } from 'react'
import { profile as p } from '../data/profile'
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
export function Navigation() {
  const menu = useRef<HTMLDialogElement>(null)
  const audio = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  function toggleSound() {
    const track = audio.current
    if (!track) return
    if (playing) track.pause()
    else void track.play().catch(() => setPlaying(false))
  }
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
        <div className="links">
          {[p.nav[1], p.nav[5], p.nav[7]].map((n) => (
            <a key={n.href} href={n.href}>
              {n.label}
            </a>
          ))}
          <a href={p.resume.href} download>
            {p.resume.label}
            <Arrow />
          </a>
        </div>
        <div className="tools">
          {assets.sound && (
            <audio
              loop
              preload="none"
              ref={audio}
              src={assets.sound}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
            />
          )}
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
            Sound {playing ? 'on' : 'off'}
          </button>
          <button
            className="circle menu"
            aria-label="Toggle menu"
            aria-haspopup="dialog"
            aria-controls="navigation"
            onClick={() => menu.current?.showModal()}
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
        className="menu-panel"
        aria-label="Navigation"
        data-lenis-prevent
      >
        <button className="circle close" aria-label="Close menu" onClick={() => menu.current?.close()}>
          ×
        </button>
        <Orbit />
        {p.nav.map((n, i) => (
          <a href={n.href} key={n.href} onClick={() => menu.current?.close()}>
            <small aria-hidden>0{i + 1}</small>
            {n.label}
          </a>
        ))}
        <a href={p.resume.href} download>
          {p.resume.label} ↗
        </a>
      </dialog>
    </>
  )
}
export function Opening() {
  const h = p.hero
  return (
    <section id="hero">
      <div className="still" aria-hidden />
      <div className="identity">
        <p className="roles mono">
          <i />
          {h.roles[0]} <b>/</b> {h.roles[2]}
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
              {a.label}
              <Arrow />
            </a>
          ))}
        </div>
      </div>
      <div className="horizon mono">
        <a href="#descent" aria-label="Scroll down into the portfolio">
          <span className="circle">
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
        </span>
      </div>
    </section>
  )
}
