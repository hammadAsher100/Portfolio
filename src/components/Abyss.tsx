import { useEffect, useRef, useState } from 'react'
import { useMotion } from '../hooks/useMotion'

// A fixed seed keeps the same plankton suspended in the water on each pass.
function bloom() {
  let seed = 829
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  return Array.from({ length: 4 }, () =>
    Array.from({ length: 34 }, () => {
      const x = Math.round(random() * 1420),
        y = Math.round(random() * 540)
      return 'M' + x + ' ' + y + 'l' + (random() * 2 + 0.5).toFixed(1) + ' -.5'
    }).join(''),
  )
}

function Leviathan() {
  return (
    <div className="abyss-water" aria-hidden>
      <svg viewBox="0 0 1420 540" className="leviathan" fill="none">
        <defs>
          <linearGradient id="mantle" x2=".22" y2="1">
            <stop stopColor="#419eb4" />
            <stop offset=".21" stopColor="#0a425e" />
            <stop offset=".54" stopColor="#03172b" />
            <stop offset="1" stopColor="#000613" />
          </linearGradient>
          <radialGradient id="iris">
            <stop offset=".16" stopColor="#020e25" />
            <stop offset=".2" stopColor="#c2ffff" />
            <stop offset=".31" stopColor="#41ebff" />
            <stop offset=".38" stopColor="#0f99b9" />
            <stop offset=".42" stopColor="#55f8ff" />
            <stop offset=".47" stopColor="#1b9fd594" />
            <stop offset="1" stopColor="#49c7ff00" />
          </radialGradient>
          <path id="ridge" d="M80 315Q150 98 450 102C717 109 771 198 1041 170T1440 97" />
        </defs>
        <g className="deep-drift">
          <path
            fill="#052437"
            d="M341 122Q517 78 587 14Q556 79 643 66L741 40L691 93Q814 106 1014 6Q933 89 1000 101L1163 64L1027 213Z"
          />
          <path
            fill="url(#mantle)"
            d="M-92 345C134 358 90 168 333 109S747 198 994 167Q1249 155 1477 31V427C1356 369 1168 276 952 362S460 523 277 416Q-5 421-92 345"
          />
          <path
            fill="#010915"
            d="M100 365Q225 427 490 317Q709 226 1127 317C846 303 600 474 311 433Q195 434 100 365"
          />
          <path
            fill="url(#mantle)"
            d="M510 282Q707 243 838 331Q1028 472 1299 525Q800 494 672 373Q619 325 510 282"
          />
          <g stroke="#7ef8ff">
            <use href="#ridge" opacity=".25" />
            <use
              href="#ridge"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="1 12 1 5"
              opacity=".8"
              transform="translate(13 17)"
            />
            <path
              d="M-30 359C235 419 270 303 453 312Q831 336 1274 134"
              strokeDasharray="1 8"
              strokeLinecap="round"
              strokeWidth="2.2"
              opacity=".76"
            />
            {Array.from({ length: 12 }, (_, i) => (
              <path
                key={i}
                d="M417 172Q346 246 457 308Q376 238 417 172"
                fill="#5cb8ca"
                strokeWidth=".7"
                opacity={0.34 - i * 0.019}
                transform={'translate(' + i * 19 + ' ' + (i * i * 0.36 - 3 * i) + ')'}
              />
            ))}
            {Array.from({ length: 7 }, (_, i) => (
              <path
                key={i}
                d={
                  'M489 ' +
                  (317 + i * 2) +
                  ' C770 ' +
                  (301 + i * 22) +
                  ' 894 ' +
                  (544 - i * 27) +
                  ' 1455 ' +
                  (452 - i * 40)
                }
                opacity=".27"
                strokeWidth=".8"
              />
            ))}
          </g>
          <path
            d="M270 271Q319 209 389 218Q331 271 270 271"
            fill="#010913"
            stroke="#317892"
            strokeWidth="2"
          />
          <circle cx="327" cy="243" r="52" fill="url(#iris)" />
          <circle cx="320" cy="237" r="3" fill="#fff" />
          <ellipse cx="327" cy="243" rx="4" ry="16" fill="#000a18" />
          <circle className="deep-pulse" cx="327" cy="243" r="42" stroke="#90faff" />
        </g>
        {bloom().map((d, i) => (
          <path
            key={i}
            className="plankton"
            d={d}
            stroke="#91ffff"
            strokeLinecap="round"
            strokeWidth={1 + i * 0.6}
            opacity=".75"
            style={{ '--drift': (i % 2 ? -1 : 1) * (65 + i * 19) + 'px' } as React.CSSProperties}
          />
        ))}
      </svg>
    </div>
  )
}

export function Abyss() {
  const [awake, wake] = useState(false)
  const moving = useMotion()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!awake) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) wake(false)
    })
    observer.observe(ref.current!)
    const timer = moving ? setTimeout(() => wake(false), 4800) : undefined
    return () => {
      observer.disconnect()
      clearTimeout(timer)
    }
  }, [awake, moving])
  return (
    <div className="abyss" ref={ref}>
      {awake && <Leviathan />}
      <button className="abyss-call mono" aria-pressed={awake} onClick={() => wake(!awake)}>
        <svg
          viewBox="0 0 44 24"
          width="44"
          height="24"
          stroke="currentColor"
          strokeWidth="1.6"
          fill="none"
          aria-hidden
        >
          <path d="M0 12h8l3-6 4 12L20 1l5 22 5-17 4 10 2-4h8" />
        </svg>
        {awake ? 'Hide encounter' : 'Trace unknown signal'}
      </button>
      <span className="visually-hidden" role="status">
        {awake ? 'A colossal sea creature with a luminous eye passes through the plankton.' : ''}
      </span>
    </div>
  )
}
