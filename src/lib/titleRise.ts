const TITLES = [
  '.intro__title',
  '.usp__heading',
  '.section-heading__title',
  '.checklist-banner__title',
  '.faq-block__title',
  '.motto-strip__title',
  '.motto-bar__text',
  '.vodcast__title',
  '.caseteaser__title',
  '.ev-block__title',
  '.overview__title',
  '.video-upsell__title',
  '.buiten__title',
  '.actie__title',
  '.crew__title',
  '.contentyear__title',
  '.pijn__title',
  '.waarom__title',
  '.recent__title',
  '.article-faq__title',
  '.rolf__title',
  '.vod-feature__title',
].join(', ')

const SUBS = [
  '.intro__text',
  '.section-heading__subtitle',
  '.checklist-banner__sub',
  '.faq-block__sub',
  '.motto-strip__body',
  '.caseteaser__sub',
  '.ev-block__desc',
].join(', ')

const INSIDE_POP = '.usp__card, .pricing-grid .card, .featured__card-wrap .card, .vodcast__card, .vod-yield__card, .video-types__card, .process__card, .aanbod__wat, .aanbod__jaar, .ek__card'

function inView(el: HTMLElement) {
  const rect = el.getBoundingClientRect()
  return rect.top < window.innerHeight * 0.78 && rect.bottom > 0
}

function play(el: HTMLElement, sub: boolean) {
  if (el.dataset.titleRise === 'done' || el.dataset.titleRise === 'play') return
  el.dataset.titleRise = 'play'
  el.style.setProperty('--rise', sub ? '22px' : '36px')
  el.style.setProperty('--d', sub ? '180ms' : '0ms')
  el.classList.toggle('is-title-sub', sub)
  el.classList.remove('is-title-wait')
  el.classList.add('is-title-rise')
  el.addEventListener('animationend', (event) => {
    if (event.target !== el) return
    el.dataset.titleRise = 'done'
    el.classList.add('is-title-rise--done')
  }, { once: true })
}

function consider(el: HTMLElement, sub: boolean) {
  if (el.closest(INSIDE_POP)) return
  if (el.dataset.titleRise === 'done' || el.dataset.titleRise === 'play') return
  if (!inView(el)) {
    el.style.setProperty('--rise', sub ? '22px' : '36px')
    el.classList.add('is-title-wait')
    return
  }
  play(el, sub)
}

/** Strooktitels schuiven 36px omhoog in 1,6 seconde. De subtekst volgt daarna. */
export function initTitleRise() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const sync = () => {
    document.querySelectorAll<HTMLElement>(TITLES).forEach((el) => consider(el, false))
    document.querySelectorAll<HTMLElement>(SUBS).forEach((el) => consider(el, true))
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
