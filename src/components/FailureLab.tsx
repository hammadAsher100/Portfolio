import { useState } from 'react'
import type { projects } from '../data/projects'

type Project = (typeof projects)[number]
type Scenario = {
  title: string
  path: [string, string, string]
  trigger: string
  initial: string
  fault: string
  repair: string
  result: string
  source?: string
  reference?: string
}

export const scenarios: Partial<Record<Project['id'], Scenario>> = {
  medimind: {
    title: 'Inference service offline',
    path: ['Django', 'FastAPI', 'Result'],
    initial: 'The workspace sends a sample request to the inference service.',
    trigger: 'Disconnect FastAPI',
    fault:
      '503 · The proxy cannot reach FastAPI. No prediction is available. A timeout would return 504 instead.',
    repair: 'Reconnect and retry',
    result: 'The simulated service responds. The workspace can display a result again.',
    source: 'medimind-ai/backend/django/medimind/ai_proxy.py#L51-L61',
    reference: 'Proxy error handling',
  },
  medicore: {
    title: 'Two patients, one slot',
    path: ['Request', 'Slot check', 'Booking'],
    initial:
      'The first patient has booked 09:30. A second patient requests the same doctor on the same day.',
    trigger: 'Book 09:30 again',
    fault:
      'Conflict · The slot is occupied. The original booking stays in place and the second patient needs a different time.',
    repair: 'Choose 10:00',
    result: 'The example calendar has a free slot at 10:00. Both appointments now have separate times.',
    source: 'hms/routes/appointments.py#L134-L140',
    reference: 'Appointment check',
  },
  tartarus: {
    title: 'Impossible pressure reading',
    path: ['Sensor', 'Review', 'Report'],
    initial: 'A simulated sensor reports positive absolute pressure inside a hot reactor.',
    trigger: 'Inject −2 kPa',
    fault:
      'Flagged · Absolute pressure cannot be negative. The reading conflicts with the pressure rule in the agent prompt.',
    repair: 'Replay valid sample',
    result:
      'The positive sample passes this one rule. This replay uses a fixed check without calling an AI agent.',
    source: 'main.py#L235-L250',
    reference: 'Agent pressure rule',
  },
  bank: {
    title: 'Distribution drift',
    path: ['Batch', 'Drift gate', 'Release'],
    initial:
      'This example holds a release above a population stability index (PSI) of 0.20, the configured threshold.',
    trigger: 'Raise PSI to 0.31',
    fault:
      'Release held · The sample distribution changed. Review the new population and validate a retrained candidate.',
    repair: 'Test a new batch',
    result:
      'The new sample scores 0.09. It clears this illustrative drift gate. Other model checks are still required.',
    source: 'params.yaml#L48-L49',
    reference: 'Monitoring settings',
  },
  weather: {
    title: 'Malformed observation',
    path: ['Weather API', 'Parse', 'Chart'],
    initial: 'The chart needs a numeric temperature. Try a response with a missing measurement.',
    trigger: 'Send “N/A”',
    fault:
      'Invalid value · Plotting the string as zero would invent a temperature. Keep the gap until a valid reading arrives.',
    repair: 'Resend 29 °C',
    result:
      'The corrected sample is numeric and can be plotted. This is an illustrative validation strategy.',
  },
}
export function FailureLab({ scenario: s, project }: { scenario: Scenario; project: Project }) {
  const [stage, set] = useState(0)
  const failed = stage === 1
  const repo = project.links.find((link) => link.title === 'GitHub')?.href
  return (
    <div className="failure-lab" data-stage={stage}>
      <h4>{s.title}</h4>
      <div className="signal-route" key={stage}>
        {s.path.map((name, i) => (
          <div key={name}>
            <svg
              width="42"
              height="42"
              viewBox="0 0 44 44"
              fill="none"
              stroke="currentColor"
              aria-hidden
            >
              <circle cx="22" cy="22" r="20" strokeDasharray="2 3" />
              <circle cx="22" cy="22" r="15" fill="#071b30" />
              <path
                strokeWidth="2"
                d={
                  failed && i === 1
                    ? 'M17 17l10 10m0-10L17 27'
                    : failed && i === 2
                      ? 'M16 22H28'
                      : stage === 2
                        ? 'M14 22l6 6 10-12'
                        : 'M16 22H28m-6-6 6 6-6 6'
                }
              />
            </svg>
            {name}
          </div>
        ))}
      </div>
      <p role="status">
        <strong>{['Ready', 'Stopped', 'Recovered'][stage]}</strong> ·{' '}
        {[s.initial, s.fault, s.result][stage]}
      </p>
      <button type="button" onClick={() => set((stage + 1) % 3)}>
        {[s.trigger, s.repair, 'Reset simulation'][stage]}
      </button>
      <small>Illustrative inputs and recovery. No live requests.</small>
      {repo && s.source && (
        <a href={repo.replace(/\/$/, '') + '/blob/main/' + s.source} target="_blank" rel="noreferrer">
          {s.reference} ↗
        </a>
      )}
    </div>
  )
}
