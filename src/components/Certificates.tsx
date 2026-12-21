import { useRef, useState } from 'react'
import { certificates } from '../data/certificates'
import { profile } from '../data/profile'
import { Heading } from './Chapters'
import { Tags } from './Profile'
import { Arrow } from './Opening'

type Picture = { src: string; alt: string }
function Rail({
  group,
  enlarge,
}: {
  group: (typeof certificates)[number]
  enlarge: (picture: Picture) => void
}) {
  const track = useRef<HTMLDivElement>(null!)
  const [visible, setVisible] = useState(0)
  const drag = useRef({ start: 0, left: 0, active: false, moved: false })
  function stride() {
    const cards = track.current.children
    return cards[1]?.getBoundingClientRect().left - cards[0].getBoundingClientRect().left || 1
  }
  function position() {
    const el = track.current
    const progress = el.scrollLeft / stride()
    setVisible(Math.max(0, Math.min(group.items.length - 1, Math.round(progress))))
    el.style.setProperty('--spin', -Math.sin(progress * Math.PI * 2) * 31 + 'deg')
  }
  function step(dir: number) {
    const element = track.current
    element.scrollBy({
      left: dir * stride(),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  return (
    <div className="rail">
      <div className="row">
        <h3>{group.title}</h3>
        <div className="row">
          <span className="mono rail-position">
            {String(visible + 1).padStart(2, '0')} / {String(group.items.length).padStart(2, '0')}
          </span>
          <button className="circle" onClick={() => step(-1)} aria-label="Previous certificate">
            ←
          </button>
          <button className="circle" onClick={() => step(1)} aria-label="Next certificate">
            →
          </button>
        </div>
      </div>
      <div
        className="rail-track"
        onDragStart={(e) => e.preventDefault()}
        tabIndex={0}
        ref={track}
        onScroll={position}
        aria-label={group.title}
        role="region"
        onPointerDown={(e) => {
          drag.current = {
            start: e.clientX,
            left: track.current.scrollLeft,
            active: e.pointerType === 'mouse' && e.button === 0,
            moved: false,
          }
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d.active) return
          const dx = e.clientX - d.start
          if (Math.abs(dx) > 6) {
            track.current.setPointerCapture(e.pointerId)
            d.moved = true
            track.current.classList.add('dragging')
          }
          if (d.moved) track.current.scrollLeft = d.left - dx
        }}
        onPointerUp={() => {
          drag.current.active = false
          track.current.classList.remove('dragging')
        }}
        onPointerCancel={() => {
          drag.current.active = false
          track.current.classList.remove('dragging')
        }}
        onClickCapture={(e) => {
          if (drag.current.moved && e.detail) e.preventDefault()
        }}
      >
        {group.items.map((c, index) => (
          <article key={c.title} data-front={index === visible}>
            {c.image ? (
              <button
                className="print"
                onClick={(e) => {
                  if (!e.defaultPrevented && c.image) enlarge(c.image)
                }}
              >
                <img draggable={false} loading="lazy" {...c.image} />
                <span aria-hidden="true">＋</span>
              </button>
            ) : (
              <div className="in-progress">{c.badge}</div>
            )}
            {c.badge && <span className="mono tag">{c.badge}</span>}
            <h4>{c.title}</h4>
            <p>{c.issuer}</p>
            <p>{c.description}</p>
            <Tags items={c.tags} />
            {c.links.map((a) => (
              <a className="action" key={a.href} href={a.href} rel="noreferrer" target="_blank">
                {a.label}
                <Arrow />
              </a>
            ))}
          </article>
        ))}
      </div>
    </div>
  )
}
export function Certificates() {
  const modal = useRef<HTMLDialogElement>(null!)
  const [picture, setPicture] = useState<Picture>()
  return (
    <section className="chapter" id="certificates">
      <Heading id="certificates" />
      {certificates.map((group) => (
        <Rail
          group={group}
          key={group.title}
          enlarge={(picture) => {
            setPicture(picture)
            modal.current.showModal()
          }}
        />
      ))}
      <h3>{profile.summary.title}</h3>
      <div className="split">
        {profile.summary.groups.map((g) => (
          <div key={g.title}>
            <h4>{g.title}</h4>
            <Tags items={g.items} />
          </div>
        ))}
      </div>
      <dialog ref={modal} className="lightbox" data-lenis-prevent aria-label={picture?.alt}>
        <button
          className="circle close"
          aria-label="Close certificate"
          onClick={() => modal.current.close()}
        >
          ×
        </button>
        {picture && <img {...picture} />}
      </dialog>
    </section>
  )
}
