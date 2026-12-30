import { useEffect, useMemo, useRef } from 'react'

// Project week, weekday and height onto two axes. Pointer inspection moves only the beacon.
export function ContributionCity({
  counts,
  reverse,
  label,
  index,
  select,
  through,
  playing,
}: {
  counts: number[]
  reverse: boolean
  label: string
  index: number
  select?: (i: number) => void
  through: number
  playing: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const towers = useMemo(
    () =>
      counts.map((count, i) => {
        const day = reverse ? 364 - i : i
        const row = day % 7,
          week = Math.floor(day / 7)
        const x = 28 + week * 15 + row * 8,
          base = 196 - week * 0.65 + row * 9
        const height = count ? 10 + Math.min(148, Math.log2(count + 1) * 17) : 2
        return { x, base, top: base - height, count, i }
      }),
    [counts, reverse],
  )
  const skyline = useMemo(() => [...towers].sort((a, b) => a.base - b.base), [towers])
  const previous = useRef<{ towers: typeof towers; day: number; playing: boolean } | null>(null)
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    const scale = ctx.canvas.width / 880
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    // Replay repaints only the advancing strip plus its light spill. Most of the city stays cached.
    const last = previous.current
    let left = 0,
      right = 880
    if (last?.towers === towers && last.playing === playing && Math.abs(last.day - through) < 14) {
      const changed = towers.slice(
        Math.max(0, Math.min(through, last.day) - 8),
        Math.max(through, last.day) + 1,
      )
      left = Math.min(...changed.map((t) => t.x)) - 44
      right = Math.max(...changed.map((t) => t.x)) + 44
    }
    previous.current = { towers, day: through, playing }
    ctx.save()
    ctx.beginPath()
    ctx.rect(left, 0, right - left, 280)
    ctx.clip()
    ctx.clearRect(0, 0, 880, 280)
    for (const { x, base, top: roof, count, i } of skyline) {
      if (x < left - 44 || x > right + 44 || i > through) continue
      const growth = playing ? 1 - Math.max(0, 1 - (through - i + 1) / 8) ** 3 : 1
      const top = base - (base - roof) * growth
      const strength = Math.min(1, Math.log2(1 + count) / 6)
      const light = 34 + strength * 48,
        hue = 201 - strength * 27
      if (count) {
        const glow = ctx.createRadialGradient(x, top, 1, x, top, 17 + strength * 24)
        glow.addColorStop(0, 'rgba(42,229,247,' + (0.14 + strength * 0.33) + ')')
        glow.addColorStop(1, 'rgba(0,151,238,0)')
        ctx.fillStyle = glow
        ctx.fillRect(x - 42, top - 42, 84, 84)
      }
      const side = (dx: number, dy: number, brightness: number) => {
        const face = ctx.createLinearGradient(x, top, x, base + 4)
        face.addColorStop(0, 'hsl(' + hue + ' 80% ' + brightness + '%)')
        face.addColorStop(1, '#062039')
        ctx.fillStyle = face
        ctx.beginPath()
        ctx.moveTo(x - 3, top + 4)
        ctx.lineTo(x + dx, top + dy)
        ctx.lineTo(x + dx, base + dy)
        ctx.lineTo(x - 3, base + 4)
        ctx.fill()
      }
      side(-10, -3, count ? light * 0.36 : 12)
      side(10, 3, count ? light * 0.69 : 16)
      ctx.fillStyle = count ? 'hsl(' + hue + ' 100% ' + (light + 13) + '%)' : '#184462'
      ctx.beginPath()
      ctx.moveTo(x - 10, top - 3)
      ctx.lineTo(x + 3, top - 4)
      ctx.lineTo(x + 10, top + 3)
      ctx.lineTo(x - 3, top + 4)
      ctx.fill()
      if (count) {
        ctx.fillStyle = '#afffff'
        ctx.fillRect(x - 3, top + 4, 0.7, base - top)
        ctx.fillRect(x - 3, top + 3, 12, 1)
        for (let y = top + 8; y < base; y += 5) {
          ctx.fillStyle = (Math.floor(y) + i) % 4 ? '#95faff99' : '#159dbb55'
          ctx.fillRect(x, y, 2, 1.3)
          ctx.fillRect(x + 4, y, 3, 1.3)
        }
      }
    }
    ctx.restore()
  }, [skyline, towers, through, playing])
  function locate(event: React.PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.x) * 880) / rect.width,
      y = ((event.clientY - rect.y) * 280) / rect.height
    const target = skyline.findLast((t) => Math.abs(x - t.x) <= 10 && y >= t.top - 4 && y <= t.base + 4)
    if (target) select?.(target.i)
  }
  const tower = towers[index]
  return (
    <div className="city-scene" aria-hidden>
      <canvas
        ref={canvas}
        width={playing ? 880 : 1760}
        height={playing ? 280 : 560}
        onPointerMove={(e) => {
          if (select && e.pointerType === 'mouse') locate(e)
        }}
        onPointerDown={select && locate}
      />
      <span className="city-key">{reverse ? 'Latest first' : 'Oldest first'}</span>
      <span className="city-label">{label}</span>
      {playing ? (
        <div
          className="year-sweep"
          style={{
            transform: 'translateX(' + (((reverse ? 364 - index : index) * 15) / 7 + 50) / 8.8 + '%)',
          }}
        />
      ) : (
        <i style={{ left: tower.x / 8.8 + '%', top: tower.top / 2.8 + '%' }} />
      )}
    </div>
  )
}
