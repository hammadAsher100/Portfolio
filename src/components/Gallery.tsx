import { ProjectIntro } from './ProjectIntro'
import { WhalePass } from './OceanLife'
import { useMotion } from '../hooks/useMotion'
import { preview } from '../lib/preview'
import { useReading } from '../hooks/useReading'
import { dimensions } from '../data/dimensions'
import { useEffect, useRef, useState, useImperativeHandle, type Ref } from 'react'
import { flushSync } from 'react-dom'
import { projects } from '../data/projects'
import { profile } from '../data/profile'
import { Arrow, chapterLinks } from './Opening'
import { Heading } from './Chapters'
import { Tags } from './Profile'
import { Terminal } from './Terminal'
import { useEngineering } from '../lib/voyage'
import { ViewSwitch } from './DiveLog'
import { ProjectLab, architecture } from './ProjectLab'
import { CaseOptions, ProjectLink, projectHash } from './ProjectTools'

type Project = (typeof projects)[number]
function categoryLabel(project: Project) {
  return project.category === 'medical' ? 'Medical AI' : project.category
}
function changeView(change: () => void, portal?: 'enter' | 'exit') {
  if (document.startViewTransition && !document.documentElement.classList.contains('paused')) {
    const root = document.documentElement
    if (portal) root.dataset.portal = portal
    const transition = document.startViewTransition(() => flushSync(change))
    if (portal)
      void transition.finished.then(() => {
        if (root.dataset.portal === portal) delete root.dataset.portal
      })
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

export type GalleryControls = { open: (p: Project) => void }
export function Gallery({ ref }: { ref: Ref<GalleryControls> }) {
  const moving = useMotion()
  const engineering = useEngineering()
  const [filter, setFilter] = useState('all')
  const [grid, setGrid] = useState(true)
  const [query, search] = useState('')
  const [selected, select] = useState<Project>()
  const dialog = useRef<HTMLDialogElement>(null!)
  const [terminal, setTerminal] = useState(false)
  const [command, setCommand] = useState('')
  const palette = useRef<HTMLDialogElement>(null!)
  const current = useReading('#projects > article', String(grid) + filter + ' ' + query)
  const id = (p: Project) => 'work-' + (projects.indexOf(p) + 1)
  const filtered = projects.filter(
    (p) =>
      (filter === 'all' || p.category === filter || (filter === 'ai' && p.category === 'medical')) &&
      [p.title, p.description, p.subtitle, categoryLabel(p), ...p.tech, ...p.details]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  )
  const sequence = selected && filtered.includes(selected) ? filtered : projects
  const position = selected ? sequence.indexOf(selected) : 0
  function advance(direction: number) {
    const next = sequence[(position + direction + sequence.length) % sequence.length]
    changeView(() => {
      history.replaceState(history.state, '', projectHash(next))
      select(next)
      dialog.current.scrollTop = 0
    })
  }
  useEffect(() => {
    // A fragment works at the root Worker URL and the Pages subdirectory.
    function restore() {
      const project = projects.find((p) => projectHash(p) === location.hash)
      select(project)
      if (project) {
        if (!dialog.current.open) dialog.current.showModal()
        dialog.current.scrollTop = 0
      } else if (dialog.current.open) dialog.current.close()
    }
    restore()
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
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

    function launch() {
      setTerminal(true)
      palette.current.showModal()
    }
    window.addEventListener('open-terminal', launch)
    window.addEventListener('keydown', shortcut)
    return () => {
      window.removeEventListener('keydown', shortcut)
      window.removeEventListener('open-terminal', launch)
    }
  }, [])
  useEffect(() => {
    if (
      engineering ||
      !moving ||
      !matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches
    )
      return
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
  }, [query, filter, moving, engineering])
  useImperativeHandle(ref, () => ({ open }))
  function open(p: Project, heading?: string) {
    const button = document.activeElement?.closest('.artwork')
    const rect = button?.getBoundingClientRect()
    document.documentElement.style.setProperty(
      '--portal-origin',
      rect ? rect.x + rect.width / 2 + 'px ' + (rect.y + rect.height / 2) + 'px' : '50% 50%',
    )
    changeView(() => {
      history.pushState({ caseStudy: true }, '', projectHash(p))
      select(p)
      dialog.current.showModal()
      dialog.current.scrollTop = 0
      if (heading)
        requestAnimationFrame(() =>
          document
            .getElementById(heading === 'Architecture' ? 'project-flow' : 'detail-' + heading)
            ?.scrollIntoView({ block: 'center' }),
        )
    }, 'enter')
  }
  function close() {
    changeView(() => {
      dialog.current.close()
      select(undefined)
      if (history.state?.caseStudy) history.back()
      else {
        history.replaceState(null, '', '#projects')
        document.getElementById('projects')?.scrollIntoView()
      }
    }, 'exit')
  }
  function matches(name: string) {
    return name.toLowerCase().includes(command.toLowerCase())
  }
  return (
    <section className="chapter" id="projects" data-layout={grid ? 'gallery' : 'details'}>
      <WhalePass openProject={open} />
      <Heading id="projects" />
      <div className="inspect">
        <ViewSwitch />
        {engineering && <span>Inspect a preview to trace the architecture. Open it for details.</span>}
      </div>
      <div className="row toolbar">
        <div className="row filters" role="group" aria-label="Filter projects">
          {profile.filters.map((f) => (
            <button
              key={f.value}
              aria-pressed={filter === f.value}
              onClick={() => changeView(() => setFilter(f.value))}
            >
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
      <div className="gallery-options">
        <div className="result-count mono" role="status">
          {filtered.length === 0
            ? 'No matching projects'
            : filtered.length + ' ' + (filtered.length === 1 ? 'project' : 'projects')}
          {(filter !== 'all' || query) && (
            <button
              onClick={() => {
                search('')
                setFilter('all')
              }}
            >
              Clear filters ×
            </button>
          )}
        </div>
        <button className="flagship-link" onClick={() => open(projects[0])} aria-haspopup="dialog">
          View flagship project <Arrow />
        </button>
        <div className="layout-switch" role="group" aria-label="Project layout">
          {['Gallery', 'Details'].map((label, index) => (
            <button
              key={label}
              aria-pressed={grid === (index === 0)}
              onClick={() => changeView(() => setGrid(index === 0))}
            >
              <svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden>
                <path
                  d={
                    index === 0
                      ? 'M1 1H7V7H1ZM9 1H15V7H9ZM1 9H7V15H1ZM9 9H15V15H9Z'
                      : 'M1 1H15V4H1ZM1 6.5H15V9.5H1ZM1 12H15V15H1Z'
                  }
                />
              </svg>
              {label}
            </button>
          ))}
        </div>
      </div>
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
        <article className="project" data-category={p.category} id={id(p)} key={p.title} tabIndex={-1}>
          <div className="exhibit">
            <div className="mono">
              <span>
                {String(i + 1).padStart(2, '0')} / {String(filtered.length).padStart(2, '0')}
              </span>{' '}
              {categoryLabel(p)}
              {grid && p.id === 'medimind' && ' · Flagship'}
            </div>
            <button
              className="artwork"
              onPointerMove={
                engineering && moving
                  ? (e) => {
                      if (e.pointerType !== 'mouse') return
                      const el = e.currentTarget,
                        rect = el.getBoundingClientRect()
                      el.style.setProperty('--scan-x', e.clientX - rect.left + 'px')
                      el.style.setProperty('--scan-y', e.clientY - rect.top + 'px')
                    }
                  : undefined
              }
              aria-label={p.title}
              aria-haspopup="dialog"
              onClick={() => open(p)}
            >
              <span
                className="preview"
                style={
                  {
                    '--fit': (dimensions[p.image.src].width / dimensions[p.image.src].height) * 48 + '%',
                  } as React.CSSProperties
                }
              >
                <img
                  style={{
                    viewTransitionName: selected === p ? 'none' : 'preview-' + p.id,
                  }}
                  loading="lazy"
                  {...p.image}
                  {...preview(p.image.src)}
                  {...dimensions[p.image.src]}
                />
              </span>
              {engineering && (
                <span aria-hidden className="blueprint">
                  {architecture(p).map((name, i) => (
                    <span key={name}>
                      <b>{String(i + 1).padStart(2, '0')}</b>
                      {name}
                    </span>
                  ))}
                </span>
              )}
              {grid && (
                <span className="enlarge" aria-hidden>
                  <Arrow />
                </span>
              )}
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
        onKeyDown={(event) => {
          if ((event.target as Element).closest('input,textarea,select')) return
          if (sequence.length > 1 && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
            event.preventDefault()
            advance(event.key === 'ArrowRight' ? 1 : -1)
          }
        }}
      >
        <div className="case-nav">
          <span className="mono" aria-live="polite">
            {String(position + 1).padStart(2, '0')} / {String(sequence.length).padStart(2, '0')}{' '}
            <span>{selected?.title}</span>
          </span>
          {selected && <ProjectLink key={selected.id} project={selected} />}
          {sequence.length > 1 && (
            <>
              <button className="circle" aria-label="Previous project" onClick={() => advance(-1)}>
                ←
              </button>
              <button className="circle" aria-label="Next project" onClick={() => advance(1)}>
                →
              </button>
            </>
          )}
          <button className="circle close" aria-label="Close project" onClick={close}>
            ×
          </button>
        </div>
        {selected && (
          <>
            <div className="project" key={selected.title}>
              <div
                className={selected.id === 'medimind' ? 'clinical-scan' : 'project-image'}
                style={{ viewTransitionName: 'preview-' + selected.id }}
              >
                <img
                  {...selected.image}
                  {...preview(selected.image.src, 'full')}
                  {...dimensions[selected.image.src]}
                />
                <ProjectIntro id={selected.id} />
              </div>
              <div>
                <span className="mono">{categoryLabel(selected)}</span>
                <Panel project={selected} />
                <button
                  className="action"
                  onClick={() => {
                    const first = dialog.current.querySelector<HTMLElement>('.lab input, .lab button')
                    first?.focus({ preventScroll: true })
                    document.getElementById('lab')?.scrollIntoView({ block: 'start' })
                  }}
                >
                  Try interactive demo <Arrow down />
                </button>
              </div>
            </div>
            <CaseOptions project={selected} key={'tools-' + selected.id} />
            <ProjectLab project={selected} key={'lab-' + selected.title} />
            <div className="case" key={'details-' + selected.title}>
              {profile.detailLabels.map((title, i) => (
                <article key={title} id={'detail-' + title}>
                  <span className="mono" aria-hidden>
                    0{i + 1}
                  </span>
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
        onClose={() => {
          setCommand('')
          setTerminal(false)
        }}
      >
        <button
          className="circle close"
          onClick={() => palette.current.close()}
          aria-label="Close search"
        >
          ×
        </button>
        <div className="modebar">
          <button aria-pressed={!terminal} onClick={() => setTerminal(false)}>
            Search
          </button>
          <button aria-pressed={terminal} onClick={() => setTerminal(true)}>
            Terminal
          </button>
        </div>
        {terminal ? (
          <Terminal close={() => palette.current.close()} />
        ) : (
          <>
            <input
              autoFocus
              type="search"
              aria-label={profile.command}
              placeholder={profile.command}
              value={command}
              onChange={(e) => setCommand(e.target.value)}
            />
            {chapterLinks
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
          </>
        )}
      </dialog>
    </section>
  )
}
