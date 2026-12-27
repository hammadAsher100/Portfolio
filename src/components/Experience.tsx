import { useState } from 'react'
import { profile } from '../data/profile'
import { Arrow } from './Opening'

const experiences = [
  {
    date: '2026',
    type: 'Agentic AI',
    title: 'Techathon 2.0',
    text: 'I designed a four-stage system that puts sensor readings on trial. AI agents challenge each other’s conclusions against the laws of physics. Our team won first place in the Agentic AI track.',
    award: profile.awards[0],
  },
  {
    date: '2026',
    type: 'Startup incubation',
    title: 'Bahria Launchpad',
    text: 'I pitched our idea at Techathon 2.0. Bahria University selected our four-person team for its 17th Launchpad and offered us six months of workspace in Karachi.',
    award: profile.awards[3],
  },
  {
    date: '2026',
    type: 'SQL',
    title: 'Query Quest',
    text: 'I finished runner-up in Query Quest at SuperComp ’26. I used MySQL to turn each problem into a query and checked the results against sample data before submitting.',
    award: profile.awards[2],
  },
  {
    date: '2025',
    type: 'Problem solving',
    title: 'The Heist',
    text: 'I worked through logic puzzles and code-breaking challenges to finish runner-up in The Heist at PROCOM ’25.',
    award: profile.awards[1],
  },
]

function Spirograph({ active }: { active: number }) {
  return (
    <div className="spirograph" aria-hidden>
      <svg viewBox="-180 -180 360 360" fill="none">
        <defs>
          <linearGradient id="coil-light" x2="1" y2="1">
            <stop stopColor="#e2ffff" />
            <stop offset=".33" stopColor="#66e8f9" />
            <stop offset=".65" stopColor="#2877bf" />
            <stop offset="1" stopColor="#5cf8e9" />
          </linearGradient>
        </defs>
        <circle r="172" stroke="#a3e8ff77" strokeWidth="5" strokeDasharray="0.8 8.2" />
        <circle r="158" stroke="#a3e8ff40" strokeWidth=".6" />
        <g stroke="url(#coil-light)" strokeWidth=".85">
          {Array.from({ length: 72 }, (_, i) => {
            const angle = i * 5
            const wave = Math.sin(((angle * Math.PI) / 180) * (active + 2))
            return (
              <ellipse
                key={i}
                cx={88 + wave * 14}
                cy="0"
                rx={42 + wave * 10}
                ry={78 - wave * 18}
                style={{
                  transform: 'rotate(' + angle + 'deg) skewY(' + (wave * 22 + active * 4) + 'deg)',
                  transitionDelay: i * 5 + 'ms',
                }}
              />
            )
          })}
        </g>
      </svg>
      <span className="mono">
        0{active + 1} / 0{experiences.length}
      </span>
    </div>
  )
}

export function Experience() {
  const [active, setActive] = useState(0)
  return (
    <div id="experience" role="region" aria-labelledby="experience-heading">
      <header>
        <h2 id="experience-heading">
          <span className="word">Experience</span>
        </h2>
      </header>
      <div className="experience-grid">
        <Spirograph active={active} />
        <div className="experience-list">
          {experiences.map(({ date, type, title, text, award }, i) => {
            const expanded = active === i
            return (
              <article key={title}>
                <h3>
                  <button
                    aria-expanded={expanded}
                    aria-disabled={expanded}
                    aria-controls={'story-' + i}
                    onClick={() => setActive(i)}
                  >
                    <span className="mono">
                      {date} / {type}
                    </span>
                    {title}
                    <svg
                      viewBox="0 0 24 24"
                      width="28"
                      height="28"
                      fill="none"
                      stroke="currentColor"
                      aria-hidden
                    >
                      <path d="M2 12H22" />
                      <path d="M12 2V22" />
                    </svg>
                  </button>
                </h3>
                <div className="story" id={'story-' + i} inert={!expanded}>
                  <div>
                    <p>{text}</p>
                    <a className="action" href={award.link.href} target="_blank" rel="noreferrer">
                      {award.link.label}
                      <Arrow />
                    </a>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </div>
  )
}
