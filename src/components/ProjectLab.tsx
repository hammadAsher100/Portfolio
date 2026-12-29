import { FeatureMaps, SliceExplorer } from './ScanLab'
import { useState, useEffect, useRef } from 'react'
import { record } from '../lib/voyage'
import { projects } from '../data/projects'

function Choice({
  labels,
  selected,
  choose,
}: {
  labels: string[]
  selected: number
  choose: (index: number) => void
}) {
  return (
    <div className="options">
      {labels.map((text, i) => (
        <button key={text} aria-pressed={selected === i} onClick={() => choose(i)}>
          {text}
        </button>
      ))}
    </div>
  )
}

function Plot({ values }: { values: number[] }) {
  const lo = Math.min(...values),
    range = Math.max(1, Math.max(...values) - lo)
  const points = values.map((v, i) => [
    10 + (i * 380) / (values.length - 1),
    105 - ((v - lo) * 82) / range,
  ])
  const line = 'M' + points.join(' L')
  return (
    <svg className="lab-plot" aria-hidden viewBox="0 0 400 128" fill="none">
      <defs>
        <linearGradient id="tide-ink" x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".42" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={line + ' V126 H10Z'} fill="url(#tide-ink)" />
      <path d={line} stroke="currentColor" strokeWidth="2" />
      {points.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === points.length - 1 ? 5 : 2.8} fill="#efffff" />
      ))}
    </svg>
  )
}
function Dial({
  label,
  value,
  min,
  max,
  set,
  unit = '',
}: {
  label: string
  value: number
  min: number
  max: number
  set: (v: number) => void
  unit?: string
}) {
  return (
    <label>
      {label}{' '}
      <b>
        {value}
        {unit}
      </b>
      <input type="range" value={value} min={min} max={max} onChange={(e) => set(+e.target.value)} />
    </label>
  )
}
function Sensor() {
  const [v, set] = useState(74)
  const gap = Math.abs(v - 48)
  return (
    <>
      <Dial label="Sensor 07" unit=" °C" min={20} max={95} value={v} set={set} />
      <Plot values={[42, 43, 41, 45, 43, 41, 46, 47, 45, 48, 46, 48, v]} />
      <div aria-live="polite">
        <b>Observer</b> · {gap} °C from the last reading.
        <br />
        <b>Reviewer</b> ·{' '}
        {v < 40 || v > 55 ? 'Outside the 40–55 °C operating range.' : 'Within the operating range.'}
        <p>
          Verdict ·{' '}
          {gap > 12 ? 'Flag sudden change' : v < 40 || v > 55 ? 'Check calibration' : 'Accept reading'}
        </p>
      </div>
    </>
  )
}
function Pipeline() {
  const [drift, set] = useState(7)
  return (
    <>
      <Dial label="Feature drift" unit="%" value={drift} min={0} max={40} set={set} />
      <div className="gates">
        {['Version data', 'Train model', 'Check drift', drift > 10 ? 'Retrain' : 'Deploy API'].map(
          (name, i) => (
            <span key={name}>
              <b>{i === 3 && drift > 10 ? '↺' : '✓'}</b> {name}
            </span>
          ),
        )}
      </div>
      <p role="status">
        {drift > 10
          ? 'Release held. Retrain on the new distribution.'
          : 'Quality gate passed. The model can serve predictions.'}{' '}
        Sample limit · 10%
      </p>
    </>
  )
}
function Clinic() {
  const [role, set] = useState(0)
  const [booked, book] = useState(false)
  const [stock, store] = useState(18)
  return (
    <>
      <Choice labels={['Patient', 'Pharmacy', 'Admin']} selected={role} choose={set} />
      <h4>{['Book a visit', 'Manage inventory', 'Daily overview'][role]}</h4>
      <p role="status">
        {role !== 1 && '09:30 · ' + (booked ? 'Appointment confirmed' : 'Available')}{' '}
        {role === 2 && ' / '}
        {role !== 0 && 'Supply kits · ' + stock + ' in stock'}
      </p>
      {role === 0 && (
        <button onClick={() => book(!booked)}>{booked ? 'Cancel appointment' : 'Reserve time'}</button>
      )}
      {role === 1 && <button onClick={() => store(stock + 1)}>Add supply kit</button>}
    </>
  )
}
function Markets() {
  const [series, set] = useState(0)
  const [day, select] = useState(6)
  const values = series ? [102, 98, 103, 106, 101, 109, 107] : [29, 33, 32, 34, 31, 28, 30]
  return (
    <>
      <Choice labels={['Karachi weather', 'Market index']} selected={series} choose={set} />
      <h4 aria-live="polite">
        Day {day + 1} · {values[day]}
        {series ? ' points' : ' °C'}
      </h4>
      <Plot values={values.slice(0, day + 1)} />
      <Dial label="Through day" value={day + 1} min={2} max={7} set={(v) => select(v - 1)} />
    </>
  )
}
function CinemaSeats() {
  const [time, set] = useState(0)
  const [seats, pick] = useState<string[]>([])
  return (
    <>
      <Choice
        labels={['16:00', '19:30', '22:00']}
        selected={time}
        choose={(i) => {
          set(i)
          pick([])
        }}
      />
      <div className="seats">
        {Array.from({ length: 18 }, (_, i) => {
          const name = 'ABC'[Math.floor(i / 6)] + (1 + (i % 6))
          const taken = (i + time * 3) % 7 === 2
          return (
            <button
              key={name}
              disabled={taken}
              aria-label={'Seat ' + name}
              aria-pressed={seats.includes(name)}
              onClick={() =>
                pick(seats.includes(name) ? seats.filter((s) => s !== name) : [...seats, name])
              }
            >
              {name}
            </button>
          )
        })}
      </div>
      <p role="status">
        {seats.length ? 'Selected · ' + seats.join(', ') : 'Choose seats for this show.'}
      </p>
    </>
  )
}
function Reveal({ value, set, label }: { value: number; set: (x: number) => void; label: string }) {
  return (
    <>
      <i className="split-line" style={{ left: value + '%' }} aria-hidden />
      <input
        className="split-range"
        aria-label={label}
        aria-valuetext={value + ' percent revealed'}
        type="range"
        min="0"
        max="100"
        value={value}
        onChange={(e) => set(e.target.valueAsNumber)}
      />
      <div className="split-labels mono" aria-hidden>
        <span>{label}</span>
        <span>Original</span>
      </div>
    </>
  )
}
function MediMind() {
  const [sample, setSample] = useState(0)
  const [task, choose] = useState(0)
  const [overlay, toggle] = useState(true)
  const [reveal, setReveal] = useState(69)
  return (
    <>
      <Choice labels={['X-ray CNN', 'Heart ANN', 'Report OCR']} selected={task} choose={choose} />
      {task === 0 && <Choice labels={['X-ray 01', 'X-ray 02']} selected={sample} choose={setSample} />}
      <div className="split-view">
        <svg
          key={task + sample * 3}
          className="model-view"
          viewBox="0 0 360 154"
          fill="none"
          stroke="currentColor"
          aria-hidden
        >
          {task === 0 ? (
            <g>
              <defs>
                <radialGradient id="lung-light">
                  <stop stopColor="white" />
                  <stop offset=".38" stopColor="#70fbfd" />
                  <stop offset="1" stopColor="#0acaff" stopOpacity="0" />
                </radialGradient>
                <clipPath id="scan-split">
                  <rect width={3.6 * reveal} height="154" />
                </clipPath>
              </defs>
              {[-1, 1].map((sign) => (
                <g key={sign} transform={'translate(180 0) scale(' + sign + ' 1)'}>
                  <path d="M11 80C10 22 36 6 52 25S95 123 72 135Q51 145 17 119Z" fill="#1d728455" />
                  <path d="M0 4V54L32 86M16 70L46 61M23 78L25 100" strokeWidth="3" />
                  {Array.from({ length: 7 }, (_, i) => (
                    <path key={i} d={'M4 ' + (30 + i * 13) + 'q52 -19 81 12'} opacity=".43" />
                  ))}
                </g>
              ))}
              <ellipse
                cx={sample ? 136 : 224}
                cy={sample ? 62 : 98}
                rx="23"
                ry="15"
                fill="#b5eeff44"
                stroke="none"
              />
              {overlay && (
                <g clipPath="url(#scan-split)">
                  <circle
                    cx={sample ? 136 : 224}
                    cy={sample ? 62 : 98}
                    r="38"
                    fill="url(#lung-light)"
                    stroke="none"
                  />
                  <circle
                    cx={sample ? 211 : 147}
                    cy="72"
                    r="20"
                    fill="url(#lung-light)"
                    opacity=".45"
                    stroke="none"
                  />
                </g>
              )}
            </g>
          ) : task === 1 ? (
            <g>
              {[5, 7, 4, 1].map((count, i) => (
                <g key={i}>
                  {Array.from({ length: count }, (_, j) => {
                    const y = 77 + (j - (count - 1) / 2) * 20,
                      x = 52 + i * 86
                    const next = [7, 4, 1, 0][i]
                    return (
                      <g key={j}>
                        {Array.from({ length: next }, (_, k) => (
                          <line
                            key={k}
                            x1={x}
                            y1={y}
                            x2={x + 86}
                            y2={77 + (k - (next - 1) / 2) * 20}
                            opacity=".3"
                          />
                        ))}
                        <circle
                          cx={x}
                          cy={y}
                          r={i === 3 ? 10 : 5}
                          fill={i === 3 ? 'currentColor' : '#075670'}
                        />
                      </g>
                    )
                  })}
                </g>
              ))}
            </g>
          ) : (
            <g>
              <rect x="84" y="10" width="102" height="134" rx="8" fill="#104258" />
              {Array.from({ length: 6 }, (_, i) => (
                <path
                  key={i}
                  d={'M101 ' + (30 + i * 18) + 'h' + (i % 3 === 0 ? 32 : 66)}
                  strokeWidth="4"
                />
              ))}
              <path d="M187 74h43l-8 -8m8 8l-8 8" />
              <path d="M241 46h52M241 72h39M241 98h54" strokeWidth="6" />
            </g>
          )}
        </svg>
        {task === 0 && overlay && <Reveal label="Heatmap" value={reveal} set={setReveal} />}
      </div>
      <div role="status">
        <b>
          {['MobileNetV2 · Grad-CAM', 'Dense network · 64 → 32 → 1', 'Document → extracted text'][task]}
        </b>
        <p>
          {
            [
              overlay
                ? 'This simulated heatmap highlights a region in the selected illustration.'
                : 'Show the simulated heatmap to inspect the example.',
              'The project’s research ANN passes encoded features through two hidden layers and a sigmoid output.',
              'The report workflow extracts text from a PDF or image before comparing it with earlier reports.',
            ][task]
          }
        </p>
      </div>
      {task === 0 && (
        <>
          <button onClick={() => toggle(!overlay)}>{overlay ? 'Hide heatmap' : 'Show heatmap'}</button>
          <FeatureMaps scan="Chest" slice={sample ? 3 : 7} />
        </>
      )}
    </>
  )
}
function Kidney() {
  const [slice, scan] = useState(5)
  const [route, choose] = useState(0)
  const [opacity, set] = useState(76)
  const [reveal, setReveal] = useState(76)
  return (
    <>
      <Choice labels={['Stone', 'Cyst', 'Tumor', 'Normal']} selected={route} choose={choose} />
      <Dial label="CT slice" value={slice} min={1} max={9} set={scan} />
      <div className="split-view">
        <svg className="model-view" viewBox="0 0 360 154" fill="none" stroke="currentColor" aria-hidden>
          <defs>
            <clipPath id="mask-split">
              <rect width={3.6 * reveal} height="154" />
            </clipPath>
          </defs>
          <g
            transform={
              'translate(180 77) scale(' + (1 - 0.012 * (slice - 5) ** 2) + ') translate(-180 -77)'
            }
          >
            <ellipse cx="180" cy="77" rx="133" ry="70" fill="#07121d" stroke="#80a1b3" />
            <ellipse cx="180" cy="77" rx="124" ry="62" stroke="#4a657b" strokeWidth="4" />
            {[-1, 1].map((sign) => (
              <g key={sign} transform={'translate(180 0) scale(' + sign + ' 1)'}>
                <path d="M19 49Q40 3 88 45Q131 88 92 92Q63 93 19 49Z" fill="#395268" stroke="#5b778c" />
                <path
                  d="M39 91C16 95 35 124 63 117C98 110 84 60 60 79Q51 88 39 91Z"
                  fill="#a3bccb"
                  stroke="#f8feff"
                />
                <path d="M40 97Q64 97 65 85Q72 104 43 109" fill="#506876" stroke="#48697e" />
              </g>
            ))}
            <circle cx="180" cy="104" r="16" fill="#bdd1dd" stroke="#48697e" />
            {route < 3 && (
              <g
                key={route}
                opacity={opacity / 100}
                fill="#00eefd"
                stroke="white"
                clipPath="url(#mask-split)"
              >
                {route === 0 ? (
                  <circle cx="237" cy="100" r="5" />
                ) : route === 1 ? (
                  <circle cx="115" cy="92" r="12" />
                ) : (
                  <path d="M222 96q7 -18 18 -5t-2 21t-16 -16" />
                )}
              </g>
            )}
          </g>
        </svg>
        {route !== 3 && <Reveal label="Mask" value={reveal} set={setReveal} />}
      </div>
      <div role="status">
        <b>
          {
            [
              'Stone → ResNet-18 U-Net',
              'Cyst → YOLO11s-seg',
              'Tumor → U-Net++',
              'Normal → Skip segmentation',
            ][route]
          }
        </b>
        <p>
          {route === 3
            ? 'No specialist model runs on this path.'
            : 'The selected specialist returns a mask at the original image size.'}
        </p>
      </div>
      <FeatureMaps scan="CT" slice={slice} />
      <div className="signal-chain" key={route}>
        <span>CT slice</span>
        <span>ResNet-18</span>
        <span>{['U-Net', 'YOLO', 'U-Net++', 'No mask'][route]}</span>
      </div>
      {route !== 3 && (
        <Dial label="Overlay opacity" value={opacity} min={0} max={100} set={set} unit="%" />
      )}
    </>
  )
}
function Lightbox() {
  const [metric, choose] = useState(0)
  const [stage, pick] = useState(0)
  const scores = [
    [[80.61, 82.48]],
    [
      [86.7, 89.1],
      [71.9, 74.4],
      [79.7, 78.1],
      [100, 100],
    ],
    [
      [85.8, 87.8],
      [75.4, 77.5],
      [73.6, 74.3],
      [100, 100],
    ],
  ]
  const values = scores[metric][metric === 0 ? 0 : stage]
  return (
    <>
      <Choice labels={['Accuracy', 'Recall', 'F1 score']} selected={metric} choose={choose} />
      {metric !== 0 && (
        <Choice
          labels={['Non-demented', 'Very mild', 'Mild', 'Moderate']}
          selected={stage}
          choose={pick}
        />
      )}
      <div className="comparison" role="status">
        {['A · ConvNeXt V2-Femto', 'B · Hybrid ResNet-18'].map((label, i) => (
          <div key={label}>
            <div>
              {label} <b>{values[i]}%</b>
            </div>
            <div className="score">
              <i style={{ width: values[i] + '%' }} />
            </div>
          </div>
        ))}
        <p>
          {metric === 0
            ? 'Accuracy across all 913 test images.'
            : stage === 3
              ? 'Only eight test images carried this label.'
              : metric === 1
                ? 'Recall measures the share of images with the selected label that the model found.'
                : 'F1 combines precision and recall for the selected label.'}
        </p>
      </div>
      <p>v3 · Results on the project’s reused test set.</p>
      <SliceExplorer />
    </>
  )
}
const labs = {
  medimind: [
    MediMind,
    'Explore MediMind',
    null,
    [
      'Choose an assessment, an X-ray or a document in the authenticated workspace.',
      'Send the request to the dedicated inference service.',
      'Route each input to its own model or document processor.',
      'Show Grad-CAM for the X-ray model or feature contributions for supported tabular models.',
      'Review saved results in chronological order.',
    ],
  ],
  alzheimer: [
    Lightbox,
    'Compare MRI models',
    null,
    [
      'Choose a bundled sample or a single image in the app.',
      'Check the model version, input size and label order before inference.',
      'Run ConvNeXt V2-Femto or the hybrid that combines it with ResNet-18.',
      'Compute a probability for each of the four dataset labels.',
      'Inspect the scan, model responses and evaluation tables side by side.',
    ],
  ],
  kidney: [
    Kidney,
    'Route a CT slice',
    null,
    [
      'Start with an example CT slice.',
      'Check the file format, dimensions and appearance.',
      'Classify the image into one of four categories.',
      'Use the matching segmentation network or skip segmentation for a normal prediction.',
      'Return an indexed mask and show it over the original slice.',
    ],
  ],

  tartarus: [
    Sensor,
    'Sensor debate',
    ['Sensor input', 'Binary parser', 'AI agents', 'Debate', 'Anomaly verdict', 'Evidence'],
    [
      'Read a temperature sample.',
      'Decode the sensor packet into measurements.',
      'Compare observations with the expected range.',
      'Challenge the initial reading with a second interpretation.',
      'Decide whether to flag the reading.',
      'Record the reasons in a report.',
    ],
  ],
  bank: [
    Pipeline,
    'Deployment gate',
    null,
    [
      'Collect campaign records.',
      'Track versions of data and processing steps.',
      'Fit a subscription classifier.',
      'Compare experiments and version the model.',
      'Expose a prediction endpoint.',
      'Explore the prediction in a web app.',
    ],
  ],
  medicore: [
    Clinic,
    'Hospital desk',
    null,
    [
      'Route requests to role-specific controllers.',
      'Store appointments and inventory.',
      'Render the appropriate workspace.',
      'Serve the Flask application.',
    ],
  ],
  weather: [
    Markets,
    'Seven days of data',
    null,
    [
      'Read weather and market observations.',
      'Normalize timestamps and clean columns.',
      'Plot the selected data series.',
      'Serve interactive charts.',
    ],
  ],
  cinema: [
    CinemaSeats,
    'Select a screening',
    null,
    [
      'Choose a movie or screening.',
      'Request its showtimes.',
      'Read the stored schedule.',
      'Highlight seats in the browser.',
    ],
  ],
} as const

