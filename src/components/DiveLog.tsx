import { chapterLinks, resetLog, route, switchView, useEngineering, useLog } from '../lib/voyage'

export function ViewSwitch() {
  const engineering = useEngineering()
  return (
    <button
      className="view-switch"
      type="button"
      role="switch"
      aria-label="Engineering mode"
      aria-checked={engineering}
      onClick={switchView}
    >
      <span>Experience</span>
      <i aria-hidden />
      <span>Engineering</span>
    </button>
  )
}

// Each star occupies the same place on every visit. Connect only the stops actually reached.
const stars = [
  [12, 55],
  [58, 21],
  [102, 51],
  [145, 33],
  [172, 70],
  [218, 86],
  [264, 50],
  [308, 69],
  [338, 24],
  [388, 40],
]
export function DiveLog() {
  const { stops, demos, tools } = useLog()
  return (
    <div className="dive-log">
      <svg viewBox="0 0 400 104" aria-hidden="true">
        <polyline
          points={stops.map((id) => stars[route.indexOf(id)].join(',')).join(' ')}
          fill="none"
          stroke="currentColor"
          strokeOpacity=".55"
          strokeWidth=".8"
        />
        {route.map((id, i) => {
          const lit = stops.includes(id)
          return (
            <g key={id} transform={'translate(' + stars[i].join(' ') + ')'}>
              <circle
                r={lit ? 7 : 3}
                fill={lit ? '#71faff28' : 'none'}
                stroke="currentColor"
                strokeOpacity=".4"
              />
              {lit && <path d="M-11 0Q0 -1 0 -12Q1 0 11 0Q0 1 0 12Q-1 0 -11 0" fill="#caffff" />}
            </g>
          )
        })}
      </svg>
      <div>
        <strong>Your dive</strong>
        <p>
          {stops.length} of {route.length} stops · {demos.length} {demos.length === 1 ? 'demo' : 'demos'}{' '}
          tried · {tools.length} {tools.length === 1 ? 'tool explored' : 'tools explored'}
        </p>
        <span>Saved in this browser only.</span>{' '}
        <button disabled={!stops.length && !demos.length && !tools.length} onClick={resetLog}>
          Clear history
        </button>
        <details>
          <summary>Visited stops</summary>
          {stops.map((id) => (
            <a href={id} key={id}>
              {chapterLinks.find((n) => n.href === id)?.label}
            </a>
          ))}
        </details>
      </div>
    </div>
  )
}
