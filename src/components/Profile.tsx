import { DiveLog } from './DiveLog'
import { StarReturn } from './StarReturn'
import { preview } from '../lib/preview'
import { StudyArt } from './StudyArt'
import { Experience } from './Experience'
import { Activity } from './Activity'
import { useState, useRef } from 'react'
import { projects, projectById, skillExamples as examples } from '../data/projects'
import { useReading } from '../hooks/useReading'
import { profile as p } from '../data/profile'
import { Heading } from './Chapters'
import { Arrow } from './Opening'

export function Tags({ items }: { items: readonly string[] }) {
  return (
    <div className="tags">
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </div>
  )
}
function Socials({ footer = false }) {
  return (
    <div className="row social">
      {(footer ? p.footer.social : p.hero.social).map((link) => (
        <a
          key={link.href}
          href={link.href}
          target="_blank"
          rel="noreferrer"
          aria-label={link.title ? link.title + ' ' + link.aria : link.aria}
        >
          {link.title || link.aria}
          <Arrow />
        </a>
      ))}
    </div>
  )
}
function Statement() {
  const line =
    'I build software that helps people spot problems in data. In MediMind, I show what influenced an image classifier. In Tartarus, I use AI agents to challenge each other’s explanations for unusual sensor readings.'
  return (
    <div className="statement">
      <p>
        {line.split(' ').map((word, i) => (
          <span
            key={i}
            data-highlight={['MediMind,', 'Tartarus,', 'AI', 'agents'].includes(word) || undefined}
          >
            {word}{' '}
          </span>
        ))}
      </p>
    </div>
  )
}
function ProfileCode() {
  const h = p.hero
  const lines = h.code.split('\n')
  return (
    <div className="profile-source">
      <pre aria-label={h.file} tabIndex={0}>
        <code>
          {lines.map((line, i) => (
            <span className="python-line" key={i} style={{ animationDelay: i * 26 + 'ms' }}>
              {line.split(/("[^"]*"|'[^']*'|#.*|\b(?:class|def|self|print)\b)/g).map((token, j) =>
                j % 2 ? (
                  <span
                    key={j}
                    className={
                      /^['"]/.test(token) ? 'literal' : token.startsWith('#') ? 'comment' : 'keyword'
                    }
                  >
                    {token}
                  </span>
                ) : (
                  token
                ),
              )}
              {i < lines.length - 1 ? '\n' : ''}
            </span>
          ))}
        </code>
      </pre>
      <Tags items={h.snippets} />
    </div>
  )
}
function Biography() {
  const cv = useRef<HTMLDialogElement>(null!)
  const { hero: h } = p
  const [code, setCode] = useState(false)
  return (
    <div className="split biography">
      <div className="portrait-column">
        <figure className="portrait-frame">
          <img className="portrait" loading="lazy" {...h.portrait} {...preview(h.portrait.src)} />
          <div className="shutters" aria-hidden>
            {Array.from({ length: 10 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
          <div className="scan" aria-hidden>
            <svg
              viewBox="0 0 100 120"
              preserveAspectRatio="none"
              fill="none"
              stroke="currentColor"
              strokeWidth=".18"
            >
              {Array.from({ length: 14 }, (_, i) => (
                <path
                  key={i}
                  d={
                    'M0 ' +
                    i * 10 +
                    'q50 -19 100 0 M' +
                    i * 9 +
                    ' 0q-22 60 0 120 M0 ' +
                    i * 16 +
                    'l100 -120'
                  }
                />
              ))}
            </svg>
          </div>
          <figcaption className="mono">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden
            >
              <path d="M12 22C9 18 4 13 4 9a8 8 0 0116 0c0 4-5 9-8 13Z" />
              <circle cx="12" cy="9" r="2.8" />
            </svg>
            {h.location}
          </figcaption>
        </figure>
        <Socials />
      </div>
      <div className="bio-panel">
        <div role="group" aria-label="About me view" className="bio-switch">
          <button aria-pressed={!code} aria-controls="intro" onClick={() => setCode(false)}>
            Profile
          </button>
          <button aria-pressed={code} aria-controls="source" onClick={() => setCode(true)}>
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.6"
              fill="none"
              aria-hidden
            >
              <path d="m7 6-6 6 6 6m10-12 6 6-6 6M14 2l-4 20" />
            </svg>
            {h.file}
          </button>
        </div>
        <div id="intro" hidden={code}>
          <span className="mono bio-greeting">{h.greeting} Hammad Asher</span>
          <h3>{h.student}</h3>
          <p>{h.intro}</p>
          <Tags items={h.roles} />
          <div className="row bio-actions">
            {h.actions.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="action"
                download={link.href === p.resume.href}
              >
                {link.label}
                <Arrow />
              </a>
            ))}
            <button className="action" onClick={() => cv.current.showModal()}>
              Preview résumé <Arrow />
            </button>
            <dialog ref={cv} className="cv" aria-label="Résumé preview" data-lenis-prevent>
              <button
                className="circle close"
                aria-label="Close résumé"
                onClick={() => cv.current.close()}
              >
                ×
              </button>
              <span className="mono">Résumé highlights</span>
              <h3>{h.name.join(' ')}</h3>
              <p>
                {h.student} · {h.location}
              </p>
              {p.education.map((ed) => (
                <div key={ed.degree}>
                  <h4>{ed.degree}</h4>
                  <p>
                    {ed.name} · {ed.date}
                  </p>
                </div>
              ))}
              <h4>Selected work</h4>
              {projects.slice(0, 3).map((project) => (
                <p key={project.title}>{project.title}</p>
              ))}
              <div className="row">
                <a className="action" href={p.resume.href} target="_blank" rel="noreferrer">
                  Full PDF <Arrow />
                </a>
                <a className="action" href={p.resume.href} download>
                  Download <Arrow down />
                </a>
              </div>
            </dialog>
            <button
              className="action"
              onClick={() => window.open(p.resume.href, '_blank', 'noopener,noreferrer')}
            >
              {h.print}
              <Arrow />
            </button>
          </div>
        </div>
        <div id="source" hidden={!code}>
          <ProfileCode />
        </div>
      </div>
    </div>
  )
}
export function Profile() {
  const { hero: h, about: a } = p
  return (
    <section className="chapter" id="about">
      <Heading id="about" />
      <Biography />
      <Statement />
      <div className="metrics">
        {h.proof.map((fact) => {
          const [amount, ...words] = fact.split(' ')
          return (
            <div key={fact}>
              <strong role="img" aria-label={amount}>
                <span aria-hidden>{amount}</span>
              </strong>{' '}
              <span className="mono">{words.join(' ')}</span>
            </div>
          )
        })}
      </div>
      <Activity />
      <div className="profile-notes split">
        <div>
          <h4>Background</h4>
          {a.bio.map((b) => (
            <p key={b}>{b}</p>
          ))}
          <Tags items={a.stats} />
          <dl>
            {a.info.map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h4>{a.learning}</h4>
          <Tags items={a.tags} />
          <h4>{a.beyond}</h4>
          <ul>
            {a.facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
export function Education({
  openProject,
}: {
  openProject: (project: (typeof projects)[number]) => void
}) {
  return (
    <section className="chapter" id="education">
      <Heading id="education" />
      <div className="timeline">
        {p.education.map((entry, i) => {
          const example = projectById(i === 0 ? 'medimind' : 'bank')
          return (
            <article key={entry.name} className="study">
              <div className="study-visual">
                <StudyArt university={i === 0} />
              </div>
              <div className="study-info">
                <div className="study-date mono">
                  <span>{entry.date}</span>
                  <span>{entry.badge}</span>
                </div>
                <h3>{entry.name}</h3>
                <h4>{entry.degree}</h4>
                {entry.percent && (
                  <>
                    <div className="grade">
                      <span>{entry.gpa.join(' · ')}</span>
                      <div className="level">
                        <i style={{ width: entry.percent + '%' }} />
                      </div>
                    </div>
                    <p className="subjects">
                      <strong>{entry.courses[0]}</strong> {entry.courses[1]}
                    </p>
                  </>
                )}
                <Tags items={entry.tags} />
                {i === 1 && (
                  <a
                    className="action diploma"
                    href="certificates/SMIT_certificate.jpg"
                    target="_blank"
                    rel="noreferrer"
                  >
                    View SMIT certificate <Arrow />
                  </a>
                )}
                <button
                  className="action study-project"
                  aria-haspopup="dialog"
                  onClick={() => openProject(example)}
                >
                  <span className="mono">Related project</span>
                  {example.title}
                  <Arrow />
                </button>
              </div>
            </article>
          )
        })}
      </div>
      <Experience />
    </section>
  )
}
function Constellation({ current }: { current: string }) {
  const [preview, setPreview] = useState<number>()
  const active =
    preview ??
    Math.max(
      0,
      p.skills.findIndex((_, i) => current === 'skill-' + i),
    )
  return (
    <div className="constellation" role="navigation" aria-label="Explore skills">
      <div className="star-map">
        <div
          className="bearing"
          style={{ rotate: (active * 360) / p.skills.length + 'deg' }}
          aria-hidden
        >
          <i />
        </div>
        <div className="crystal" aria-hidden="true">
          {Array.from({ length: 8 }, (_, i) => (
            <i
              key={i}
              style={{
                transform:
                  'rotateY(' +
                  90 * (i % 4) +
                  'deg) translateZ(13.5cqw) rotateX(' +
                  (i < 4 ? 30 : 150) +
                  'deg)',
              }}
            />
          ))}
        </div>
        {p.skills.map(({ title }, i) => {
          const angle = (2 * Math.PI * i) / p.skills.length - Math.PI / 2
          return (
            <a
              key={title}
              href={'#skill-' + i}
              title={title}
              onPointerEnter={() => setPreview(i)}
              onPointerLeave={() => setPreview(undefined)}
              onFocus={() => setPreview(i)}
              onBlur={() => setPreview(undefined)}
              onClick={() => setPreview(undefined)}
              aria-label={String(i + 1).padStart(2, '0') + ' ' + title}
              aria-current={(current || 'skill-0') === 'skill-' + i ? 'location' : undefined}
              className="mono"
              style={{ left: 50 + Math.cos(angle) * 50 + '%', top: 50 + Math.sin(angle) * 50 + '%' }}
            >
              {String(i + 1).padStart(2, '0')}
            </a>
          )
        })}
      </div>
      <span key={active} className="skill-caption" aria-hidden="true">
        {p.skills[active].title}
        <small className="mono">{p.skills[active].items.length} skills</small>
      </span>
    </div>
  )
}
export function Skills({ openProject }: { openProject: (project: (typeof projects)[number]) => void }) {
  const current = useReading('.skill-group')
  return (
    <>
      <section id="skills" className="chapter">
        <Heading id="skills" />
        <div className="atlas">
          <Constellation current={current} />
          <div>
            {p.skills.map((group, i) => (
              <article
                data-current={(current || 'skill-0') === 'skill-' + i}
                className="skill-group"
                id={'skill-' + i}
                tabIndex={-1}
                key={group.title}
              >
                <span className="mono" aria-hidden="true">
                  / {String(i + 1).padStart(2, '0')}
                </span>
                <h3>{group.title}</h3>
                {group.levels.length ? (
                  <div className="levels">
                    {group.items.map((name, i) => (
                      <div key={name}>
                        {name} <span>{group.levels[i]}</span>
                        <div className="level">
                          <i style={{ width: group.levels[i] }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Tags items={group.items} />
                )}
                <button
                  className="skill-example"
                  aria-haspopup="dialog"
                  onClick={() => openProject(examples[i])}
                >
                  <img
                    loading="lazy"
                    src={examples[i].image.src}
                    {...preview(examples[i].image.src, 'thumb')}
                    alt=""
                  />
                  <span>
                    <small className="mono">In practice</small>
                    {examples[i].title.split(' — ')[0]}
                  </span>
                  <Arrow />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
function Shoreline() {
  return (
    <div className="shoreline" aria-hidden>
      <div className="moon" />
      <StarReturn />
      <div className="signature">
        {'Hammad Asher'.split('').map((letter, i) => (
          <span key={i} style={{ animationRangeStart: 'entry ' + i * 2.4 + '%' }}>
            {letter}
          </span>
        ))}
      </div>
      <svg viewBox="0 0 1200 160" preserveAspectRatio="none" fill="none">
        <defs>
          <linearGradient id="surf" x2=".333333" spreadMethod="repeat">
            <stop stopColor="#408dff" />
            <stop offset=".5" stopColor="#b3ffff" />
            <stop offset="1" stopColor="#408dff" />
          </linearGradient>
        </defs>
        {[0, 1].map((layer) => (
          <g key={layer} stroke="url(#surf)" strokeWidth=".85">
            {Array.from({ length: 24 }, (_, i) => {
              const y = 32 + i * 4.5 + layer * 15
              const height = Math.cos(i * 0.15 + layer * 3) * 52
              return (
                <path
                  key={i}
                  opacity={0.72 - i * 0.029}
                  d={'M0 ' + y + ' q150 ' + height + ' 300 0 t300 0 t300 0 t300 0 t300 0 t300 0'}
                />
              )
            })}
          </g>
        ))}
      </svg>
    </div>
  )
}
export function Footer() {
  const [by, stats, study, copyright] = p.footer.lines
  return (
    <footer className="shore">
      <Shoreline />
      <DiveLog />
      <div className="shore-links">
        <a className="surface-link" href="#hero" aria-label={p.footer.logo + ' ↑ Back to top of page'}>
          <span>{p.footer.logo}</span> Back to top{' '}
          <span className="circle">
            <Arrow down />
          </span>
        </a>
        <Socials footer />
      </div>
      <div className="credits">
        <div>
          <p>{by}</p>
          <p>
            {stats.split(' · ').map((item, i) => (
              <span key={item}>
                {i > 0 && ' · '}
                <span className="stat">{item}</span>
              </span>
            ))}
          </p>
        </div>
        <div>
          <p>{study}</p>
          <p>{copyright.replace('©', '© ' + new Date().getFullYear())}</p>
        </div>
      </div>
    </footer>
  )
}
