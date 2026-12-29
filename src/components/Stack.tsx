import { useState } from 'react'
import { useEngineering, useLog, record } from '../lib/voyage'
import { projectById, projects } from '../data/projects'
import type { GalleryControls } from './Gallery'
import { profile } from '../data/profile'
import { Heading } from './Chapters'

const tools = {
  Python: [
    'M12 11H6Q2 11 2 16V20Q2 25 7 25H10V22Q10 18 15 18H22Q26 18 26 14V7Q26 3 18 3T10 7V11H20M15 7h.1M26 11H29Q34 11 34 16V20Q34 25 30 25H16M10 25V29Q10 33 18 33T26 29V25M21 29h.1',
    'I use Python to build AI agents and process live weather and market data.',
  ],
  'Machine Learning': [
    'M7 7L18 5L29 18L18 31L7 29L18 18ZM7 7L18 31M7 29L18 5M18 18H29M7 7v22',
    'I train and evaluate models to predict which customers will respond to a bank campaign.',
  ],
  LangChain: [
    'M15 11L19 7A7 7 0 0 1 29 17L24 22Q20 26 15 22M21 25L17 29A7 7 0 0 1 7 19L12 14Q16 10 21 14M13 23L23 13',
    'Connect language models to documents, external tools and multi-step workflows.',
  ],
  'Vector DBs': [
    'M5 9C5 2 31 2 31 9S5 16 5 9V27C5 34 31 34 31 27V9M5 18C5 25 31 25 31 18',
    'Find related documents by comparing the meaning of a query with stored embeddings.',
  ],
  React: [
    'M2 18a16 6 0 1 0 32 0a16 6 0 1 0-32 0M10 4a16 6 60 1 0 16 28a16 6 60 1 0-16-28M26 4a16 6 120 1 0-16 28a16 6 120 1 0 16-28M17 18h2',
    'React keeps this portfolio’s project galleries, filters and interactive diagrams in sync.',
  ],
  FastAPI: [
    'M32 18a14 14 0 1 1-28 0a14 14 0 1 1 28 0ZM21 8L11 20H17L15 28L25 16H19Z',
    'I serve predictions from the bank marketing model through a Python API.',
  ],
  Docker: [
    'M3 19H26Q27 15 30 13L33 17Q29 22 26 22C23 32 5 33 3 19ZM6 19V14H26V19M11 19V9H21V19M16 19V4H21V9',
    'I package model services and their dependencies so they run consistently across environments.',
  ],
  'GitHub Actions': [
    'M4 10a6 6 0 1 0 12 0a6 6 0 1 0-12 0M8 10L10 12L13 8M16 10H21Q27 10 27 16V20M21 26a6 6 0 1 0 12 0a6 6 0 1 0-12 0M15 26H10Q7 26 7 23V16',
    'I automate checks on code changes in projects like MediCore and this portfolio.',
  ],
  AWS: [
    'M10 23A6 6 0 0 1 9 11A9 9 0 0 1 26 13A5 5 0 0 1 26 23ZM6 27Q18 35 30 27M26 27H30V31',
    'Cloud storage and on-demand computing for datasets, applications and trained models.',
  ],
  MLflow: [
    'M5 26A15 15 0 0 1 26 5M31 10A15 15 0 0 1 10 31M5 20V26L11 24M25 12L31 10V16M10 21L16 15L21 20L26 15',
    'I track training runs and compare model parameters and metrics for the bank marketing pipeline.',
  ],
} as const

