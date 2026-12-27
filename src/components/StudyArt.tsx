function Cap() {
  return (
    <g strokeLinejoin="round">
      <path d="M117 141V190Q200 240 283 190V141Z" fill="url(#fabric)" stroke="#7ecae1" />
      <path d="M117 182Q200 232 283 182" stroke="#a3fbff" strokeDasharray="2 3" />
      <path d="M61 123V134L200 194 339 134V123" fill="url(#fabric)" stroke="#52a5c5" />
      <path
        className="sketch"
        pathLength="1"
        d="M61 123 200 63 339 123 200 183Z"
        fill="url(#cap-top)"
        stroke="#d5ffff"
        strokeWidth="1.6"
      />
      <path d="M76 123 200 70 324 123 200 176Z" stroke="#8ed9e7" strokeOpacity=".5" />
      <path
        className="sketch"
        pathLength="1"
        d="M200 120 299 148Q308 151 308 165V198"
        stroke="#c9ffff"
        strokeWidth="3"
      />
      <ellipse cx="200" cy="120" rx="10" ry="4.5" fill="#adffff" />
      <g className="tassel" stroke="#c9ffff" fill="url(#fabric)">
        <path d="M305 198 297 236Q308 242 319 236L311 198Z" />
        <path d="M307 198 304 237M309 198 312 237" />
        <circle cx="308" cy="198" r="5" fill="#adffff" />
      </g>
    </g>
  )
}

function Network() {
  const layers = [3, 5, 4, 2].map((count, i) =>
    Array.from({ length: count }, (_, j) => [78 + i * 81, 135 + (j - (count - 1) / 2) * 42]),
  )
  return (
    <g>
      {layers
        .slice(1)
        .map((nodes, i) =>
          nodes.map(([x, y], j) =>
            layers[i].map(([px, py], k) => (
              <path
                key={i + '-' + j + '-' + k}
                className="sketch"
                pathLength="1"
                d={'M' + px + ' ' + py + 'L' + x + ' ' + y}
                stroke="#81f7ff"
                strokeOpacity={j === k ? 0.95 : 0.4}
              />
            )),
          ),
        )}
      {layers.map((nodes, i) =>
        nodes.map(([x, y], j) => (
          <g key={i + '-' + j} transform={'translate(' + x + ' ' + y + ')'}>
            <circle r="13" stroke="#afffff" fill="#072a47" />
            <circle
              className="neuron"
              style={{ animationDelay: -(i * 0.5 + j * 0.19) + 's' }}
              r="7"
              fill="url(#node-core)"
            />
          </g>
        )),
      )}
    </g>
  )
}

export function StudyArt({ university }: { university: boolean }) {
  return (
    <svg className="study-art" viewBox="0 0 400 340" fill="none" aria-hidden>
      {university && (
        <defs>
          <linearGradient id="fabric">
            {['#052039', '#14658a', '#083654', '#041224', '#1e8ba5'].map((color, i) => (
              <stop key={color} offset={i / 4} stopColor={color} />
            ))}
          </linearGradient>
          <linearGradient id="cap-top" x2=".8" y2=".9">
            <stop stopColor="#c3ffff" />
            <stop offset=".38" stopColor="#227797" />
            <stop offset="1" stopColor="#051d39" />
          </linearGradient>
          <radialGradient id="node-core" cx=".3" cy=".2" r=".9">
            <stop stopColor="#fff" />
            <stop offset=".5" stopColor="#88f6ff" />
            <stop offset="1" stopColor="#1586b4" />
          </radialGradient>
          <linearGradient id="glass" x2=".85" y2=".75">
            <stop stopColor="#72faff" stopOpacity=".55" />
            <stop offset=".52" stopColor="#104973" stopOpacity=".34" />
            <stop offset="1" stopColor="#7deeff" stopOpacity=".39" />
          </linearGradient>
        </defs>
      )}
      <g stroke="#96ecff" strokeWidth=".8">
        <path d="M30 245V120M370 245V120M200 330V30" strokeDasharray="2 6" opacity=".45" />
        {[2, 1, 0].map((i) => (
          <g key={i} className="glass-layer">
            <path
              transform={'translate(0 ' + i * 17 + ')'}
              d="M30 216 200 142 370 216 200 290Z"
              strokeOpacity={1 - i * 0.24}
              fill="url(#glass)"
              fillOpacity={1 - i * 0.35}
            />
          </g>
        ))}
        <ellipse className="study-orbit" cx="200" cy="216" rx="121" ry="51" strokeDasharray="5 6" />
      </g>
      <g className="study-focus">{university ? <Cap /> : <Network />}</g>
    </svg>
  )
}
