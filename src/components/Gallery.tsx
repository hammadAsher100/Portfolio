import { useReading } from '../hooks/useReading'
import { dimensions } from '../data/dimensions'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { projects } from '../data/projects'
import { profile } from '../data/profile'
import { Arrow } from './Opening'
import { Heading } from './Chapters'
import { Tags } from './Profile'

type Project = (typeof projects)[number]
function changeView(change: () => void) {
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.startViewTransition(() => flushSync(change))
  } else change()
}
function Panel({ project, open }: { project: Project; open?: (heading?: string) => void }) {
  const p = project
  return (
    <>
      <div className="copy">
        {p.badge && <span className="tag mono">{p.badge}</span>}
        <h3>{p.title}</h3>
        <h4>{p.subtitle}</h4>
        <p>{p.description}</p>
        <Tags items={p.tech} />
        <div className="row">
          {p.links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              title={l.title}
              aria-label={l.aria}
              className="action"
              target="_blank"
              rel="noreferrer"
            >
              {l.title}
              <Arrow />
            </a>
          ))}
        </div>
        {open && (
          <div className="row">
            {p.actions.map((name, i) => (
              <button className="action" key={name} onClick={() => open(i ? name : undefined)}>
                {name}
                <Arrow />
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

export function Gallery() {
  const [filter, setFilter] = useState('all')
  const [query, search] = useState('')
  const [selected, select] = useState<Project>()
  const dialog = useRef<HTMLDialogElement>(null!)
  const [command, setCommand] = useState('')
  const palette = useRef<HTMLDialogElement>(null!)
  const current = useReading('#projects > article', filter + ' ' + query)
  const id = (p: Project) => 'work-' + (projects.indexOf(p) + 1)
  const filtered = projects.filter(
    (p) =>
      (filter === 'all' || p.category === filter) &&
      [p.title, p.description, p.subtitle, p.category, ...p.tech, ...p.details]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        palette.current.showModal()
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])
  useEffect(() => {
    if (!matchMedia('(pointer:fine)').matches) return
    let cancelled = false
    let release: (() => void) | undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        void import('../lib/refraction')
          .then(({ refraction }) => {
            if (!cancelled && document.querySelector('.stage.live')) release = refraction()
          })
          .catch(() => {})
      },
      { rootMargin: '400px' },
    )
    // The cover can be visible while WebGL capability is still undecided.
    const watch = () => observer.observe(document.getElementById('projects')!)
    if (document.querySelector('.stage.live')) watch()
    else window.addEventListener('ocean-ready', watch, { once: true })
    return () => {
      cancelled = true
      window.removeEventListener('ocean-ready', watch)
      release?.()
      observer.disconnect()
    }
  }, [query, filter])
  function open(p: Project, heading?: string) {
    changeView(() => {
      select(p)
      dialog.current.showModal()
      dialog.current.scrollTop = 0
      if (heading)
        requestAnimationFrame(() =>
          document.getElementById('detail-' + heading)?.scrollIntoView({ block: 'center' }),
        )
    })
  }
  function close() {
    changeView(() => {
      dialog.current.close()
      select(undefined)
    })
  }
  function matches(name: string) {
    return name.toLowerCase().includes(command.toLowerCase())
  }
  return (
    <section className="chapter" id="projects">
      <Heading id="projects" />
      <div className="row toolbar">
        <div className="row filters">
          {profile.filters.map((f) => (
            <button key={f.value} aria-pressed={filter === f.value} onClick={() => setFilter(f.value)}>
              {f.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          placeholder={profile.search}
          aria-label={profile.search}
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </div>
      {!filtered.length && <p role="status">No matching projects</p>}
      {filtered.length > 1 && (
        <div className="work-index mono" role="navigation" aria-label="Project index">
          {filtered.map((p, i) => (
            <a
              href={'#' + id(p)}
              key={p.title}
              title={p.title}
              aria-label={String(i + 1).padStart(2, '0') + ' ' + p.title}
              aria-current={
                (filtered.some((item) => id(item) === current) ? id(p) === current : i === 0)
                  ? 'location'
                  : undefined
              }
            >
              {String(i + 1).padStart(2, '0')}
            </a>
          ))}
        </div>
      )}
      {filtered.map((p, i) => (
        <article className="project" id={id(p)} key={p.title} tabIndex={-1}>
          <div className="exhibit">
            <div className="mono">
              <span>
                {String(i + 1).padStart(2, '0')} / {String(filtered.length).padStart(2, '0')}
              </span>{' '}
              {p.category}
            </div>
            <button className="preview" aria-label={p.title} onClick={() => open(p)}>
              <img
                style={{
                  viewTransitionName: selected === p ? 'none' : 'preview-' + projects.indexOf(p),
                }}
                loading="lazy"
                {...p.image}
                {...dimensions[p.image.src]}
              />
            </button>
          </div>
          <Panel project={p} open={(heading) => open(p, heading)} />
        </article>
      ))}
      <dialog
        className="project-modal"
        data-lenis-prevent
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault()
          close()
        }}
        aria-label={selected?.title}
      >
        <button className="circle close" aria-label="Close project" onClick={close}>
          ×
        </button>
        {selected && (
          <>
            <div className="project">
              <img
                style={{ viewTransitionName: 'preview-' + projects.indexOf(selected) }}
                {...selected.image}
                {...dimensions[selected.image.src]}
              />
              <div>
                <span className="mono">
                  {selected.category} / {selected.subtitle}
                </span>
                <Panel project={selected} />
              </div>
            </div>
            <div className="case">
              {profile.detailLabels.map((title, i) => (
                <article key={title} id={'detail-' + title}>
                  <h4>{title}</h4>
                  <p>{selected.details[i]}</p>
                </article>
              ))}
            </div>
          </>
        )}
      </dialog>
      <button
        className="command mono"
        aria-label="Open portfolio search"
        aria-keyshortcuts="Control+k Meta+k"
        aria-haspopup="dialog"
        onClick={() => palette.current.showModal()}
      >
        Ctrl K
      </button>
      <dialog
        data-lenis-prevent
        className="palette"
        ref={palette}
        aria-label="Portfolio search"
        onClose={() => setCommand('')}
      >
        <button
          className="circle close"
          onClick={() => palette.current.close()}
          aria-label="Close search"
        >
          ×
        </button>
        <input
          autoFocus
          type="search"
          aria-label={profile.command}
          placeholder={profile.command}
          value={command}
          onChange={(e) => setCommand(e.target.value)}
        />
        {[...profile.nav, { label: profile.headings['tech-stack'].title, href: '#tech-stack' }]
          .filter(
            (n) =>
              matches(n.label) ||
              (n.href === '#skills' && profile.skills.some((s) => s.items.some(matches))),
          )
          .map((n) => (
            <a href={n.href} key={n.href} onClick={() => palette.current.close()}>
              {n.label}
            </a>
          ))}
        {projects
          .filter((p) => matches(p.title + ' ' + p.subtitle + ' ' + p.tech.join(' ')))
          .map((p) => (
            <button
              key={p.title}
              onClick={() => {
                palette.current.close()
                open(p)
              }}
            >
              {p.title}
            </button>
          ))}
      </dialog>
    </section>
  )
}
