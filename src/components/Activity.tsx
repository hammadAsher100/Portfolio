import { paths } from '../lib/monogram'
import { ContributionCity } from './ContributionCity'
import { useEffect, useState, useMemo, useRef, memo } from 'react'
import snapshot from '../data/activity.json'
import { projects } from '../data/projects'
import { profile } from '../data/profile'
import { useMotion } from '../hooks/useMotion'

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
  const [mode, form] = useState('City')
  const [reverse, turn] = useState(false)
  const moving = useMotion()
  const [playing, play] = useState(false)
  const [replay, trace] = useState(false)
  const city = useRef<HTMLDivElement>(null)
  const startDay = useRef(0)
  function toggleReplay() {
    if (playing) {
      play(false)
      return
    }
    const from = replay && index < 364 ? index : 0
    startDay.current = from
    select(from)
    trace(true)
    play(moving)
  }
  function fullYear() {
    trace(false)
    play(false)
    select(364)
  }
  useEffect(() => {
    if (!playing) return
    if (!moving) {
      play(false)
      return
    }
    let frame = 0,
      previous = -1
    const start = performance.now()
    function tick(now: number) {
      const next = startDay.current + Math.floor(Math.max(0, now - start) / 32)
      if (next >= 364) {
        fullYear()
        return
      }
      if (next !== previous) {
        previous = next
        select(next)
      }
      frame = requestAnimationFrame(tick)
    }
    const pause = () => {
      if (document.hidden) play(false)
    }
    document.addEventListener('visibilitychange', pause)
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) play(false)
    })
    observer.observe(city.current!.querySelector('.city-scene')!)
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', pause)
      observer.disconnect()
    }
  }, [playing, moving])
  const logo = mode === 'MHA'
  const totals = useMemo(() => {
    let sum = 0
    return data.counts.map((value) => (sum += value))
  }, [data])
  const total = totals[364]
  const stats = useMemo(() => {
    let streak = 0,
      best = 0,
      peak = 0
    data.counts.forEach((value, i) => {
      if (value > data.counts[peak]) peak = i
      if (value) streak++
      else if (i < 364) streak = 0
      best = Math.max(best, streak)
    })
    return { streak, best, peak }
  }, [data])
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
          Date.parse(fresh.updated) > Date.parse(snapshot.updated) &&
          Date.parse(fresh.start) >= Date.parse(snapshot.start) &&
          [fresh.commits, fresh.contributions, fresh.year].every(
            (n) => Number.isSafeInteger(n) && n >= 0,
          ) &&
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
    <div className="night-sky" ref={city}>
      <div className="sky-row">
        <div>
          <span className="mono">
            GitHub · {date(0)} — {date(364)}
          </span>
          <h3 key={data.updated}>{total.toLocaleString('en-US')} contributions</h3>
        </div>
        <div className="modebar">
          {mode === 'City' && (
            <button
              className="rotate-city"
              title="Rotate city"
              aria-label="Rotate city"
              aria-pressed={reverse}
              onClick={() => turn(!reverse)}
            >
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                aria-hidden
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M7 14V7l5-3 5 3v7M7 7l5 3 5-3m-5 3v6M4 12C-3 19 16 23 21 16Q23 14 20 12m-5 3 6 1-1 5" />
              </svg>
            </button>
          )}
          {['City', 'MHA', 'Calendar'].map((name) => (
            <button
              key={name}
              aria-pressed={mode === name}
              onClick={() => {
                if (replay) fullYear()
                form(name)
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      {mode === 'City' ? (
        show ? (
          <ContributionCity
            counts={data.counts}
            through={replay ? index : 364}
            playing={playing}
            index={index}
            reverse={reverse}
            select={replay ? undefined : select}
            label={date(index) + ' · ' + data.counts[index]}
          />
        ) : (
          <div className="city-scene" />
        )
      ) : (
        <svg
          key={mode}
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
      )}
      <div className="sky-row day-reading">
        <strong>
          {date(index)} · {data.counts[index]}{' '}
          {data.counts[index] === 1 ? 'contribution' : 'contributions'}
        </strong>
        <span>
          {replay
            ? totals[index].toLocaleString('en-US') +
              ' of ' +
              total.toLocaleString('en-US') +
              ' contributions'
            : mode === 'City'
              ? 'Taller towers mark busier days'
              : logo
                ? 'Brighter stars mark busier days'
                : 'Brighter dots mark busier days'}
        </span>
      </div>
      <input
        aria-label="Explore GitHub activity by day"
        aria-valuetext={date(index) + ' · ' + data.counts[index] + ' contributions'}
        type="range"
        min="0"
        max="364"
        value={index}
        onChange={(e) => {
          play(false)
          select(+e.target.value)
        }}
      />
      {mode === 'City' && (
        <div className="replay-bar">
          <button onClick={!moving && replay ? fullYear : toggleReplay}>
            <i className={playing ? 'pause-icon' : 'play-icon'} aria-hidden />
            {!moving && replay
              ? 'Show full year'
              : playing
                ? 'Pause replay'
                : replay && index !== 364
                  ? 'Resume replay'
                  : moving
                    ? 'Replay my year'
                    : 'Step through year'}
          </button>
          {moving && replay && <button onClick={fullYear}>Show full year</button>}
          <span className="mono">{replay ? 'Day ' + (index + 1) + ' / 365' : '365 days'}</span>
        </div>
      )}
      <div role="group" className="github-stats" aria-label="GitHub statistics" key={data.updated}>
        {[
          [data.year + ' commits', data.commits.toLocaleString('en-US')],
          [data.year + ' contributions', data.contributions.toLocaleString('en-US')],
          ['Current streak', stats.streak + (stats.streak === 1 ? ' day' : ' days')],
          ['Best streak', stats.best + (stats.best === 1 ? ' day' : ' days')],
          ['Busiest day', date(stats.peak) + ' · ' + data.counts[stats.peak]],
        ].map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <b>{value}</b>
          </div>
        ))}
      </div>
      <div className="github-time">
        Activity over 365 days · Updated{' '}
        <time dateTime={data.updated}>
          {format.format(Date.parse(data.updated))} · {data.updated.slice(11, 16)} UTC
        </time>
      </div>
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
    <div ref={ref} id="github-activity" tabIndex={-1} className="activity">
      <Calendar show={show} />
    </div>
  )
}
