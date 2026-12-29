import { view, switchView } from '../lib/voyage'
import { useState, useRef } from 'react'
import { profile } from '../data/profile'
import { useMotion } from '../hooks/useMotion'
import { chapterLinks } from './Opening'

const secrets: Record<string, string> = {
  matrix: 'Digital rain toggled. Use reset to clear effects.',
  wireframe: 'Engineering view enabled. Inspect a project or the tech stack.',
  konami: 'Bioluminescence unlocked. Use reset to restore moonlight.',
  reset: 'Original appearance restored. Your dive log is unchanged.',
  explore:
    'Try matrix, wireframe, konami or reset. Jump with deepsea, blackhole or github. Open a medical project to explore its AI lab.',
  blackhole: 'The portal replay needs motion and WebGL. You can still explore the city from About.',
}
function rain() {
  const panel = document.createElement('div')
  panel.id = 'digital-rain'
  panel.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < 30; i++) {
    const column = document.createElement('span')
    column.textContent = Array.from({ length: 18 }, (_, j) => '01λπΣ∞∆'[(i * j + j * j + i) % 7]).join(
      '',
    )
    column.style.animationDelay = -((i * 1.717) % 7) + 's'
    column.style.animationDuration = 6 + (i % 5) + 's'
    column.style.left = i * 3.4 + '%'
    panel.append(column)
  }
  document.body.append(panel)
}
export function Terminal({ close }: { close: () => void }) {
  const [value, type] = useState('')
  const [line, report] = useState('help')
  const history = useRef<string[]>([])
  const cursor = useRef(0)
  const moving = useMotion()
  const input = useRef<HTMLInputElement>(null)
  const links: Record<string, string> = {
    github: '#github-activity',
    deepsea: '#about',
    profile: profile.contact.find((c) => c.title === 'GitHub')!.link.href,
    resume: profile.resume.href,
    dive:
      moving && document.documentElement.classList.contains('cinematic') ? '#descent' : '#achievements',
  }
  for (const n of chapterLinks) links[n.href.slice(1)] = n.href
  const commands = [
    'help',
    'whoami',
    ...Object.keys(links),
    'explore',
    'clear',
    ...Object.keys(secrets).filter((c) => c !== 'explore' && (value.trim() || line === 'explore')),
  ]
  const matches = commands.filter((c) => c.startsWith(value.trim().toLowerCase()))
  function run(text: string) {
    const command = text.trim().toLowerCase()
    if (!command) return
    history.current = [...history.current, command].slice(-40)
    cursor.current = history.current.length
    type('')
    const root = document.documentElement
    const rainLayer = document.getElementById('digital-rain')
    if (command === 'matrix') {
      if (rainLayer) rainLayer.remove()
      else rain()
    }
    if (command === 'wireframe' && !view.engineering) switchView()
    if (command === 'konami') root.classList.add('bioluminescent')
    if (command === 'reset') {
      root.classList.remove('bioluminescent')
      rainLayer?.remove()
      if (view.engineering) switchView()
    }
    if (
      (command === 'blackhole' || command === 'deepsea') &&
      moving &&
      root.classList.contains('cinematic')
    ) {
      close()
      requestAnimationFrame(() => {
        const replay = command === 'blackhole'
        const handled = !window.dispatchEvent(
          new Event(replay ? 'replay-portal' : 'go-deep', { cancelable: true }),
        )
        if (handled) return
        // The motion module loads on first scroll. A command can arrive before it does.
        root.classList.remove('at-cover')
        const end = document.getElementById('about')!.offsetTop
        scrollTo({ top: end - innerHeight * 1.85, behavior: 'instant' })
        if (replay)
          requestAnimationFrame(() =>
            scrollTo({ top: end, behavior: root.classList.contains('paused') ? 'instant' : 'smooth' }),
          )
      })
      return
    }
    const target = Object.hasOwn(links, command) && links[command]
    if (target) {
      close()
      if (command === 'github')
        document.getElementById('github-activity')?.focus({ preventScroll: true })
      if (target.startsWith('#')) {
        const anchor = document.createElement('a')
        anchor.href = target
        document.body.append(anchor)
        anchor.click()
        anchor.remove()
      } else window.open(target, '_blank', 'noopener,noreferrer')
      return
    }
    report(command)
    input.current?.focus()
  }
  return (
    <div className="terminal" data-lenis-prevent>
      <div role="status">
        {Object.hasOwn(secrets, line)
          ? secrets[line]
          : line === 'help'
            ? 'Enter a command or tap below. Use ↑ ↓ for history and → to complete.'
            : line === 'whoami'
              ? profile.hero.name.join(' ') +
                ' · ' +
                profile.hero.student +
                ' · ' +
                profile.hero.location
              : line === 'sudo'
                ? 'Permission denied. Try sonar.'
                : line === 'sonar'
                  ? 'Ping returned from 100 m. A whale is passing below.'
                  : line === 'clear'
                    ? ''
                    : 'Unknown command. Try help.'}
      </div>
      <label>
        <span aria-hidden>mha ~ $</span>
        <input
          autoFocus
          aria-label="Portfolio command"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          ref={input}
          value={value}
          maxLength={60}
          onChange={(e) => type(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') run(value)
            if (
              e.key === 'ArrowRight' &&
              e.currentTarget.selectionStart === value.length &&
              matches.length
            ) {
              e.preventDefault()
              type(matches[0])
            }
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
              e.preventDefault()
              cursor.current = Math.min(
                history.current.length,
                Math.max(0, cursor.current + (e.key === 'ArrowUp' ? -1 : 1)),
              )
              type(history.current[cursor.current] || '')
            }
          }}
        />
      </label>
      <div className="options">
        {matches.map((c) => (
          <button key={c} onClick={() => run(c)}>
            {c}
          </button>
        ))}
      </div>
    </div>
  )
}