// Each route follows a project implementation or labels a general concept.
const paths = {
  Python: ['Django', 'FastAPI', 'Flask'],
  'Machine Learning': ['TensorFlow', 'PyTorch', 'MLflow'],
  LangChain: ['Prompt', 'Tool call', 'Response'],
  'Vector DBs': ['Embedding', 'Similarity search', 'Results'],
  React: ['State', 'Components', 'Browser'],
  FastAPI: ['Request', 'Validation', 'Prediction'],
  Docker: ['Compose', 'Containers', 'EC2'],
  'GitHub Actions': ['Push', 'Tests', 'Deploy'],
  AWS: ['S3', 'EC2', 'FastAPI'],
  MLflow: ['Training', 'Metrics', 'Registry'],
} as const
function SymbolPath({ name }: { name: keyof typeof tools }) {
  return (
    <path
      d={tools[name][0]}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.2"
      stroke="currentColor"
      fill="none"
    />
  )
}

function Layers({ index }: { index: number }) {
  return (
    <svg className="layers" aria-hidden viewBox="-210 -185 420 370" fill="none">
      <defs>
        <linearGradient id="glass" x2="1" y2=".8">
          <stop stopColor="#41e6ff" stopOpacity=".55" />
          <stop offset=".35" stopColor="#124475" stopOpacity=".83" />
          <stop offset=".66" stopColor="#052440" stopOpacity=".95" />
          <stop offset="1" stopColor="#55eeff" stopOpacity=".56" />
        </linearGradient>
        <linearGradient id="rim">
          <stop stopColor="#64e8ff" />
          <stop offset=".08" stopColor="#103371" />
          <stop offset=".47" stopColor="#2384ac" />
          <stop offset=".5" stopColor="#bcffff" />
          <stop offset=".53" stopColor="#3db5dd" />
          <stop offset=".87" stopColor="#062047" />
          <stop offset="1" stopColor="#7bfffc" />
        </linearGradient>
        <path
          id="plate"
          d="M-146 -10L-20 -77Q0 -87 20 -77L146 -10Q165 0 146 10L20 77Q0 87 -20 77L-146 10Q-165 0 -146 -10Z"
        />
        <pattern id="matrix" width="16" height="9" patternUnits="userSpaceOnUse">
          <circle r="1.1" cx="8" cy="4.5" fill="#aafcff" />
        </pattern>
      </defs>
      <ellipse cy="77" rx="204" ry="104" stroke="#86cbff55" strokeDasharray="1 7" strokeWidth="3" />
      <ellipse cy="77" rx="185" ry="92" stroke="#8bdfff55" />
      <g className="hovering">
        {[4, 3, 2, 1, 0].map((i) => {
          const level = index % 5
          return (
            <g
              key={i}
              className="sheet"
              style={{
                transform:
                  'translateY(' + ((i - 2) * 33 + (i < level ? -12 : i > level ? 12 : 0)) + 'px)',
                color: i === level ? '#a8ffff' : '#5cafd4',
              }}
            >
              <use href="#plate" y="9" fill="#021327" stroke="currentColor" />
              <path
                d="M-155 0V9Q-155 14 -146 19L-20 86Q0 96 20 86L146 19Q155 14 155 9V0Z"
                fill="url(#rim)"
              />
              <use href="#plate" fill="url(#glass)" stroke="currentColor" />
              <use href="#plate" fill="url(#matrix)" opacity=".45" transform="scale(.9)" />
              {i === level && (
                <use className="trace" href="#plate" stroke="currentColor" strokeWidth="3" />
              )}
              {i === 0 && (
                <g key={index} transform="scale(3.7 2.7) translate(-18 -18)" color="#ebffff">
                  <SymbolPath name={profile.stack[index]} />
                </g>
              )}
            </g>
          )
        })}
      </g>
    </svg>
  )
}

