import { useState, useEffect, useRef } from 'react'
import type { projects } from '../data/projects'
import { record } from '../lib/voyage'
import { FailureLab, scenarios } from './FailureLab'

type Project = (typeof projects)[number]
// Top markings are projected onto a diamond so the diagram stays sharp at phone sizes.
const symbols = {
  screen: 'M-15-12H15V12H-15ZM-15-5H15M-10-9h3m-3 9h9m-9 5H9',
  service: 'M-14-12H14V-2H-14ZM-14 2H14V12H-14ZM-9-7h3m4 0h10M-9 7h3m4 0h10',
  storage: 'M-13-10a13 5 0 1 1 26 0a13 5 0 1 1-26 0v20a13 5 0 0 0 26 0v-20M-13 0a13 5 0 0 0 26 0',
  net: 'M-11-11 0 0 11-11M-11 11 0 0 11 11M-14-14h6v6h-6ZM8 8h6v6H8ZM8-14h6v6H8ZM-14 8h6v6h-6Z',
  plot: 'M-15-13V13H15M-10 6l6-12 6 6 10-12',
  check: 'M-12-14H12V-1Q11 9 0 15Q-11 9-12-1ZM-6-1l5 5 7-9',
}
type Mark = keyof typeof symbols
const marks: Record<Project['id'], Mark[]> = {
  medimind: ['screen', 'service', 'net', 'plot', 'storage'],
  alzheimer: ['screen', 'check', 'net', 'plot', 'screen'],
  kidney: ['screen', 'check', 'net', 'service', 'screen'],
  tartarus: ['plot', 'service', 'net', 'net', 'check', 'screen'],
  bank: ['storage', 'service', 'net', 'storage', 'service', 'screen'],
  medicore: ['service', 'storage', 'screen', 'service'],
  weather: ['service', 'storage', 'plot', 'screen'],
  cinema: ['screen', 'service', 'storage', 'screen'],
}

function Plate({ mark, index, total }: { mark: Mark; index: number; total: number }) {
  return (
    <svg
      className="glass-plate"
      viewBox="0 0 154 72"
      aria-hidden
      fill="none"
      style={{ '--offset': (total / 2 - index - 0.5) * 65 + '%' } as React.CSSProperties}
    >
      <path d="M7 31v9l58 29 58-29v-9" fill="#083957" stroke="currentColor" />
      <path d="M7 31 65 2 123 31 65 60Z" fill="#092339" stroke="currentColor" strokeWidth="1.5" />
      <path d="M15 31 65 6 115 31 65 56Z" fill="currentColor" opacity=".13" />
      <path d="M20 43l22 11m3 1 4 2m3 1 4 2M65 60V69M123 31H150" stroke="currentColor" />
      <circle cx="150" cy="31" r="2" fill="currentColor" />
      <path
        d={symbols[mark]}
        transform="matrix(1.1 .55 -1.1 .55 65 31)"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  )
}
export function Architecture({
  project,
  nodes,
  notes,
}: {
  project: Project
  nodes: readonly string[]
  notes: readonly string[]
}) {
  const [step, pick] = useState(0)
  const [expanded, expand] = useState(false)
  const [testing, test] = useState(false)
  const pipeline = useRef<HTMLDivElement>(null!)
  const scenario = scenarios[project.id]
  useEffect(() => {
    const el = pipeline.current
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        el.classList.add('assembled')
        observer.disconnect()
      }
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return (
    <div className="pipeline" id="project-flow" ref={pipeline}>
      <span className="mono">Architecture · {testing ? 'Local simulation' : 'Select a step'}</span>
      <div className="blueprint-tools">
        <button
          type="button"
          aria-pressed={expanded && !testing}
          onClick={() => {
            expand(testing || !expanded)
            test(false)
          }}
        >
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            aria-hidden
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          >
            <path d="M2 7 12 2 22 7 12 12ZM2 12l10 5 10-5M2 17l10 5 10-5" />
          </svg>
          {expanded && !testing ? 'Reassemble' : 'Disassemble'}
        </button>
        {scenario && (
          <button
            type="button"
            aria-pressed={testing}
            onClick={() => {
              test(!testing)
              record('demos', project.id)
            }}
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              aria-hidden
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M0 12h6l4-9 4 18 4-9h6" />
            </svg>
            {testing ? 'Close test' : 'Test a failure'}
          </button>
        )}
      </div>
      {scenario && testing ? (
        <FailureLab scenario={scenario} project={project} />
      ) : (
        <>
          <div className={expanded ? 'system-steps separated' : 'system-steps'}>
            {nodes.map((name, i) => (
              <button
                key={name}
                style={{ animationDelay: i * 50 + 'ms' }}
                aria-pressed={i === step}
                onClick={() => pick(i)}
              >
                {expanded ? (
                  <Plate index={i} total={nodes.length} mark={marks[project.id][i]} />
                ) : (
                  <svg viewBox="0 0 40 50" width="40" height="50" fill="none" aria-hidden>
                    <path
                      d={'M20 ' + (i === 0 ? 25 : 0) + 'V' + (i === nodes.length - 1 ? 25 : 50)}
                      stroke="currentColor"
                      opacity=".38"
                    />
                    {(step === i || step === i + 1) && (
                      <path
                        className="flow"
                        d={'M20 ' + (i === 0 ? 25 : 0) + 'V' + (i === nodes.length - 1 ? 25 : 50)}
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                    )}
                    <circle cx="20" cy="25" r="7" fill="#031627" stroke="currentColor" />
                    {step === i && <circle cx="20" cy="25" r="4" fill="currentColor" />}
                  </svg>
                )}
                <small className="mono">0{i + 1}</small>
                {name}
              </button>
            ))}
          </div>
          <p role="status">{notes[step]}</p>
        </>
      )}
    </div>
  )
}
