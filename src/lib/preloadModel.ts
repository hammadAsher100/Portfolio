import { FileLoader } from 'three'

// Keep only the encoded bytes. A fresh parse on remount owns its own GPU resources.
const buffers = new Map<string, Promise<ArrayBuffer>>()
export function preloadModel(url: string) {
  const pending = buffers.get(url)
  if (pending) return pending
  const request = new FileLoader()
    .setResponseType('arraybuffer')
    .loadAsync(url)
    .then((data) => {
      if (typeof data === 'string') throw Error('Expected binary glTF')
      return data
    })
  request.catch(() => buffers.delete(url))
  buffers.set(url, request)
  return request
}