export function Stack({ openProject }: { openProject: GalleryControls['open'] }) {
  const engineering = useEngineering()
  const { tools: seen } = useLog()
  const [index, setIndex] = useState(0)
  const [framework, trace] = useState('')
  function select(i: number) {
    trace('')
    setIndex(i)
    record('tools', profile.stack[i])
  }
  const name = profile.stack[index]
  const examples = framework
    ? projects.filter((p) => p.tech.some((t) => t === framework))
    : name === 'Machine Learning'
      ? [projectById('bank'), projectById('medimind')]
      : projects.filter((p) => p.tech.some((tech) => tech === name || tech.startsWith(name + ' ')))
  const connected = (tool: string) =>
    examples.some((p) => p.tech.some((t) => t === tool || t.startsWith(tool + ' ')))
  return (
    <section id="tech-stack" className="chapter">
      <Heading id="tech-stack" />
      <div className="stack-grid" role="group" aria-label="Explore technologies">
        {profile.stack.map((label, i) => (
          <button
            key={label}
            className="stack-key"
            data-connected={seen.includes(label)}
            data-peer={connected(label)}
            aria-controls="stack-caption"
            aria-pressed={index === i}
            onClick={() => select(i)}
            onKeyDown={(e) => {
              const steps: Record<string, number> = {
                ArrowDown: 1,
                ArrowUp: -1,
                ArrowLeft: -5,
                ArrowRight: 5,
              }
              if (!steps[e.key]) return
              e.preventDefault()
              const next = (i + steps[e.key] + profile.stack.length) % profile.stack.length
              e.currentTarget.parentElement?.querySelectorAll('button')[next].focus()
              select(next)
            }}
          >
            <svg width="30" viewBox="0 0 36 36" aria-hidden>
              <SymbolPath name={label} />
            </svg>
            {label}
            <span className="mono" aria-hidden>
              {String(i + 1).padStart(2, '0')}
            </span>
          </button>
        ))}
        <div className="stack-center">
          <svg className="connections" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            {profile.stack.map((label, i) => {
              const x = i < 5 ? 27 : 73,
                y = 10 + (i % 5) * 20
              return (
                <path
                  key={label + name + framework}
                  pathLength="100"
                  data-active={index === i || connected(label)}
                  data-lit={seen.includes(label)}
                  d={'M' + x + ' ' + y + ' C50 ' + y + ' ' + x + ' 41 50 41'}
                />
              )
            })}
          </svg>
          <Layers index={index} />
          <div id="stack-caption" aria-live="polite" aria-atomic="true">
            <div key={name}>
              <strong>{name}</strong>
              <p>
                {framework
                  ? (
                      {
                        TensorFlow:
                          'MediMind uses MobileNetV2 to classify chest X-rays and Grad-CAM to highlight image regions.',
                        PyTorch: 'The MRI and CT projects use PyTorch for image classification.',
                        MLflow: tools.MLflow[1],
                        Django:
                          'The MediMind patient portal sends requests to a FastAPI inference service.',
                        FastAPI: 'FastAPI serves the MediMind and bank marketing models.',
                        Flask:
                          'MediCore manages appointments and staff access with Flask and PostgreSQL.',
                      } as Record<string, string>
                    )[framework]
                  : tools[name][1]}
              </p>
              <div className="signal-chain tech-route">
                {paths[name].map((part) =>
                  ['Python', 'Machine Learning'].includes(name) ? (
                    <button
                      key={part}
                      aria-pressed={framework === part}
                      onClick={() => trace(framework === part ? '' : part)}
                    >
                      {part}
                    </button>
                  ) : (
                    <span key={part}>{part}</span>
                  ),
                )}
              </div>
              {(engineering || examples.length > 0 || name === 'React') && (
                <div className="linked-work">
                  {examples.length ? (
                    examples.slice(0, engineering ? 4 : 2).map((p) => (
                      <button key={p.id} onClick={() => openProject(p)}>
                        {p.title
                          .split(' — ')[0]
                          .replace('Alzheimer’s MRI Classifier', 'MRI Classifier')
                          .replace('Bank Marketing MLOps Pipeline', 'Bank Marketing')}{' '}
                        ↗
                      </button>
                    ))
                  ) : name === 'React' ? (
                    <a href="https://github.com/hammadAsher100/Portfolio">Portfolio source ↗</a>
                  ) : (
                    <button onClick={() => openProject(projectById('tartarus'))}>
                      Related AI work · Tartarus ↗
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
