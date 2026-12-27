import { profile } from '../data/profile'
import { projects } from '../data/projects'
import { Awards } from './Awards'
export function Heading({ id }: { id: keyof typeof profile.headings }) {
  const { number, title, subtitle } = profile.headings[id]
  return (
    <header>
      <h2>
        <small className="mono">{number}</small>
        {title.split(' ').map((word, i) => (
          <span className="word" key={i}>
            {word}{' '}
          </span>
        ))}
      </h2>
      {subtitle && <p>{subtitle}</p>}
    </header>
  )
}
export function Descent() {
  return (
    <>
      <div id="descent" className="fall">
        <div className="flight-note">
          <span className="tag mono">
            {projects.find((project) => project.image.src === 'images/Tatrus.png')?.title}
          </span>
          <p>
            I built a team of AI agents that <em>question each other</em> to catch faulty sensor
            readings.
          </p>
        </div>
      </div>
      <aside className="gauge mono" aria-hidden>
        <span className="location-count" />
        <output>000 M</output>
        <div />
      </aside>
      <div className="chapter-jumps" role="navigation" aria-label="Chapter shortcuts">
        {(
          ['about', 'projects', 'education', 'certificates', 'skills', 'tech-stack', 'contact'] as const
        ).map((id) => (
          <a href={'#' + id} key={id} aria-label={profile.headings[id].title}>
            <span className="mono">{profile.headings[id].title}</span>
          </a>
        ))}
      </div>
      <section id="achievements" className="chapter" aria-label={profile.headings.achievements.title}>
        <span id="main-content" tabIndex={-1} />
        <Heading id="achievements" />
        <Awards />
      </section>
    </>
  )
}
