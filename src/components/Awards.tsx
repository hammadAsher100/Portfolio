import { preview } from '../lib/preview'
import { useRef, useState } from 'react'
import { profile } from '../data/profile'
import { Arrow } from './Opening'

const awards = profile.awards
const format = (n: number) => String(n).padStart(2, '0')

function Medal({ index }: { index: number }) {
  return (
    <svg className="medal" viewBox="-54 -52 108 104" fill="none" aria-hidden>
      <defs>
        <linearGradient id={'silver-' + index} x2=".75" y2="1">
          {['#9adeff', '#fff', '#60d6ed', '#076694', '#aaffff'].map((color, i) => (
            <stop offset={i / 4} stopColor={color} key={i} />
          ))}
        </linearGradient>
      </defs>
      <circle r="34" fill="#021625" stroke={'url(#silver-' + index + ')'} strokeWidth="2" />
      <circle r="29" stroke="#6ae2ff" strokeOpacity=".6" strokeDasharray="1.5 3" />
      <g fill={'url(#silver-' + index + ')'}>
        {[-1, 1].map((side) => (
          <g key={side} transform={'scale(' + side + ' 1)'}>
            <path d="M6 45Q56 30 42-13" stroke="#a9f4ff" />
            {Array.from({ length: 8 }, (_, i) => (
              <path
                className="leaf"
                key={i}
                transform={'rotate(' + (i * 11 - 15) + ') translate(43 0)'}
                d="M0 6Q0 -2 7 -7Q9 0 0 6M0 6Q-7 3 -6 -5Q0 0 0 6"
              />
            ))}
          </g>
        ))}
        <path d="M0 -51L2 -45 8 -43 2 -41 0 -35 -2 -41 -8 -43 -2 -45Z" />
        {awards[index].badge === 'Selected' ? (
          <path d="M0 -22 6 -6 22 0 6 6 0 22 -6 6 -22 0 -6 -6Z" />
        ) : (
          <text textAnchor="middle" y="14" fontSize="42" fontWeight="600">
            {awards[index].badge === 'Runner-Up' ? 2 : 1}
          </text>
        )}
      </g>
    </svg>
  )
}

export function Awards() {
  const dialog = useRef<HTMLDialogElement>(null!)
  const [index, setIndex] = useState(0)
  const selected = awards[index]
  const move = (by: number) => setIndex((old) => (old + by + awards.length) % awards.length)
  return (
    <>
      <dialog
        className="award-viewer"
        ref={dialog}
        aria-label={selected.title}
        data-lenis-prevent
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault()
            move(event.key === 'ArrowRight' ? 1 : -1)
          }
        }}
      >
        <div className="award-tools">
          <span className="mono" aria-live="polite">
            {format(index + 1)} / {format(awards.length)}
          </span>
          <button className="circle" aria-label="Previous award" onClick={() => move(-1)}>
            ←
          </button>
          <button className="circle" aria-label="Next award" onClick={() => move(1)}>
            →
          </button>
          <button className="circle" aria-label="Close award" onClick={() => dialog.current.close()}>
            ×
          </button>
        </div>
        <img
          key={index}
          loading="lazy"
          src={selected.link.href}
          {...preview(selected.link.href, 'full')}
          alt={selected.title}
        />
        <a className="action" href={selected.link.href} target="_blank" rel="noreferrer">
          Open original <Arrow />
        </a>
      </dialog>
      {awards.map((award, i) => (
        <article className="zone" key={award.title} id={'award-' + (i + 1)}>
          <div className="award-copy">
            <div className="award-banner">
              <Medal index={i} />
              <div>
                <span className="mono">{award.badge}</span>
                <div
                  className="award-steps"
                  role="navigation"
                  aria-label={'Achievements from ' + award.title}
                >
                  {awards.map((entry, j) => (
                    <a
                      href={'#award-' + (j + 1)}
                      key={entry.title}
                      aria-current={i === j ? 'step' : undefined}
                      aria-label={format(j + 1) + ' ' + entry.title}
                      title={entry.title}
                    >
                      <span className="mono">{format(j + 1)}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
            <h3>{award.title}</h3>
            <p className="organizer">{award.organizer}</p>
            <p>{award.description}</p>
            <div className="award-links">
              <button
                className="inspect-award"
                aria-label={award.link.label + ' — ' + award.title}
                aria-haspopup="dialog"
                onClick={() => {
                  setIndex(i)
                  dialog.current.showModal()
                }}
              >
                <img
                  loading="lazy"
                  src={award.link.href}
                  {...preview(award.link.href, 'thumb')}
                  alt=""
                />
                {award.link.label}
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  fill="none"
                  aria-hidden
                >
                  <path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15" />
                </svg>
              </button>
              <a
                href={award.link.href}
                target="_blank"
                rel="noreferrer"
                className="circle"
                title="Open original"
                aria-label={'Open original for ' + award.title}
              >
                <Arrow />
              </a>
              {'track' in award && (
                <a href={award.track} target="_blank" rel="noreferrer" className="action">
                  Track details <Arrow />
                </a>
              )}
            </div>
          </div>
        </article>
      ))}
    </>
  )
}
