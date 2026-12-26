import { motion } from '../config'
import { profile } from '../data/profile'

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
      style={{ transitionDuration: motion.wipe + 'ms' }}
      onTransitionEnd={(event) => {
        if (event.target === event.currentTarget && ready) done()
      }}
      role="progressbar"
      aria-label="Loading portfolio"
      aria-valuenow={progress}
    >
      <div className="assembly" aria-hidden style={{ opacity: progress / 200 }}>
        <span>{profile.logo.label}</span>
        {profile.nav.map((n) => (
          <span key={n.href}>{n.label}</span>
        ))}
      </div>
      <div className="load-name" style={{ opacity: progress / 450 }}>
        {profile.hero.name.join(' ')}
      </div>
      <div className="loading">
        <span>Loading / {progress < 100 ? 'Environment' : 'Ready'}</span>
        <strong>{String(progress).padStart(3, '0')}</strong>
      </div>
      <div className="track">
        <div style={{ transform: 'scaleX(' + progress / 100 + ')' }} />
      </div>
    </div>
  )
}
