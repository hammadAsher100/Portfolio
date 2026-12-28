import { useEffect, useState, type FormEvent } from 'react'
import { profile } from '../data/profile'
import { Heading } from './Chapters'
import { Arrow } from './Opening'

function ContactWave() {
  return (
    <svg className="contact-wave" aria-hidden viewBox="0 0 520 210" fill="none">
      <defs>
        <linearGradient id="wave-ink">
          <stop stopColor="#67dcff" stopOpacity="0" />
          <stop offset=".32" stopColor="#46b5f1" />
          <stop offset=".7" stopColor="#87fff0" />
          <stop offset="1" stopColor="#46b5f1" stopOpacity="0" />
        </linearGradient>
      </defs>
      {Array.from({ length: 20 }, (_, i) => (
        <path
          key={i}
          stroke="url(#wave-ink)"
          strokeWidth=".95"
          style={{ animationDelay: -i * 0.14 + 's' }}
          d={`M0 ${84 + i * 3} C125 ${-56 + i * 15} 150 ${304 - i * 7} 264 ${110 - i * 2} S420 ${44 + i * 13} 520 96`}
        />
      ))}
      <g className="signal-plane" fill="var(--ice)">
        <path d="M-15 -12 19 0 -15 12 -9 1 9 0 -9 -1Z" />
      </g>
    </svg>
  )
}
function CopyEmail({ email }: { email: string }) {
  const [result, setResult] = useState('')
  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => setResult(''), 2500)
    return () => clearTimeout(timer)
  }, [result])
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setResult('Copied')
    } catch {
      setResult('Select the address to copy')
    }
  }
  return (
    <button type="button" className="copy-email" onClick={copy}>
      <svg
        width="16"
        height="16"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden
      >
        {result === 'Copied' ? (
          <path d="M2 10l5 5 11-11" />
        ) : (
          <>
            <rect x="7" y="6" width="10" height="12" rx="2" />
            <path d="M4 14H3V2h10v1" />
          </>
        )}
      </svg>
      <span aria-live="polite">{result || 'Copy email'}</span>
    </button>
  )
}
export function Contact() {
  const { form, contact } = profile
  const [status, setStatus] = useState<string>('')
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const el = e.currentTarget
    const body = new FormData(el)
    if (body.get('_gotcha')) return
    body.delete('_gotcha')
    if ([...body.values()].some((v) => !String(v).trim())) {
      setStatus(form.required)
      return
    }
    setStatus(form.sending)
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body,
      })
      if (!response.ok) throw Error()
      setStatus(form.success)
      el.reset()
    } catch {
      setStatus(form.failure)
    }
  }
  return (
    <section className="chapter" id="contact">
      <div className="contact-intro">
        <Heading id="contact" />
        <ContactWave />
      </div>
      <div className="contact-route direct">
        <div className="row">
          <span className="mono">{contact[0].title}</span>
          <CopyEmail email={contact[0].link.label} />
        </div>
        <a href={contact[0].link.href} className="magnetic">
          <span>{contact[0].link.label}</span>
          <Arrow />
        </a>
      </div>
      <div className="split">
        <div className="routes">
          {contact.slice(1).map(({ link, title }) => (
            <div className="contact-route" key={title}>
              <span className="mono">{title}</span>
              <a href={link.href} target="_blank" rel="noreferrer">
                {link.label}
                <Arrow />
              </a>
            </div>
          ))}
        </div>
        <form aria-label="Send a message" onSubmit={submit} action={form.action} method="POST">
          <input
            type="text"
            name="_gotcha"
            aria-label="Leave this field blank"
            hidden
            tabIndex={-1}
            autoComplete="off"
          />
          {form.fields.map(({ label, type, ...attrs }, i) => (
            <label key={attrs.id}>
              <span className="mono" aria-hidden>
                0{i + 1} /{' '}
              </span>
              {label}
              {type === 'textarea' ? (
                <textarea required rows={3} {...attrs} />
              ) : (
                <input
                  required
                  autoComplete={i === 0 ? 'name' : type === 'email' ? 'email' : undefined}
                  type={type}
                  {...attrs}
                />
              )}
            </label>
          ))}
          <p className="privacy">
            Formspree processes your message and email address.{' '}
            <a href="https://formspree.io/legal/privacy-policy/" target="_blank" rel="noreferrer">
              Privacy policy
            </a>
          </p>
          {status === form.success && (
            <div aria-hidden className="sent">
              <i />
              <svg width="50" viewBox="0 0 52 36" fill="#093047" stroke="currentColor">
                <rect x="1" y="2" width="50" height="32" rx="3" />
                <path d="M2 33L26 14L50 33" />
                <path className="flap" d="M1 3L26 22L51 3Z" fill="#327c93" />
              </svg>
            </div>
          )}
          <button className="send" disabled={status === form.sending}>
            {status === form.sending ? form.sending : form.submit}
            <Arrow />
          </button>
          <p role="status">{status}</p>
        </form>
      </div>
    </section>
  )
}
