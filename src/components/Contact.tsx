import { useState, type FormEvent } from 'react'
import { profile } from '../data/profile'
import { Heading } from './Chapters'
import { Arrow } from './Opening'

export function Contact() {
  const { form, contact } = profile
  const [status, setStatus] = useState<string>('')
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const el = e.currentTarget
    const body = new FormData(el)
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
      <Heading id="contact" />
      <div className="contact-route direct">
        <span className="mono">{contact[0].title}</span>
        <a href={contact[0].link.href} className="magnetic">
          <span>{contact[0].link.label}</span>
          <Arrow />
        </a>
      </div>
      <div className="split">
        <div>
          {contact.slice(1).map(({ link, title }, i) => (
            <div className="contact-route" key={title}>
              <span className="mono">{title}</span>
              <a href={link.href} target={i > 0 ? '_blank' : undefined} rel="noreferrer">
                {link.label}
                <Arrow />
              </a>
            </div>
          ))}
        </div>
        <form onSubmit={submit} action={form.action} method="POST">
          {form.fields.map(({ label, type, ...attrs }) => (
            <label key={attrs.id}>
              {label}
              {type === 'textarea' ? (
                <textarea required rows={4} {...attrs} />
              ) : (
                <input required type={type} {...attrs} />
              )}
            </label>
          ))}
          <button className="send" disabled={status === form.sending}>
            {form.submit}
            <Arrow />
          </button>
          <p role="status">{status}</p>
        </form>
      </div>
    </section>
  )
}
