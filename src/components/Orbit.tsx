import { useRef, useState } from 'react'

function Satellite() {
  return (
    <svg viewBox="-125 -70 250 140" fill="none" aria-hidden>
      <defs>
        <linearGradient id="shell" x2=".25" y2="1">
          {['#aacad7', '#fcffff', '#6d8ea7', '#172f44', '#04192e', '#37647e'].map((color, i) => (
            <stop key={color} stopColor={color} offset={i / 5} />
          ))}
        </linearGradient>
        <linearGradient id="cells" x2="1" y2="1">
          <stop stopColor="#061329" />
          <stop offset=".43" stopColor="#173e65" />
          <stop offset=".65" stopColor="#4685a6" />
          <stop offset="1" stopColor="#081628" />
        </linearGradient>
        <pattern id="grid" width="5" height="8" patternUnits="userSpaceOnUse">
          <path d="M5 0H0V8" stroke="#abd7f7" strokeWidth=".55" />
        </pattern>
      </defs>
      <g transform="rotate(-6)">
        <path d="M-64 -2H64V3H-64Z" fill="url(#shell)" />
        {[-1, 1].map((side) => (
          <g key={side} transform={'scale(' + side + ' 1) skewY(' + side * 4 + ')'}>
            <g transform={'skewX(' + side * 12 + ')'}>
              {[0, 1, 2].map((i) => (
                <g key={i} transform={'translate(' + (36 + i * 26) + ' -24)'}>
                  <rect width="25" height="48" fill="url(#cells)" stroke="#c9f4ff" strokeWidth=".8" />
                  <rect width="25" height="48" fill="url(#grid)" />
                  <path d="M0 2H25M0 46H25" stroke="#010b18" />
                </g>
              ))}
            </g>
          </g>
        ))}
        <g transform="rotate(21)">
          <rect x="-18" y="-26" width="38" height="51" fill="url(#shell)" stroke="#94b0c4" />
          <path d="M-18-26l9-6h35l-6 6Z" fill="#efffff" />
          <path d="M20-26l6-6v49l-6 8Z" fill="#5689a9" />
          <path
            d="M-15-20h32M-13 13h30M-13 19h30M-11-31l5 55M10-31l4 55"
            stroke="#041525"
            strokeWidth="2"
          />
          <g fill="url(#shell)" stroke="#c4e8ef" strokeWidth=".8">
            <ellipse cy="25" rx="12" ry="4" />
            <path d="M-6 27v18h14V27Z" />
            <ellipse cy="45" rx="8" ry="3" />
            <path d="M-18-49Q0-9 23-49Z" />
            <ellipse cx="2.5" cy="-49" rx="20.5" ry="8" fill="#102739" />
            <path d="M-17-48L2-65l20 17M2-65v18M-18 1l-8 25M20-9l14-20" />
          </g>
          <ellipse rx="13" ry="11" fill="url(#shell)" stroke="#081627" />
          <ellipse cy="2" rx="9" ry="8" fill="#010c1a" stroke="#689cbd" />
          <circle cx="-2" cy="1" r="3" fill="#abfaff" className="beacon" />
        </g>
      </g>
    </svg>
  )
}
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
              strokeDasharray="1 10"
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
          <Satellite />
        </button>
      </div>
    </div>
  )
}
