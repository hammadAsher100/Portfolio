import { profile } from '../data/profile'
import { projectById } from '../data/projects'
import { Awards } from './Awards'
import { Abyss } from './Abyss'
export function Heading({ id }: { id: keyof typeof profile.headings }) {
  const { number, title, subtitle } = profile.headings[id]
  return (
    <header>
      <h2>
        <small className="mono">{number}</small>
        {title.split(' ').map((word, i) => (
          <span className="word" key={i}>
            {word} <span aria-hidden className="echo-type" data-text={word} />
          </span>
        ))}
      </h2>
      {subtitle && <p>{subtitle}</p>}
    </header>
  )
}
function PulseNetwork() {
  const layers = [[40], [25, 55], [10, 40, 70], [21, 59], [40]]
  return (
    <svg className="pulse-network" viewBox="0 0 324 80" aria-hidden fill="none" stroke="currentColor">
      <path
        className="ecg"
        pathLength="1"
        strokeWidth="2"
        strokeLinejoin="round"
        d="M2 40H33l8 -8 8 8h12l6 10 9 -44 11 64 9 -30h22q9 -18 18 0h59l9 -9 7 9h11l5 8 8 -37 10 53 10 -24h18q11 -15 22 0H322"
      />
      <g className="neural">
        {layers.map((nodes, i) =>
          nodes.map((y) => (
            <g key={i + '-' + y} transform={'translate(' + (i * 78 + 6) + ' ' + y + ')'}>
              {layers[i + 1]?.map((next) => (
                <path key={next} strokeOpacity=".6" d={'M0 0 Q38 0 78 ' + (next - y)} />
              ))}
              <circle r="4" fill="#092334" strokeWidth="1.6" />
              <circle r="1" fill="currentColor" />
            </g>
          )),
        )}
      </g>
    </svg>
  )
}
export function Descent() {
  return (
    <>
      <div id="descent" className="fall">
        <div className="flight-note">
          <span className="tag mono">{projectById('medimind').title} · Flagship</span>
          <p>
            I built a <em>CNN</em> for chest X-rays and an <em>ANN</em> for heart disease research.
          </p>
          <PulseNetwork />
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
        <Abyss />
      </section>
    </>
  )
}
