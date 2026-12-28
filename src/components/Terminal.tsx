import { useState, useRef } from 'react'
import { profile } from '../data/profile'
import { useMotion } from '../hooks/useMotion'
import { chapterLinks } from './Opening'

export function Terminal({ close }: { close: () => void }) {
  const [value, type] = useState('')
  const [line, report] = useState('help')
  const history = useRef<string[]>([])
  const cursor = useRef(0)
  const moving = useMotion()
  const input = useRef<HTMLInputElement>(null)
  const links: Record<string, string> = {
    github: profile.contact.find((c) => c.title === 'GitHub')!.link.href,
    resume: profile.resume.href,
    dive:
      moving && document.documentElement.classList.contains('cinematic') ? '#descent' : '#achievements',
  }
  for (const n of chapterLinks) links[n.href.slice(1)] = n.href
  const commands = ['help', 'whoami', ...Object.keys(links), 'clear']
  const matches = commands.filter((c) => c.startsWith(value.trim().toLowerCase()))
  function run(text: string) {
    const command = text.trim().toLowerCase()
    if (!command) return
    history.current = [...history.current, command].slice(-40)
    cursor.current = history.current.length
    type('')
    const target = Object.hasOwn(links, command) && links[command]
    if (target) {
      close()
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
        {line === 'help'
          ? 'Enter a command or tap below. Use ↑ ↓ for history and → to complete.'
          : line === 'whoami'
            ? profile.hero.name.join(' ') + ' · ' + profile.hero.student + ' · ' + profile.hero.location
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
