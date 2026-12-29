import { useState } from 'react'
import { projects } from '../data/projects'
import { decisions } from '../data/decisions'
import { preview } from '../lib/preview'

type Project = (typeof projects)[number]
export const projectHash = (project: Project) => '#project/' + project.id

export function ProjectLink({ project }: { project: Project }) {
  const [message, setMessage] = useState('Copy link')
  async function copy() {
    const address = new URL(projectHash(project), location.href).href
    try {
      await navigator.clipboard.writeText(address)
      setMessage('Copied')
    } catch {
      window.prompt('Copy project link', address)
    }
  }
  return (
    <button className="project-share" aria-live="polite" onClick={copy}>
      {message}
    </button>
  )
}

function Comparison({ project }: { project: Project }) {
  const options = projects.filter((p) => p !== project)
  const [id, choose] = useState<string>(options[0].id)
  const second = options.find((p) => p.id === id)!
  const shared = project.tech.filter((tech) => second.tech.some((item) => item === tech))
  return (
    <div className="case-comparison">
      <label>
        Compare with
        <select value={id} onChange={(e) => choose(e.target.value)}>
          {options.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </label>
      <div className="case-pair">
        {[project, second].map((p) => (
          <div key={p.id}>
            <img loading="lazy" src={p.image.src} {...preview(p.image.src, 'thumb')} alt="" />
            <h4>{p.title}</h4>
            <p>{p.details[0]}</p>
            <b className="mono">Architecture</b>
            <p>{p.details[2].replaceAll(' -> ', ' → ')}</p>
            <b className="mono">Technology</b>
            <p>
              {p.tech.map((tech) => (
                <span key={tech} className={shared.some((item) => item === tech) ? 'shared' : undefined}>
                  {tech}
                </span>
              ))}
            </p>
          </div>
        ))}
      </div>
      <p role="status">
        {shared.length
          ? 'Shared technology · ' + shared.join(', ')
          : 'These projects have no listed technologies in common.'}
      </p>
    </div>
  )
}

export function CaseOptions({ project }: { project: Project }) {
  const [title, body] = decisions[project.id]
  const [compare, setCompare] = useState(false)
  return (
    <div className="case-options">
      <details>
        <summary>Engineering decisions</summary>
        <h4>{title}</h4>
        <p>{body}</p>
      </details>
      <details onToggle={(event) => setCompare(event.currentTarget.open)}>
        <summary>Compare projects</summary>
        {compare && <Comparison project={project} />}
      </details>
    </div>
  )
}
