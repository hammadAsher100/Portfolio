import { motion } from '../config'

export function Preloader({
  progress,
  ready,
  done,
}: {
  progress: number
  ready: boolean
  done: () => void
}) {
  return (
    <div
      className={'loader' + (ready ? ' lift' : '')}
      role="progressbar"
      aria-label="Loading portfolio"
      aria-valuenow={progress}
      style={{ transitionDuration: motion.wipe + 'ms' }}
      onTransitionEnd={(e) => {
        if (ready && e.target === e.currentTarget) done()
      }}
    >
      <div style={{ transform: 'scaleX(' + progress / 100 + ')' }} />
    </div>
  )
}
