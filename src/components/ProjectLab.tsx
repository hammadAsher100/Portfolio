import { useState } from 'react'
import { projects } from '../data/projects'
import { huffman } from '../lib/huffman'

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
function Zip() {
  const [value, set] = useState('ABRACADABRA')
  const { edges, nodes, bits, codes } = huffman(value)
  return (
    <>
      <label>
        Text to encode · up to 12 characters
        <input maxLength={12} value={value} onChange={(e) => set(e.target.value)} />
      </label>
      {value && (
        <>
          <svg className="code-tree" aria-hidden viewBox="0 0 400 165">
            {edges.map(([a, b], i) => (
              <path d={'M' + a + ' L' + b} key={i} stroke="#73e6eb" />
            ))}
            {nodes.map(({ x, y, label }, i) => (
              <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
                <circle r={label ? 11 : 4} fill={label ? '#164665' : '#73e6eb'} />
                <text y="4" textAnchor="middle" fill="white">
                  {label}
                </text>
              </g>
            ))}
          </svg>
          <div role="status">
            <b>{bits} bits</b> · encoded payload<p>{codes.join('　')}</p>
          </div>
        </>
      )}
    </>
  )
}

const labs = [
  [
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
  [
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
  [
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
  [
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
  [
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
  [
    Zip,
    'Huffman tree',
    null,
    [
      'Start a compression or extraction task.',
      'Choose a file or folder.',
      'Assign shorter codes to frequent symbols.',
      'Store the compressed bitstream and decoding information.',
    ],
  ],
] as const

export function ProjectLab({ project }: { project: (typeof projects)[number] }) {
  const [demo, label, override, notes] = labs[projects.indexOf(project)]
  const [step, pick] = useState(0)
  const nodes = override ?? project.details[2].replace(/\.$/, '').split(' -> ')
  const Demo = demo
  return (
    <div className="lab" id="lab">
      <div className="experiment">
        <span className="mono">
          Interactive demo · {Demo === Zip ? 'Local input' : 'Simulated data'}
        </span>
        <h3>{label}</h3>
        <Demo />
      </div>
      <div className="pipeline">
        <span className="mono">Architecture · Select a step</span>
        {nodes.map((name, i) => (
          <button key={name} aria-pressed={i === step} onClick={() => pick(i)}>
            <svg viewBox="0 0 40 50" width="40" height="50" fill="none" aria-hidden>
              <path
                d={'M20 ' + (i === 0 ? 25 : 0) + 'V' + (i === nodes.length - 1 ? 25 : 50)}
                stroke="currentColor"
                opacity=".38"
              />
              {i < nodes.length - 1 && (
                <path className="flow" d="M20 25V50" stroke="currentColor" strokeWidth="2" />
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
