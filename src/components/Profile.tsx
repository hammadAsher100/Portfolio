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
export function Profile() {
  const { hero: h, about: a } = p
  return (
    <section className="chapter" id="about">
      <Heading id="about" />
      <div className="split biography">
        <div>
          <div className="portrait-ring">
            <i />
            <img className="portrait" loading="lazy" {...h.portrait} />
          </div>
          <Socials />
        </div>
        <div>
          <span className="mono tag">{h.greeting}</span>
          <h3>{h.student}</h3>
          <p>{h.intro}</p>
          <div className="row">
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

          <Tags items={h.roles} />
          <details>
            <summary>{h.file}</summary>
            <Tags items={h.snippets} />
            <pre>{h.code}</pre>
          </details>
        </div>
      </div>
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
          <img loading="lazy" className="headshot" {...a.photo} />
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
export function Education() {
  return (
    <section className="chapter" id="education">
      <Heading id="education" />
      <div className="timeline">
        {p.education.map((entry) => (
          <article key={entry.name}>
            <div className="milestone" aria-hidden="true">
              <i />
              <b>{entry.date.match(/\d{4}/)?.[0]}</b>
            </div>
            <span className="mono">
              {entry.date} / {entry.badge}
            </span>
            <h3>{entry.name}</h3>
            <h4>{entry.degree}</h4>
            {entry.percent && (
              <>
                <p>{entry.gpa.join(' · ')}</p>
                <div className="level">
                  <i style={{ width: entry.percent + '%' }} />
                </div>
                <p>{entry.courses.join(' ')}</p>
              </>
            )}
            <Tags items={entry.tags} />
          </article>
        ))}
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
