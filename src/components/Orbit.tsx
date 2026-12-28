import { useRef, useState } from 'react'

import satellite from '../satellite.webp'

export function Orbit() {
  const [angle, setAngle] = useState(0)
  const dragged = useRef(false)
  return (
    <div className="orbit">
      <div className="azimuth" style={{ rotate: angle - 23 + 'deg' }}>
        <svg className="trajectory" viewBox="-500 -240 1000 480" fill="none" aria-hidden>
          <defs>
            <linearGradient id="trace">
              <stop stopColor="#d6fbff" stopOpacity=".15" />
              <stop offset=".36" stopColor="#88faff" />
              <stop offset=".9" stopColor="#fff" stopOpacity=".5" />
            </linearGradient>
          </defs>
          <g stroke="url(#trace)">
            <path d="M-336 -97C-607 -46 -510 127 0 127S607 -46 336 -97" />
            <path
              d="M-368 -90C-640 -24 -489 144 0 144S640 -24 368 -90"
              strokeDasharray="1 16"
              strokeWidth="2"
            />
          </g>
          <g fill="white">
            <circle r="3" cx="-412" cy="62" />
            <circle r="4" cx="310" cy="101" />
            <circle r="2.5" cx="463" cy="11" />
            <path d="M136 115v13m-6.5-6.5h13" stroke="white" strokeWidth="1.4" />
          </g>
        </svg>
        <button
          className="satellite"
          aria-label="Rotate satellite orbit"
          title="Drag or tap to rotate"
          onPointerDown={(event) => {
            dragged.current = false
            event.currentTarget.setPointerCapture(event.pointerId)
          }}
          onPointerMove={(event) => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
            if (Math.abs(event.movementX) + Math.abs(event.movementY) > 1) dragged.current = true
            if (dragged.current) setAngle((a) => a + (event.movementX * 0.4 - event.movementY * 0.55))
          }}
          onClick={(event) => {
            if (!dragged.current || !event.detail) setAngle((a) => a + 48)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
              e.preventDefault()
              setAngle((a) => a + (e.key === 'ArrowRight' ? 10 : -10))
            }
          }}
        >
          <img width="750" height="420" src={satellite} alt="" />
        </button>
      </div>
    </div>
  )
}
