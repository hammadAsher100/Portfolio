import { preview } from '../lib/preview'
import { useLayoutEffect, useRef, useState } from 'react'
import { certificates } from '../data/certificates'
import { profile } from '../data/profile'
import { Heading } from './Chapters'
import { Tags } from './Profile'
import { Arrow } from './Opening'

type Picture = { src: string; alt: string }
const prints = certificates.flatMap((group) => group.items.map((item): Picture => item.image))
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
    return (cards[1] as HTMLElement).offsetLeft - (cards[0] as HTMLElement).offsetLeft || 1
  }
  function position() {
    const el = track.current
    const progress = el.scrollLeft / stride()
    setVisible(Math.max(0, Math.min(group.items.length - 1, Math.round(progress))))
    Array.from(el.children).forEach((card, i) => {
      const offset = Math.max(-1, Math.min(1, i - progress))
      const style = (card as HTMLElement).style
      style.setProperty('--turn', -offset * 30 + 'deg')
      style.setProperty('--size', String(1 - Math.abs(offset) * 0.18))
    })
  }
  useLayoutEffect(() => {
    const resize = new ResizeObserver(position)
    const element = track.current
    const visible = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        visible.disconnect()
        resize.observe(element)
      },
      { rootMargin: '500px' },
    )
    visible.observe(element)
    return () => {
      visible.disconnect()
      resize.disconnect()
    }
  }, [])
  function seek(index: number) {
    const element = track.current
    element.scrollTo({
      left: ((index + group.items.length) % group.items.length) * stride(),
      behavior: document.documentElement.classList.contains('paused') ? 'instant' : 'smooth',
    })
  }
  function edge(previous: boolean) {
    const index = previous ? group.items.length - 1 : 0
    const item = group.items[index]
    return (
      <button
        type="button"
        tabIndex={-1}
        className={previous ? 'edge-preview previous' : 'edge-preview next'}
        aria-label={'Jump to ' + item.title}
        onClick={(e) => {
          if (!e.defaultPrevented) seek(index)
        }}
      >
        <img
          draggable={false}
          loading="lazy"
          src={item.image.src}
          {...preview(item.image.src, 'thumb')}
          alt=""
        />
      </button>
    )
  }
  return (
    <div className="rail">
      <div className="row">
        <h3>{group.title}</h3>
        <div className="row">
          <span className="mono rail-position">
            {String(visible + 1).padStart(2, '0')} / {String(group.items.length).padStart(2, '0')}
          </span>
          <button className="circle" onClick={() => seek(visible - 1)} aria-label="Previous certificate">
            ←
          </button>
          <button className="circle" onClick={() => seek(visible + 1)} aria-label="Next certificate">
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
        onKeyDown={(event) => {
          if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
          event.preventDefault()
          track.current.focus({ preventScroll: true })
          seek(visible + (event.key === 'ArrowRight' ? 1 : -1))
        }}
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
          <article key={c.title} data-front={index === visible} aria-label={c.title}>
            {index === 0 && edge(true)}
            {index === group.items.length - 1 && edge(false)}

            <button
              className="print"
              onClick={(e) => {
                if (!e.defaultPrevented) enlarge(c.image)
              }}
            >
              <img draggable={false} loading="lazy" {...c.image} {...preview(c.image.src)} />
              <span aria-hidden="true">＋</span>
            </button>

            <div className="print-caption">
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
            </div>
          </article>
        ))}
      </div>
      <div className="rail-index" role="group" aria-label={'Jump to a certificate in ' + group.title}>
        {group.items.map((item, i) => (
          <button
            key={item.title}
            aria-label={item.title}
            aria-current={i === visible ? 'true' : undefined}
            onClick={() => seek(i)}
          >
            <span />
          </button>
        ))}
      </div>
    </div>
  )
}
export function Certificates() {
  const modal = useRef<HTMLDialogElement>(null!)
  const [index, setIndex] = useState(0)
  const [zoom, setZoom] = useState(false)
  const picture = prints[index]
  function show(next: number) {
    modal.current.querySelector('.print-view')?.scrollTo(0, 0)
    setZoom(false)
    setIndex((next + prints.length) % prints.length)
  }
  return (
    <section className="chapter" id="certificates">
      <Heading id="certificates" />
      {certificates.map((group) => (
        <Rail
          group={group}
          key={group.title}
          enlarge={(picture) => {
            show(prints.findIndex((p) => p.src === picture.src))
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
      <dialog
        ref={modal}
        className="lightbox"
        data-lenis-prevent
        aria-label={picture.alt}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault()
            show(index + (event.key === 'ArrowRight' ? 1 : -1))
          }
        }}
      >
        <div className="print-nav">
          <span className="mono" aria-live="polite">
            {String(index + 1).padStart(2, '0')} / {String(prints.length).padStart(2, '0')}{' '}
            <span>{picture.alt}</span>
          </span>
          <button className="circle" aria-label="Previous image" onClick={() => show(index - 1)}>
            ←
          </button>
          <button className="circle" aria-label="Next image" onClick={() => show(index + 1)}>
            →
          </button>
          <button
            className="circle close"
            aria-label="Close certificate"
            onClick={() => modal.current.close()}
          >
            ×
          </button>
        </div>
        <div className="print-view">
          <button
            aria-label={zoom ? 'Zoom out' : 'Zoom in'}
            aria-pressed={zoom}
            onClick={() => setZoom(!zoom)}
          >
            <img {...picture} {...preview(picture.src, 'full')} key={index} loading="lazy" />
          </button>
        </div>
      </dialog>
    </section>
  )
}
