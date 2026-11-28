const SELECTOR = [
  '.usp__card',
  '.pricing-grid .card',
  '.featured__card-wrap .card',
  '.vodcast__card',
  '.vod-yield__card',
  '.video-types__card',
  '.process__card',
  '.aanbod__wat',
  '.aanbod__jaar',
  '.ek__card',
].join(', ')

function inView(el: HTMLElement) {
  const rect = el.getBoundingClientRect()
  return rect.top < window.innerHeight * 0.86 && rect.bottom > window.innerHeight * 0.08
}

function play(el: HTMLElement, delay: number) {
  if (el.dataset.pop === 'done' || el.dataset.pop === 'play') return
  el.dataset.pop = 'play'
  el.style.setProperty('--d', `${delay}ms`)
  el.classList.remove('is-block-pop-wait')
  el.classList.add('is-block-pop')
  const finish = () => {
    el.dataset.pop = 'done'
    el.classList.add('is-block-pop--done')
  }
  el.addEventListener('animationend', (event) => {
    if (event.target === el) finish()
  }, { once: true })
}

/** Blokken ploppen van onderen omhoog zodra je erover scrolt. */
export function initBlockPop() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const seen = new WeakSet<HTMLElement>()

  function sync() {
    const blocks = [...document.querySelectorAll<HTMLElement>(SELECTOR)]
    const groups = new Map<HTMLElement, HTMLElement[]>()
    for (const el of blocks) {
      const parent = el.parentElement
      if (!parent) continue
      const list = groups.get(parent) ?? []
      list.push(el)
      groups.set(parent, list)
    }

    for (const list of groups.values()) {
      list.forEach((el, index) => {
        if (seen.has(el) || el.dataset.pop === 'done' || el.dataset.pop === 'play') return
        if (!inView(el)) {
          el.classList.add('is-block-pop-wait')
          return
        }
        seen.add(el)
        play(el, index * 140)
      })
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
