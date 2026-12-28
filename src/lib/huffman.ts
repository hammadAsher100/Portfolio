type Node = { weight: number; symbol?: string; pair?: [Node, Node] }
type Point = [number, number]
export function huffman(input: string) {
  const counts = new Map<string, number>()
  for (const char of input) counts.set(char, (counts.get(char) ?? 0) + 1)
  const queue: Node[] = Array.from(counts, ([symbol, weight]) => ({ symbol, weight }))
  while (queue.length > 1) {
    queue.sort((a, b) => a.weight - b.weight)
    const [left, right] = queue.splice(0, 2)
    queue.push({ weight: left.weight + right.weight, pair: [left, right] })
  }
  const edges: [Point, Point][] = []
  const nodes: { x: number; y: number; label: string }[] = []
  const codes: string[] = []
  let leaf = 0,
    bits = 0
  function visit(node: Node, code = ''): Point {
    const y = 14 + code.length * 27
    let x: number
    const label = node.symbol === ' ' ? '␣' : (node.symbol ?? '')
    if (node.pair) {
      const a = visit(node.pair[0], code + '0'),
        b = visit(node.pair[1], code + '1')
      x = (a[0] + b[0]) / 2
      edges.push([[x, y], a], [[x, y], b])
    } else {
      x = (400 * (leaf++ + 0.5)) / counts.size
      codes.push(label + ' ' + (code || '0'))
      bits += node.weight * Math.max(1, code.length)
    }
    nodes.push({ x, y, label })
    return [x, y]
  }
  if (queue.length) visit(queue[0])
  return { edges, nodes, codes, bits }
}
