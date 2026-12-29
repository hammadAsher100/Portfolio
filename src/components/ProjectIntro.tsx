import type { projects } from '../data/projects'
type Id = (typeof projects)[number]['id']

// All eight reveals share the same short, non-blocking envelope.
export function ProjectIntro({ id }: { id: Id }) {
  const marks = Array.from({ length: 7 }, (_, i) => i)
  return (
    <svg
      viewBox="0 0 360 200"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className="project-intro"
      data-scene={id}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <rect width="360" height="200" fill="#001329" fillOpacity=".74" stroke="none" />
      {id === 'medimind' && (
        <path
          className="draw-wave"
          pathLength={1}
          d="M0 100H91l10 -12 9 12h31l11 16 15 -76 17 116 14 -70 9 14h21q12 -34 28 0H360"
        />
      )}
      {id === 'alzheimer' &&
        marks.map((i) => (
          <g transform={'translate(' + (117 + i * 21) + ' 100) skewY(-14)'} key={i}>
            <g className="assemble-slice" style={{ animationDelay: i * 41 + 'ms' }}>
              <ellipse rx="37" ry="59" fill="#11314c" fillOpacity=".9" />
              <path d="M-18 32q8 -9 0 -21t0 -28q17 -31 28 -7t6 38q-16 27 -19 7t9 -28" />
            </g>
          </g>
        ))}
      {id === 'kidney' && (
        <g className="rotor">
          <circle cx="180" cy="100" r="76" strokeDasharray="2 5" />
          <circle cx="180" cy="100" r="65" strokeDasharray="100 29" strokeWidth="5" />
          <path d="M180 30v140m-70 -70h140 M166 95c-12 -55 -66 28 -13 28q27 -2 13 -28 M194 95c12 -55 66 28 13 28q-27 -2 -13 -28" />
        </g>
      )}
      {id === 'tartarus' &&
        marks.map((i) => (
          <g key={i} transform={'rotate(' + i * 14 + ' 180 100)'}>
            <path
              className="iris"
              style={{ animationDelay: i * 32 + 'ms' }}
              d="M180 8 260 54 260 146 180 192 100 146 100 54Z"
              fill="#041128"
            />
          </g>
        ))}
      {id === 'bank' && (
        <>
          <path
            className="draw-wave"
            pathLength={1}
            d="M0 150L65 110 98 145 170 78 215 120 290 47 360 64"
          />
          {marks.map((i) => (
            <g key={i} className="ticks" style={{ animationDelay: i * 42 + 'ms' }}>
              {marks.map((j) => (
                <circle
                  fill="currentColor"
                  key={j}
                  cx={40 + i * 46 + j * 2}
                  cy={150 - i * 13 - j * 6}
                  r={j === 3 ? 3 : 1}
                />
              ))}
            </g>
          ))}
        </>
      )}
      {id === 'medicore' && (
        <>
          {marks.map((i) => (
            <g key={i} transform={'rotate(' + (i * 360) / 7 + ' 180 100)'}>
              <path pathLength={1} className="draw-wave" d="M180 100V36" />
              <circle
                className="assemble-slice"
                style={{ animationDelay: i * 39 + 'ms' }}
                cx="180"
                cy="32"
                r="9"
                fill="#12647b"
              />
            </g>
          ))}
          <circle cx="180" cy="100" r="24" fill="#031929" />
          <path d="M180 87v26m-13 -13h26" strokeWidth="5" />
        </>
      )}
      {id === 'weather' && (
        <>
          <path
            className="assemble-slice"
            d="M137 105a22 22 0 1 1 7 -43a38 38 0 0 1 74 1a21 21 0 1 1 5 42Z"
            fill="#145573"
          />
          {marks.map((i) => (
            <path
              key={i}
              className="ticks"
              d={'M' + (146 + i * 13) + ' 120l-16 32'}
              strokeDasharray="3 4"
              style={{ animationDelay: i * 40 + 'ms' }}
            />
          ))}
        </>
      )}
      {id === 'cinema' && (
        <>
          <path d="M-10 100L370 -20V220Z" fill="#fff3" stroke="none" />
          <path strokeWidth="10" strokeDasharray="10 7" d="M0 12h360M0 188h360" />
          {[-1, 1].map((i) => (
            <rect
              key={i}
              width="360"
              height="100"
              fill="#021224"
              stroke="none"
              y={i === 1 ? 100 : 0}
              style={{ transform: 'translateY(' + i * 100 + 'px)' }}
              className="shutter"
            />
          ))}
        </>
      )}
    </svg>
  )
}
