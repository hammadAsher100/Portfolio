import { useEffect, useState, useRef, memo } from 'react'
import snapshot from '../data/activity.json'
import { projects } from '../data/projects'
import { profile } from '../data/profile'

const day = 86400000
const format = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
const line =
  'M55 231 V47 L143 164 L231 47 V231 M322 47V231 M322 140H483 M483 47V231 M560 231L651 47L742 231 M591 169H711'
// Walk the monogram strokes in chronological order. Jitter stays deterministic across visits.
const paths = [
  [55, 231, 55, 47],
  [55, 47, 143, 164],
  [143, 164, 231, 47],
  [231, 47, 231, 231],
  [322, 47, 322, 231],
  [322, 140, 483, 140],
  [483, 47, 483, 231],
  [560, 231, 651, 47],
  [651, 47, 742, 231],
  [591, 169, 711, 169],
]
const grid = snapshot.counts.map((_, i) => [36 + (i % 53) * 14, 36 + Math.floor(i / 53) * 34])
const points = snapshot.counts.map((_, i) => {
  const p = (i * paths.length) / 365
  const [x, y, a, b] = paths[Math.floor(p)]
  return [x + (a - x) * (p % 1) + Math.sin(i * 32) * 12, y + (b - y) * (p % 1) + Math.cos(i * 15) * 12]
})
const Stars = memo(function Stars({ counts }: { counts: number[] }) {
  return (
    <g fill="#bfffff">
      {counts.map((v, i) => (
        <circle
          key={i}
          cx={points[i][0]}
          cy={points[i][1]}
          r={v ? 2 + Math.min(4, Math.log2(v) * 0.65) : 1.65}
          opacity={v ? Math.min(1, 0.57 + v * 0.05) : 0.37}
        />
      ))}
    </g>
  )
})
function Calendar({ show }: { show: boolean }) {
  const [data, update] = useState(snapshot)
  const [index, select] = useState(364)
  const [logo, form] = useState(true)
  const total = data.counts.reduce((a, b) => a + b, 0)
  const date = (i: number) => format.format(Date.parse(data.start) + day * i)
  useEffect(() => {
    if (
      !show ||
      !['portfolio.hammadasher.workers.dev', 'hammadasher100.github.io'].includes(location.hostname)
    )
      return
    const controller = new AbortController()
    const url =
      'https://raw.githubusercontent.com/hammadAsher100/Portfolio/activity/src/data/activity.json'
    fetch(url, { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
      .then((r) => r.json())
      .then((fresh) => {
        if (
          Date.parse(fresh.start) >= Date.parse(snapshot.start) &&
          fresh.counts?.length === 365 &&
          fresh.counts.every((n: number) => Number.isSafeInteger(n) && n >= 0)
        )
          update(fresh)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [show])
  const positions = logo ? points : grid
  const [cx, cy] = positions[index]
  function locate(e: React.PointerEvent<SVGSVGElement>) {
    const matrix = e.currentTarget.getScreenCTM()
    if (!matrix) return
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
    let d = 25 ** 2,
      active = index
    positions.forEach(([a, b], i) => {
      const distance = (x - a) ** 2 + (y - b) ** 2
      if (distance < d) {
        active = i
        d = distance
      }
    })
    if (active !== index) select(active)
  }
  return (
    <div className="night-sky">
      <div className="sky-row">
        <div>
          <span className="mono">
            GitHub · {date(0)} — {date(364)}
          </span>
          <h3>{total.toLocaleString('en-US')} contributions</h3>
        </div>
        <div className="modebar">
          <button aria-pressed={logo} onClick={() => form(true)}>
            MHA
          </button>
          <button aria-pressed={!logo} onClick={() => form(false)}>
            Calendar
          </button>
        </div>
      </div>
      <svg
        key={String(logo)}
        viewBox="0 0 800 276"
        aria-hidden
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse') locate(e)
        }}
        onPointerDown={locate}
      >
        {logo ? (
          <>
            <path d={line} stroke="#76eaff" strokeWidth="2" fill="none" opacity=".45" />
            {show && <Stars counts={data.counts} />}
          </>
        ) : (
          positions.map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              fill="#a3ffff"
              r="5"
              opacity={data.counts[i] ? Math.min(1, 0.4 + data.counts[i] * 0.06) : 0.16}
            />
          ))
        )}
        <circle cx={cx} cy={cy} r="14" stroke="#fff" strokeWidth="2" fill="#79edff44" />
        <path d={'M' + cx + ' ' + cy + 'v-24'} stroke="white" />
      </svg>
      <div className="sky-row">
        <strong>
          {date(index)} · {data.counts[index]}{' '}
          {data.counts[index] === 1 ? 'contribution' : 'contributions'}
        </strong>
        <span>Brighter stars mark busier days</span>
      </div>
      <input
        aria-label="Explore GitHub activity by day"
        aria-valuetext={date(index) + ' · ' + data.counts[index] + ' contributions'}
        type="range"
        min="0"
        max="364"
        value={index}
        onChange={(e) => select(+e.target.value)}
      />
      <div className="repo-row">
        <a
          href={profile.contact.find((c) => c.title === 'GitHub')!.link.href}
          target="_blank"
          rel="noreferrer"
        >
          GitHub ↗
        </a>
        {projects.map((p) => (
          <a
            key={p.title}
            href={p.links.find((l) => l.title === 'GitHub')!.href}
            target="_blank"
            rel="noreferrer"
          >
            {p.id === 'alzheimer' ? 'MRI' : p.title.split(' ')[0]} ↗
          </a>
        ))}
      </div>
    </div>
  )
}
export function Activity() {
  const ref = useRef<HTMLDivElement>(null!)
  const [show, set] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          set(true)
          observer.disconnect()
        }
      },
      { rootMargin: '500px' },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={ref} className="activity">
      <Calendar show={show} />
    </div>
  )
}
