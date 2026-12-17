// Holds the first-load preloader until the first-screen media is ready.
// Elements marked [data-media-gate] (hero video/image, reference films) must be
// playable. Scroll-film frame data ([data-activeframe-h264]) is warmed into the HTTP
// cache in the background so it does not compete with the gated videos.
// The timeout keeps a stalled network from trapping visitors on the loader.
const MEDIA_TIMEOUT = 15000

function videoReady(video) {
  return new Promise((resolve) => {
    if (video.readyState >= 3 || video.error) return resolve()
    video.preload = 'auto'
    const done = () => {
      video.removeEventListener('canplaythrough', done)
      video.removeEventListener('error', done)
      resolve()
    }
    video.addEventListener('canplaythrough', done)
    video.addEventListener('error', done)
  })
}

function imageReady(image) {
  return new Promise((resolve) => {
    if (image.complete) return resolve()
    const done = () => {
      image.removeEventListener('load', done)
      image.removeEventListener('error', done)
      resolve()
    }
    image.addEventListener('load', done)
    image.addEventListener('error', done)
  })
}

function filmDataReady(url) {
  return fetch(url).then((response) => response.arrayBuffer()).catch(() => {})
}

export function waitForFirstScreenMedia(root, timeout = MEDIA_TIMEOUT) {
  const gated = [...root.querySelectorAll('[data-media-gate]')].map((element) =>
    element.tagName === 'VIDEO' ? videoReady(element) : imageReady(element))
  const everything = Promise.all(gated)
  const limit = new Promise((resolve) => setTimeout(resolve, timeout))
  return Promise.race([everything, limit]).then(() => {
    root.querySelectorAll('[data-activeframe-h264]').forEach((element) => filmDataReady(element.dataset.activeframeH264))
  })
}
