import { projects } from '../data/projects'
import type { GalleryControls } from './Gallery'

const names = {
  medimind: 'MediMind',
  alzheimer: 'MRI',
  kidney: 'Kidney CT',
  tartarus: 'Tartarus',
  bank: 'MLOps',
  medicore: 'MediCore',
  weather: 'ETL',
  cinema: 'Cinema',
}

// Each district is a different projection of the same five building footprints.
// Batch the windows into one path to keep the dormant city inexpensive.
function district(seed: number) {
  let roofs = '',
    west = '',
    east = '',
    lights = ''
  for (const [i, [x, y]] of [
    [37, 62],
    [80, 64],
    [61, 69],
    [45, 78],
    [71, 82],
  ].entries()) {
    const height = 9 + ((seed * 19 + i * 13) % 27) + (i === 2 ? 22 : 0)
    const top = y - height
    west += 'M' + (x - 10) + ' ' + top + 'l10 5v' + height + 'l-10 -5z'
    east += 'M' + (x + 10) + ' ' + top + 'l-10 5v' + height + 'l10 -5z'
    roofs += 'M' + x + ' ' + (top - 5) + 'l10 5-10 5-10 -5z'
    for (let j = 7; j < height; j += 4) {
      if ((seed + j + i) % 3) lights += 'M' + (x + 2) + ' ' + (top + j) + 'l6 -3'
    }
  }
  return { roofs, west, east, lights }
}
const districts = projects.map((_, i) => district(i))

export function CircuitCity({ openProject }: { openProject: GalleryControls['open'] }) {
  return (
    <div className="circuit-city" role="group" aria-label="Open a project in the submerged city">
      {projects.map((p, i) => {
        const city = districts[i]
        return (
          <button
            key={p.id}
            style={{ '--lag': i * 85 + 'ms' } as React.CSSProperties}
            aria-label={'Open ' + p.title + ' circuit'}
            onClick={() => openProject(p)}
          >
            <svg viewBox="0 0 120 112" aria-hidden fill="none">
              <path
                d="M0 58H17L46 43H76L92 51H120M0 88H19L39 99H82L103 88H120M0 73H120"
                stroke="currentColor"
                opacity=".32"
              />
              <path d="M60 37 118 66 60 95 2 66Z" fill="#041d32" stroke="currentColor" />
              <g className="district">
                <path d={city.east} fill="#065679" />
                <path d={city.west} fill="#05253f" />
                <path d={city.roofs} fill="#55cce0" />
                <path d={city.lights} stroke="#a0fcff" strokeWidth="1.35" />
              </g>
              <g className="processor" stroke="currentColor" strokeLinejoin="round">
                <path d="M0 66H22L33 60H49M0 72H22L33 78H49M120 66H98L87 60H71M120 72H98L87 78H71M60 39V93M51 47V85M69 47V85" />
                <path
                  d="M60 46 100 66 60 86 20 66Z"
                  fill="#027289"
                  strokeWidth="6"
                  strokeDasharray="1.5 4"
                />
                <path d="M60 46 100 66 60 86 20 66Z" fill="#052942" strokeWidth="1.4" />
                <path d="M60 53 86 66 60 79 34 66Z" fill="#0b5c68" />
                <path d="M60 60 72 66 60 72 48 66Z" fill="#c1ffff" />
                <path
                  d="M0 73H25L60 55 95 73H120"
                  stroke="#f4ffff"
                  strokeWidth="2.8"
                  className="current-path"
                />
              </g>
              <path d="M60 95V110" stroke="currentColor" />
              <circle cx="60" cy="109" r="2.5" fill="currentColor" />
            </svg>
            {names[p.id]}
          </button>
        )
      })}
    </div>
  )
}
