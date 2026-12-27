import { StudyArt } from './StudyArt'
import { Experience } from './Experience'
import { useState } from 'react'
import { projects } from '../data/projects'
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
    'I build software that helps people spot problems in data. My projects range from agents that debate sensor readings to dashboards that track weather and financial markets.'
  return (
    <div className="statement">
      <p>
        {line.split(' ').map((word, i) => (
          <span key={i}>{word} </span>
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
  const { hero: h } = p
  const [code, setCode] = useState(false)
  return (
    <div className="split biography">
      <div className="portrait-column">
        <figure className="portrait-frame">
          <img className="portrait" loading="lazy" {...h.portrait} />
          <div className="shutters" aria-hidden>
            {Array.from({ length: 10 }, (_, i) => (
              <i key={i} />
            ))}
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
              <strong aria-label={amount}>
                <span aria-hidden>{amount}</span>
              </strong>{' '}
              <span className="mono">{words.join(' ')}</span>
            </div>
          )
        })}
      </div>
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
          const example = i === 0 ? projects[5] : projects[1]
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
const examples = [projects[4], projects[1], projects[2], projects[1], projects[5], projects[0]]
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
                  <img loading="lazy" src={examples[i].image.src} alt="" />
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
      <section id="tech-stack" className="chapter">
        <Heading id="tech-stack" />
        <div className="ticker">
          <div>
            {p.stack.map((name, i) => (
              <span key={i} aria-hidden={i >= p.stack.length / 2}>
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
export function Footer() {
  const now = new Date()
  const [by, stats, study, copyright] = p.footer.lines
  return (
    <footer>
      <div className="row">
        <a href="#hero" aria-label={p.footer.logo + ' ↑ Back to top of page'}>
          {p.footer.logo} <span aria-hidden="true">↑</span>
        </a>
        <Socials footer />
      </div>
      <p>{by}</p>
      <p>{stats}</p>
      <p>{study}</p>
      <p>
        {copyright.replace('©', '© ' + now.getFullYear())}{' '}
        {now.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
      </p>
    </footer>
  )
}
