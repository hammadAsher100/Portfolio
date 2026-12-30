import { useMotion } from '../hooks/useMotion'
import { CircuitCity } from './CircuitCity'
import type { GalleryControls } from './Gallery'
import { useEffect, useRef, useId, useState } from 'react'

function Whale() {
  const skin = useId()
  return (
    <svg viewBox="0 0 600 300" aria-hidden>
      <defs>
        <linearGradient id={skin} x2=".25" y2="1">
          <stop stopColor="#84eaf4" />
          <stop offset=".2" stopColor="#277598" />
          <stop offset=".68" stopColor="#052940" />
          <stop offset="1" stopColor="#041625" />
        </linearGradient>
      </defs>
      <g transform="rotate(-12 300 150)">
        <path
          d="M25 106Q84 51 196 64Q228 63 249 46Q252 58 248 69C365 95 463 165 520 139Q564 86 593 108L550 156Q552 184 501 215L515 164C432 191 348 126 245 172Q96 210 30 131Q10 116 25 106"
          fill={'url(#' + skin + ')'}
          stroke="#6abae0"
        />
        <path
          d="M23 119Q92 157 173 132C264 118 292 144 351 141Q301 141 247 171Q100 213 23 119"
          fill="#4597ad"
          opacity=".48"
        />
        {Array.from({ length: 7 }, (_, i) => (
          <path
            key={i}
            d={
              'M' +
              (42 + i * 8) +
              ' ' +
              (136 + i * 2) +
              'Q136 ' +
              (200 - i * 6) +
              ' 237 ' +
              (168 - i * 4)
            }
            fill="none"
            stroke="#002536"
            strokeWidth="1.6"
          />
        ))}
        <path
          d="M191 128Q208 168 351 239Q316 171 230 128"
          fill={'url(#' + skin + ')'}
          stroke="#3d7994"
        />
        <circle cx="123" cy="135" r="3" fill="#c6ffff" />
        <path d="M37 103Q112 58 197 67" stroke="#a4ffff" strokeWidth="2" fill="none" />
      </g>
    </svg>
  )
}
function Shoal({ id }: { id: number }) {
  const fish = useRef<SVGSVGElement>(null!)
  const moving = useMotion()
  useEffect(() => {
    if (!moving) return
    const svg = fish.current,
      zone = svg.closest('article')!
    const school = Array.from(svg.querySelectorAll('use'))
    let frame = 0
    function repel(e: PointerEvent) {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const matrix = svg.getScreenCTM()
        if (!matrix) return
        const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
        for (const el of school) {
          const pos = el.transform.baseVal.getItem(0).matrix
          const dx = pos.e - point.x,
            dy = pos.f - point.y,
            d = Math.hypot(dx, dy)
          const strength = (Math.max(0, 1 - d / 148) ** 2 * 96) / Math.max(1, d)
          el.style.translate = strength ? dx * strength + 'px ' + dy * strength + 'px' : ''
        }
      })
    }
    function reset() {
      cancelAnimationFrame(frame)
      school.forEach((el) => el.style.removeProperty('translate'))
    }
    zone.addEventListener('pointermove', repel)
    zone.addEventListener('pointerleave', reset)
    return () => {
      zone.removeEventListener('pointermove', repel)
      zone.removeEventListener('pointerleave', reset)
      reset()
    }
  }, [moving])
  return (
    <svg ref={fish} viewBox="0 0 500 300" aria-hidden>
      <defs>
        <linearGradient id={'fish-fin' + id} x2=".1" y2="1">
          <stop stopColor="#a5ffff" />
          <stop offset="1" stopColor="#21618a" />
        </linearGradient>
        <path
          id={'minnow' + id}
          d="M0 0Q13 -9 30 0L39 -5L37 0L39 5L30 1Q11 7 0 0"
          fill={'url(#fish-fin' + id + ')'}
        />
      </defs>
      {Array.from({ length: 32 }, (_, i) => (
        <use
          key={i}
          href={'#minnow' + id}
          transform={
            'translate(' +
            (48 + i * 12) +
            ' ' +
            (145 + Math.cos(i * 0.17) * 39 + Math.sin(i * 6.94) * (20 + i * 2)) +
            ') rotate(-12) scale(' +
            (0.45 + (i % 7) * 0.16) +
            ')'
          }
        />
      ))}
    </svg>
  )
}
function Jelly() {
  return (
    <svg viewBox="0 0 420 410" aria-hidden>
      <defs>
        <radialGradient id="bell" cy="100%" r="92%">
          <stop stopColor="#1cd1fa" stopOpacity=".06" />
          <stop offset=".77" stopColor="#4bd0fd" stopOpacity=".34" />
          <stop offset="1" stopColor="#b1ffff" stopOpacity=".97" />
        </radialGradient>
      </defs>
      {['translate(236 116) scale(.52) rotate(14)', 'translate(40 25) rotate(-9 100 200)'].map((t) => (
        <g key={t} transform={t} fill="none" stroke="#8eebff">
          {Array.from({ length: 16 }, (_, i) => (
            <path
              key={i}
              d={
                'M' +
                (38 + i * 8) +
                ' 95q' +
                (i - 7) * 4 +
                ' 26 -8 68t' +
                (i - 8) * 4 +
                ' 80t-15 ' +
                (50 + Math.sin(i) * 46)
              }
              opacity={0.28 + (i % 4) * 0.16}
              strokeWidth={i % 3 === 0 ? 3 : 1}
            />
          ))}
          <path
            fill="url(#bell)"
            d="M11 109C-18 -11 216 -31 188 109Q179 124 153 112Q138 125 120 114Q100 129 78 113Q55 128 40 111Q25 121 11 109Z"
          />
          {Array.from({ length: 7 }, (_, i) => (
            <path
              key={i}
              d={'M99 20 Q' + (i * 38 - 12) + ' 43 ' + (18 + i * 27) + ' 110'}
              opacity=".53"
            />
          ))}
        </g>
      ))}
    </svg>
  )
}
export function OceanLife({ index }: { index: number }) {
  const ref = useRef<HTMLElement>(null!)
  useEffect(() => {
    const el = ref.current
    const observer = new IntersectionObserver(([e]) => {
      el.classList.toggle('drifting', e.isIntersecting)
      if (e.isIntersecting) el.closest('article')?.classList.add('discovered')
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return (
    <aside ref={ref} className={'wildlife species-' + index} aria-hidden>
      {index === 1 ? <Whale /> : index === 2 ? <Jelly /> : <Shoal id={index} />}
      <div className="plume">
        {Array.from({ length: 8 }, (_, i) => (
          <i
            key={i}
            style={{ left: i * 11 + '%', top: Math.cos(i * 5) * 32 + '%', scale: 0.4 + (i % 3) * 0.4 }}
          />
        ))}
      </div>
    </aside>
  )
}

export function WhalePass({ openProject }: { openProject: GalleryControls['open'] }) {
  const [ping, send] = useState(false)
  const moving = useMotion()
  useEffect(() => {
    if (!moving || !ping) return
    const timer = setTimeout(() => send(false), 4800)
    return () => clearTimeout(timer)
  }, [ping, moving])
  return (
    <>
      <div className="whale-depth" aria-hidden>
        <div className="whale-crossing">
          <Whale />
        </div>
      </div>
      <div className="sonar-strip" data-scanning={ping}>
        <div className="sonar-bar">
          <button
            type="button"
            className="send-ping mono"
            aria-pressed={ping}
            onClick={() => send(!ping)}
          >
            <span aria-hidden /> {ping ? 'Hide echoes' : 'Ping sonar'}
          </button>
          <span className="mono"> {ping ? 'Circuit scan' : 'Submerged city'} / 08</span>
        </div>
        <CircuitCity openProject={openProject} />
        {ping && (
          <div aria-hidden className="sonar-echo">
            <i />
            <svg viewBox="0 0 420 140" fill="currentColor">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <path
                  key={i}
                  transform={
                    'translate(' + (48 + i * 58) + ' ' + (50 + 34 * Math.sin(i * 2)) + ') rotate(-14)'
                  }
                  d="M-30 -8 Q-24 -9 -8 -6 L-5 -12 L-3 -8 H3 L5 -12 L8 -6 Q24 -9 30 -8 C15 -1 13 7 2 10 L0 27 L-1 10 C-14 7 -15 -1 -30 -8"
                />
              ))}
            </svg>
          </div>
        )}
      </div>
    </>
  )
}
