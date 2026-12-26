import { useProgress } from '@react-three/drei/core/Progress.js'
import { DefaultLoadingManager as manager, ImageLoader } from 'three'
import { useEffect } from 'react'
import { preloadModel } from '../lib/preloadModel'
import sky from '../ocean.webp'
import { assets } from '../config'

export default function Progress({
  report,
  finish,
  fail,
}: {
  report: (n: number) => void
  finish: () => void
  fail: () => void
}) {
  const { progress, total } = useProgress()
  useEffect(() => {
    if (total) report(Math.round(progress))
  }, [progress, total, report])
  useEffect(() => {
    const model = assets.model ? preloadModel(assets.model).catch(() => null) : null
    const loads = ['600 36px Space', '12px Plex'].map((font) => {
      manager.itemStart(font)
      return document.fonts.load(font).finally(() => manager.itemEnd(font))
    })
    Promise.all([
      ...loads,
      model,
      new ImageLoader().loadAsync(sky).then((image) => image.decode()),
    ]).then(finish, fail)
  }, [finish, fail])
  return null
}
