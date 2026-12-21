// A cold GPU process can block the main thread for hundreds of milliseconds.
const context = new OffscreenCanvas(1, 1).getContext('webgl2')
context?.getExtension('WEBGL_lose_context')?.loseContext()
self.postMessage(Boolean(context))
