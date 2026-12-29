import { useEffect, useRef, useState } from 'react'
import { useMotion } from '../hooks/useMotion'
import { paths } from '../lib/monogram'

export function StarReturn() {
  const [near, show] = useState(false)
  const ref = useRef<HTMLDivElement>(null!)
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          show(true)
          observer.disconnect()
        }
      },
      { rootMargin: '240px' },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return (
    <div className="star-return" ref={ref} aria-hidden>
      {near && <Constellation />}
    </div>
  )
}
function Constellation() {
  const canvas = useRef<HTMLCanvasElement>(null!)
  const moving = useMotion()
  useEffect(() => {
    const el = canvas.current
    const context = el.getContext('2d')
    if (!context) return
    const ctx = context
    let frame = 0,
      start = 0,
      finished = !moving
    let seed = 517
    function random() {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    const stars = Array.from({ length: 420 }, (_, i) => {
      const [x, y, u, v] = paths[i % paths.length]
      const k = random()
      return {
        x: x + (u - x) * k + (random() - 0.5) * 14,
        y: y + (v - y) * k + (random() - 0.5) * 14,
        originX: random() * 1200 - 200,
        originY: random() * 480 - 100,
        r: 1.5 + random() ** 4 * 3.2,
        delay: random() * 0.35,
      }
    })
    function paint(now: number) {
      if (!start) start = now
      const progress = finished ? 1 : Math.min(1, (now - start) / 1450)
      ctx.setTransform(1.5, 0, 0, 1.5, 0, 0)
      ctx.clearRect(0, 0, 800, 280)
      for (const s of stars) {
        const t = Math.max(0, (progress - s.delay) / (1 - s.delay)),
          a = (1 - t) ** 3
        const x = s.x + (s.originX - s.x) * a,
          y = s.y + (s.originY - s.y) * a
        ctx.fillStyle = s.r > 2 ? '#edffff' : '#61e9ff'
        ctx.globalAlpha = 0.35 + 0.65 * t
        ctx.beginPath()
        ctx.arc(x, y, s.r, 0, Math.PI * 2)
        ctx.fill()
        if (s.r > 4.35) {
          ctx.fillRect(x - 11, y - 1, 22, 2)
          ctx.fillRect(x - 1, y - 11, 2, 22)
        }
      }
      if (progress < 1) frame = requestAnimationFrame(paint)
      else finished = true
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting) {
        start = 0
        frame = requestAnimationFrame(paint)
      }
    })
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [moving])
  return <canvas width="1200" height="420" aria-hidden ref={canvas} />
}
