// Keep the original href available to download. Let the browser choose a smaller display file.
export function preview(path: string, size: 'thumb' | 'card' | 'full' = 'card') {
  const stem = 'previews/' + path.replace(/[^A-Za-z0-9]+/g, '-')
  const srcSet =
    size === 'thumb'
      ? stem + '-256.webp'
      : size === 'full'
        ? stem + '-1760.webp'
        : stem + '-960.webp 1x, ' + stem + '-1760.webp 2x'
  return { srcSet, decoding: 'async' as const }
}
