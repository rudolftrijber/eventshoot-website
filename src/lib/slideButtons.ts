const SELECTOR = '.btn, .navbar__cta, .checklist-banner__btn'

function slideAnim(el: HTMLElement) {
  return el.getAnimations().find(
    (anim): anim is CSSAnimation => anim instanceof CSSAnimation && anim.animationName === 'btn-slide-right',
  )
}

function release(el: HTMLElement) {
  if (el.dataset.slideArm === '1') return
  const anim = slideAnim(el)
  if (!anim) return
  el.dataset.slideArm = '1'
  anim.finished.then(() => {
    el.classList.add('btn-slide--done')
  }).catch(() => {
    delete el.dataset.slideArm
  })
}

function inView(el: HTMLElement) {
  const rect = el.getBoundingClientRect()
  return rect.bottom > 8 && rect.top < window.innerHeight * 0.92
}

function sync(el: HTMLElement) {
  if (el.classList.contains('btn-slide--done')) return
  const anim = slideAnim(el)
  if (!anim) return

  if (inView(el)) {
    if (el.dataset.slideHold === '1') {
      delete el.dataset.slideHold
      delete el.dataset.slideArm
      el.classList.remove('btn-slide--done')
      el.style.animation = 'none'
      void el.offsetWidth
      el.style.animation = ''
    }
    release(el)
    return
  }

  const time = Number(anim.currentTime ?? 0)
  if (anim.playState !== 'paused' || time > 0) {
    anim.pause()
    anim.currentTime = 0
  }
  el.dataset.slideHold = '1'
}

/** Knoppen onder het vouw blijven rechts staan tot ze in beeld komen. */
export function initButtonSlides() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const scan = () => {
    document.querySelectorAll<HTMLElement>(SELECTOR).forEach(sync)
  }

  let queued = false
  const schedule = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => {
      queued = false
      scan()
    })
  }

  schedule()
  window.addEventListener('scroll', schedule, { passive: true })
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true })
}
