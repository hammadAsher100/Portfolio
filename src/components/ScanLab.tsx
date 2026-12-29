import { useRef, useEffect, useState } from 'react'

// Small procedural phantoms keep all data synthetic. The 3 × 3 kernels run on the
// same pixels shown in the first plane. No patient data or model downloads.
const kernels = [
  [-1, 0, 1, -2, 0, 2, -1, 0, 1],
  [-1, -2, -1, 0, 0, 0, 1, 2, 1],
  [0, -1, 0, -1, 4, -1, 0, -1, 0],
]
type Scan = 'Chest' | 'CT' | 'MRI'
function render(planes: HTMLDivElement, scan: Scan, slice: number) {
  const n = 72
  const values = new Float32Array(n * n)
  const z = (slice - 5) / 8
  for (let i = 0; i < values.length; i++) {
    const x = ((i % n) - 36) / 34,
      y = (Math.floor(i / n) - 36) / 34
    const r = x * x + y * y + z * z
    const u = Math.abs(x)
    const ridge = Math.sin(23 * y + 4 * Math.sin(6 * x + z) + 3 * Math.cos(7 * y + z))
    let v = 0
    if (scan === 'MRI' && r + x * x * 0.33 < 0.94) {
      v = r + x * x * 0.33 > 0.85 ? 0.93 : 0.5 + 0.14 * ridge + 0.08 * Math.sin(30 * x + 12 * y)
      if (u < 0.024 || (u - 0.16 + 0.09 * Math.cos(7 * y)) ** 2 * 12 + y * y < 0.092) v = 0.08
    }
    if (scan === 'Chest' && u < 0.77 && Math.abs(y) < 0.86) {
      v = 0.18 + 0.12 * Math.cos(24 * y + u * 3) + 0.12 * (1 - u)
      if ((u - 0.36) ** 2 * 5 + y * y < 0.56) v += 0.21
      if (u < 0.06) v = 0.8
      v += 0.48 * Math.exp(-28 * ((x - (slice > 4 ? 0.36 : -0.4)) ** 2 + (y - z) ** 2))
    }
    if (scan === 'CT' && r + 0.75 * y * y < 0.98) {
      v = r + 0.75 * y * y > 0.88 ? 0.8 : 0.21 + 0.05 * ridge
      if ((u - 0.44) ** 2 * 1.8 + (y - 0.13) ** 2 < 0.078 - z * z * 0.2) v = 0.65
      if (u * u + (y - 0.33) ** 2 < 0.023) v = 0.95
    }
    values[i] = v
  }
  planes.querySelectorAll('canvas').forEach((canvas, layer) => {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const pixels = ctx.createImageData(n, n)
    const k = kernels[layer - 1]
    for (let i = 0; i < values.length; i++) {
      let v = values[i]
      if (k) {
        v = 0
        // Exclude the one-pixel border so a kernel never wraps to the next row.
        if (i >= n && i < values.length - n && i % n > 0 && i % n < n - 1) {
          for (let j = 0; j < 9; j++) v += k[j] * values[i + (j % 3) - 1 + (Math.floor(j / 3) - 1) * n]
          v = Math.abs(v)
        }
      }
      const offset = i * 4
      pixels.data[offset] = v * 176
      pixels.data[offset + 1] = v * 248
      pixels.data[offset + 2] = v * 255
      pixels.data[offset + 3] = 255
    }
    ctx.putImageData(pixels, 0, 0)
  })
}