export function architecture(project: (typeof projects)[number]) {
  return labs[project.id][2] ?? project.details[2].replace(/\.$/, '').split(' -> ')
}
export function ProjectLab({ project }: { project: (typeof projects)[number] }) {
  const [demo, label, , notes] = labs[project.id]
  const [step, pick] = useState(0)
  const nodes = architecture(project)
  const pipeline = useRef<HTMLDivElement>(null!)
  useEffect(() => {
    const el = pipeline.current
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        el.classList.add('assembled')
        observer.disconnect()
      }
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const Demo = demo
  return (
    <div className="lab" id="lab">
      <div
        className="experiment"
        onClick={(e) => {
          if ((e.target as Element).closest('button')) record('demos', project.id)
        }}
        onInput={() => record('demos', project.id)}
      >
        <span className="mono">
          Interactive demo ·{' '}
          {project.id === 'alzheimer'
            ? 'Published benchmark'
            : project.category === 'medical'
              ? 'Illustration'
              : 'Simulated data'}
        </span>
        <h3>{label}</h3>
        <Demo />
        {project.category === 'medical' && (
          <p className="education-only">Educational display only. No medical assessment.</p>
        )}
      </div>
      <div className="pipeline" id="project-flow" ref={pipeline}>
        <span className="mono">Architecture · Select a step</span>
        {nodes.map((name, i) => (
          <button
            key={name}
            style={{ animationDelay: i * 65 + 'ms' }}
            aria-pressed={i === step}
            onClick={() => pick(i)}
          >
            <svg viewBox="0 0 40 50" width="40" height="50" fill="none" aria-hidden>
              <path
                d={'M20 ' + (i === 0 ? 25 : 0) + 'V' + (i === nodes.length - 1 ? 25 : 50)}
                stroke="currentColor"
                opacity=".38"
              />
              {(step === i || step === i + 1) && (
                <path
                  className="flow"
                  d={'M20 ' + (i === 0 ? 25 : 0) + 'V' + (i === nodes.length - 1 ? 25 : 50)}
                  stroke="currentColor"
                  strokeWidth="2"
                />
              )}
              <circle cx="20" cy="25" r="7" fill="#031627" stroke="currentColor" />
              {step === i && <circle cx="20" cy="25" r="4" fill="currentColor" />}
            </svg>
            <small className="mono">0{i + 1}</small>
            {name}
          </button>
        ))}
        <p role="status">{notes[step]}</p>
      </div>
    </div>
  )
}
