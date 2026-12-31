import { useEffect, useRef, useState } from 'react'
import { assets, motion } from '../config'
import whale from '../whale.mp3'
import { journey } from '../lib/journey'
import { profile } from '../data/profile'

function startOcean(url: string) {
  const context = new AudioContext()
  const resumed = context.resume()
  const controller = new AbortController()
  const { signal } = controller
  const water = context.createBiquadFilter()
  water.type = 'lowpass'
  const volume = context.createGain()
  volume.gain.value = 0
  const meter = context.createAnalyser()
  meter.fftSize = 1024
  meter.smoothingTimeConstant = 0.64
  const bands = new Uint8Array(meter.frequencyBinCount)
  const bars = Array.from(document.querySelectorAll<HTMLElement>('.sound .bars i'))
  const visualize = window.setInterval(() => {
    if (document.hidden || document.documentElement.classList.contains('paused')) return
    meter.getByteFrequencyData(bands)
    bars.forEach((bar, i) => {
      bar.style.transform = 'scaleY(' + (0.18 + (bands[2 ** i] * 1.2) / 255) + ')'
    })
  }, 80)
  water.connect(volume).connect(meter).connect(context.destination)

  // One second of noise shared by the splash, interface clicks and scroll swells.
  const noise = context.createBuffer(1, context.sampleRate, context.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1

  function wash(
    from: number,
    to: number,
    length: number,
    level: number,
    attack = 0.006,
    output: AudioNode = meter,
  ) {
    const start = context.currentTime
    const source = context.createBufferSource()
    source.buffer = noise
    const band = context.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.setValueAtTime(from, start)
    band.frequency.exponentialRampToValueAtTime(to, start + length)
    const gain = context.createGain()
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(level, start + attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    source.connect(band).connect(gain).connect(output)
    source.start(start)
    source.stop(start + length)
  }
  function drop(hz: number, level: number, delay = 0, pan = 0, echo = false) {
    const start = context.currentTime + delay
    const bubble = context.createOscillator()
    const gain = context.createGain()
    bubble.frequency.setValueAtTime(hz, start)
    const length = echo ? 0.52 : 0.14
    bubble.frequency.exponentialRampToValueAtTime(hz * (echo ? 0.96 : 2.7), start + 0.092)
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(level, start + 0.007)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
    bubble.connect(gain)
    if (pan) {
      const stereo = context.createStereoPanner()
      stereo.pan.value = pan
      gain.connect(stereo).connect(meter)
    } else gain.connect(meter)
    bubble.start(start)
    bubble.stop(start + length + 0.01)
  }

  // Resonant ocean noise gradually replaces the open surf in the city.
  const hum = context.createBiquadFilter()
  hum.type = 'bandpass'
  hum.frequency.value = 155
  hum.Q.value = 8
  const city = context.createGain()
  city.gain.value = 0
  hum.connect(city).connect(meter)
  let callStarted = false
  const voice = context.createGain()
  voice.gain.value = 0
  voice.connect(meter)
  async function call() {
    const response = await fetch(whale, { signal })
    if (!response.ok || signal.aborted) return
    const buffer = await context.decodeAudioData(await response.arrayBuffer())
    if (signal.aborted || journey.depth < 0.76 || journey.rise > 0.35) return
    const source = context.createBufferSource()
    source.buffer = buffer
    const pan = context.createStereoPanner()
    pan.pan.setValueAtTime(-0.67, context.currentTime)
    pan.pan.linearRampToValueAtTime(0.55, context.currentTime + buffer.duration)
    source.connect(pan).connect(voice)
    source.start()
  }
  let below = journey.fall >= motion.impact
  let chapter = Math.floor(journey.route)
  let lastY = scrollY
  let lastWash = -1
  // Fade the scroll-only channel as soon as movement stops.
  const scrollSound = context.createGain()
  scrollSound.gain.value = 0
  scrollSound.connect(meter)
  let scrollQuiet = 0
  function scrollSwish() {
    const now = context.currentTime
    scrollSound.gain.cancelScheduledValues(now)
    scrollSound.gain.setTargetAtTime(1, now, 0.018)
    clearTimeout(scrollQuiet)
    scrollQuiet = window.setTimeout(() => {
      scrollSound.gain.setTargetAtTime(0, context.currentTime, 0.025)
    }, 65)
  }
  function tide() {
    const { fall, depth, rise, route } = journey
    const now = context.currentTime
    if (!below && fall >= motion.impact) {
      below = true
      wash(1700, 110, 0.95, 0.42, 0.032)
      wash(4800, 680, 0.62, 0.13, 0.075)
      for (let i = 0; i < 7; i++) drop(130 + Math.random() * 280, 0.035, 0.13 + i * 0.084)
    } else if (below && fall < motion.impact - 0.018) {
      below = false
      wash(210, 2800, 0.8, 0.18, 0.19)
    }
    const submerged = below ? (0.58 + 0.42 * depth) * (1 - rise) : 0
    if (!callStarted && depth > 0.76 && rise < 0.35) {
      callStarted = true
      void call().catch(() => {
        /* The ocean still plays if the optional clip fails. */
      })
    }
    voice.gain.setTargetAtTime(submerged * 1.55, now, 0.28)
    city.gain.setTargetAtTime(journey.portal * (1 - rise) * 1.4, now, 0.32)
    hum.frequency.setTargetAtTime(155 + route * 16, now, 0.4)
    water.frequency.setTargetAtTime(16500 * Math.pow(0.029, submerged), now, 0.14)
    if (Math.floor(route) !== chapter) {
      chapter = Math.floor(route)
      drop(240, 0.015)
    }
    if (Math.abs(scrollY - lastY) > 70 && now - lastWash > 0.22) {
      wash(260, scrollY > lastY ? 420 : 190, 0.17, 0.012, 0.045, scrollSound)
      lastWash = now
      lastY = scrollY
    }
    scrollSwish()
  }
  let lastTick = -1
  function tick() {
    if (context.currentTime - lastTick < 0.085) return
    lastTick = context.currentTime
    wash(3500, 1050, 0.048, 0.057)
  }
  const findControl = (target: EventTarget | null) =>
    target instanceof Element
      ? target.closest('a,button,input,textarea,select,summary,[role="option"]')
      : null
  const events = { capture: true, signal }
  document.addEventListener(
    'pointerover',
    (e) => {
      const target = findControl(e.target)
      if (e.pointerType === 'mouse' && target && target !== findControl(e.relatedTarget)) tick()
    },
    events,
  )
  document.addEventListener(
    'focusin',
    (e) => {
      if (findControl(e.target)?.matches(':focus-visible')) tick()
    },
    events,
  )
  document.addEventListener(
    'click',
    (e) => {
      const element = findControl(e.target)
      if (!element || element.matches('.sound,:disabled')) return
      if (element.matches('.abyss-call[aria-pressed="false"]')) {
        wash(275, 44, 3.4, 0.32, 0.56)
        drop(147, 0.034, 0.08, 0.5, true)
        drop(76, 0.043, 0.71, -0.2, true)
        drop(74, 0.021, 1.45, -0.62, true)
      } else if (element.matches('.send-ping,.blip,.stack-key')) {
        const rect = element.getBoundingClientRect()
        const pan = Math.max(-0.95, Math.min(0.95, ((rect.x + rect.width / 2) / innerWidth) * 2 - 1))
        if (element.matches('.stack-key')) {
          const hz = 320 + Number(element.querySelector('.mono')?.textContent) * 23
          drop(hz, 0.044, 0, pan)
          drop(hz * 1.4, 0.023, 0.09, -pan)
        } else {
          drop(810, 0.042, 0, pan, true)
          drop(810, 0.018, 0.29, -0.73, true)
          drop(810, 0.009, 0.58, 0.73, true)
        }
      } else if (element.matches('a')) wash(650, 2400, 0.24, 0.115, 0.033)
      else if (element.matches('[aria-haspopup],.close')) wash(1600, 260, 0.28, 0.15)
      else drop(element.matches('.print') ? 380 : 290, 0.052)
    },
    events,
  )
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key.startsWith('Arrow') || e.key === 'Escape' || e.key === 'Home' || e.key === 'End') tick()
    },
    events,
  )
  document.addEventListener('input', tick, events)
  document.addEventListener('invalid', tick, events)
  document.addEventListener(
    'scroll',
    (e) => {
      if (e.target instanceof Element && e.target.matches('.rail-track,.print-view,.work-index')) {
        scrollSwish()
        if (context.currentTime - lastWash > 0.22) {
          wash(260, 340, 0.17, 0.012, 0.045, scrollSound)
          lastWash = context.currentTime
        }
      }
    },
    events,
  )
  document.addEventListener('submit', () => wash(180, 2300, 0.4, 0.14, 0.09), events)
  const feedback = new MutationObserver((changes) => {
    for (const change of changes) {
      const target = change.target instanceof Element ? change.target : change.target.parentElement
      if (!target) continue
      if (target.matches('dialog'))
        wash(
          target.hasAttribute('open') ? 280 : 1400,
          target.hasAttribute('open') ? 1400 : 280,
          0.32,
          0.09,
          0.06,
        )
      else if (target.textContent === profile.form.success || target.textContent === 'Copied')
        drop(480, 0.06)
      else if (target.textContent && target.textContent !== profile.form.sending)
        wash(600, 100, 0.32, 0.16)
    }
  })
  document
    .querySelectorAll('dialog')
    .forEach((el) => feedback.observe(el, { attributeFilter: ['open'] }))
  document
    .querySelectorAll('#contact [role="status"],#contact [aria-live]')
    .forEach((el) => feedback.observe(el, { childList: true, characterData: true, subtree: true }))
  window.addEventListener('scroll', tide, { signal, passive: true })
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) void context.suspend()
      else void context.resume()
    },
    { signal },
  )
  tide()
  drop(360, 0.05)
  const ready = Promise.all([
    resumed,
    fetch(url, { signal }).then(async (response) => {
      if (!response.ok) throw new Error('Ocean audio unavailable')
      return context.decodeAudioData(await response.arrayBuffer())
    }),
  ]).then(([, buffer]) => {
    if (signal.aborted) return
    const waves = context.createBufferSource()
    waves.buffer = buffer
    waves.loop = true
    waves.connect(water)
    waves.connect(hum)
    waves.start()
    // This field recording peaks at 0.22 with an RMS of 0.0097. Leave headroom for the splash.
    volume.gain.setTargetAtTime(1.9, context.currentTime, 0.36)
  })
  return {
    ready,
    stop() {
      clearTimeout(scrollQuiet)
      clearInterval(visualize)
      bars.forEach((bar) => bar.style.removeProperty('transform'))
      controller.abort()
      feedback.disconnect()
      void context.close()
    },
  }
}

export function useSound() {
  const session = useRef<ReturnType<typeof startOcean> | null>(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)
  useEffect(() => () => session.current?.stop(), [])
  function toggleSound() {
    if (!assets.sound) return
    if (session.current) {
      session.current.stop()
      session.current = null
      setPlaying(false)
      return
    }
    setError(false)
    try {
      const current = startOcean(assets.sound)
      session.current = current
      setPlaying(true)
      void current.ready.catch(() => {
        if (session.current !== current) return
        current.stop()
        session.current = null
        setPlaying(false)
        setError(true)
      })
    } catch {
      setError(true)
    }
  }
  return { playing, toggleSound, error }
}
