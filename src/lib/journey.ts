export const clamp = (n: number) => Math.min(1, Math.max(0, n))
export const smooth = (n: number) => {
  const t = clamp(n)
  return t * t * (3 - 2 * t)
}
// Frame callbacks read this directly to avoid React renders on scroll.
export const journey = {
  fall: 0,
  depth: 0,
  rise: 0,
  progress: 0,
  portal: 0,
  route: 0,
  velocity: 0,
  actorX: 0.5,
  actorY: 0.5,
  pointerX: 0,
  pointerY: 0,
}
