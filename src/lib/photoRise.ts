const SELECTOR = [
  '.werk__item',
  '.gallery__item',
  '.vod-gallery__item',
  '.klant-photo-item',
  '.photo-item',
  '.overview__image',
  '.video-upsell__image',
  '.story__photo',
  '.meer__photo',
  '.relaties__photo',
  '.photo-carousel',
].join(', ')

function inView(el: HTMLElement) {
  const rect = el.getBoundingClientRect()
  return rect.top < window.innerHeight * 0.82 && rect.bottom > 24
}

function play(el: HTMLElement, delay: number) {
  if (el.dataset.photoRise === 'done' || el.dataset.photoRise === 'play') return
  el.dataset.photoRise = 'play'
  el.style.setProperty('--d', `${delay}ms`)
  el.classList.remove('is-photo-wait')
  el.classList.add('is-photo-rise')
  el.addEventListener('animationend', (event) => {
    if (event.target !== el) return
    el.dataset.photoRise = 'done'
    el.classList.add('is-photo-rise--done')
  }, { once: true })
}

/** Foto's komen 24px omhoog in 0,8 seconde zodra je erover scrolt. */
export function initPhotoRise() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const sync = () => {
    const photos = [...document.querySelectorAll<HTMLElement>(SELECTOR)]
    const groups = new Map<HTMLElement, HTMLElement[]>()
    for (const el of photos) {
      const parent = el.parentElement
      if (!parent) continue
      const list = groups.get(parent) ?? []
      list.push(el)
      groups.set(parent, list)
    }

    for (const list of groups.values()) {
      let wave = 0
      for (const el of list) {
        if (el.dataset.photoRise === 'done' || el.dataset.photoRise === 'play') continue
        if (!inView(el)) {
          el.classList.add('is-photo-wait')
          continue
        }
        play(el, Math.min(wave, 4) * 70)
        wave += 1
      }
    }
  }

  let queued = false
  const schedule = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => {
      queued = false
      sync()
    })
  }

  schedule()
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true })
}