function Network({ filter }: { filter: number }) {
  return (
    <svg
      className="cnn-space"
      viewBox="0 0 360 90"
      stroke="currentColor"
      fill="none"
      aria-label="Illustrated network from image to filters, pooled features and class output"
      role="img"
    >
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          className="synapse"
          data-on={filter === i}
          d={'M38 44L132 ' + (23 + i * 22) + 'L234 ' + (34 + i * 12) + 'L320 44'}
          pathLength="1"
        />
      ))}
      {[1, 3, 2, 1].map((count, col) => (
        <g key={col} transform={'translate(' + (36 + col * 94) + ' 44)'}>
          <g className="sheet-in" style={{ animationDelay: col * 95 + 'ms' }}>
            {Array.from({ length: count }, (_, i) => (
              <g
                key={i}
                transform={
                  'translate(' +
                  (i - (count - 1) / 2) * 8 +
                  ' ' +
                  (i - (count - 1) / 2) * (col === 1 ? 16 : 10) +
                  ') skewY(-19)'
                }
              >
                <rect
                  x="-13"
                  y="-15"
                  width="26"
                  height="30"
                  rx="3"
                  fill={col === 1 && i === filter ? '#74fff0' : '#073452'}
                />
                <path
                  d="M-5 -15v30M5 -15v30M-13 -5h26M-13 5h26"
                  stroke={col === 1 && i === filter ? '#073452' : '#6ddedb'}
                  opacity=".6"
                />
              </g>
            ))}
          </g>
        </g>
      ))}
    </svg>
  )
}
export function FeatureMaps({ scan, slice }: { scan: Scan; slice: number }) {
  const [filter, set] = useState(0)
  const planes = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (planes.current) render(planes.current, scan, slice)
  }, [scan, slice])
  return (
    <div className="feature-lab">
      <div className="mono">Simulated input · 3 × 3 convolution</div>
      <div className="map-planes" ref={planes} key={scan === 'Chest' ? slice : scan}>
        {['Input', 'Vertical', 'Horizontal', 'Edges'].map((label, i) => (
          <button
            type="button"
            key={label}
            disabled={!i}
            aria-pressed={i ? filter === i - 1 : undefined}
            onClick={() => set(i - 1)}
          >
            <canvas width="72" height="72" aria-hidden style={{ animationDelay: i * 85 + 'ms' }} />
            {label}
          </button>
        ))}
      </div>
      {scan === 'Chest' && <Network filter={filter} key={'network-' + slice} />}
      <div className="kernel">
        <code>
          {[0, 3, 6]
            .map((i) =>
              kernels[filter]
                .slice(i, i + 3)
                .map((v) => String(v).padStart(2))
                .join(' '),
            )
            .join('\n')}
        </code>
        <span role="status">
          {
            [
              'Vertical edges stand out where brightness changes from left to right.',
              'Horizontal edges stand out where brightness changes from top to bottom.',
              'The Laplacian highlights sharp changes in any direction.',
            ][filter]
          }
        </span>
      </div>
    </div>
  )
}

const examples = [
  [48, 31, 16, 5],
  [29, 42, 21, 8],
  [16, 28, 43, 13],
  [9, 19, 31, 41],
]
export function SliceExplorer() {
  const [slice, select] = useState(5)
  const [hybrid, switchModel] = useState(true)
  const example = examples[Math.floor((slice - 1) / 3)]
  const scores = hybrid ? example : example.map((p, i) => p + [4, -3, 1, -2][i])
  return (
    <div className="slice-explorer">
      <span className="mono">MRI simulator · Synthetic slices</span>
      <label>
        Slice {slice} / 12
        <input
          type="range"
          aria-label="MRI slice"
          min="1"
          max="12"
          value={slice}
          onChange={(e) => select(+e.target.value)}
        />
      </label>
      <FeatureMaps scan="MRI" slice={slice} />
      <div className="options">
        {['Model A', 'Model B'].map((label, i) => (
          <button key={label} aria-pressed={hybrid === !!i} onClick={() => switchModel(!!i)}>
            {label}
          </button>
        ))}
      </div>
      <div className="signal-chain" key={String(hybrid)}>
        {(hybrid
          ? ['ConvNeXt V2 + ResNet-18', 'Fusion', 'Softmax']
          : ['ConvNeXt V2', 'Pooling', 'Softmax']
        ).map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
      <p>Simulated probabilities · Illustrative values only</p>
      <div className="sim-scores" role="status">
        {['Non-demented', 'Very mild', 'Mild', 'Moderate'].map((s, i) => (
          <div key={s}>
            {s}
            <span>
              <i style={{ transform: 'scaleX(' + scores[i] / 100 + ')' }} />
            </span>
            {scores[i]}%
          </div>
        ))}
      </div>
    </div>
  )
}
