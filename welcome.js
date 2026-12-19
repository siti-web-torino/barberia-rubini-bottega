(() => {
  const panel = document.querySelector('.welcome')
  const root = document.documentElement
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const historyEntry = performance.getEntriesByType('navigation')[0]
  if (motion.matches || location.hash || historyEntry?.type === 'back_forward') return

  // Keep the real header logo in the same position in the DOM throughout.
  const logo = document.querySelector('.mast .brand')
  const skip = panel.querySelector('button')
  const controller = new AbortController()
  const options = {signal: controller.signal}
  const fallback = setTimeout(finish, 6100)

  function finish() {
    clearTimeout(fallback)
    controller.abort()
    root.classList.remove('opening')
    panel.hidden = true
    if (document.activeElement === skip) logo.focus({preventScroll:true})
  }

  skip.addEventListener('click', finish, options)
  panel.addEventListener('animationend', event => {
    if (event.target === panel) finish()
  }, options)
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') finish()
  }, options)
  document.addEventListener('focusin', event => {
    if (!panel.contains(event.target)) finish()
  }, options)
  window.addEventListener('pagehide', finish, options)
  window.addEventListener('hashchange', finish, options)
  window.addEventListener('wheel', finish, {passive:true, ...options})
  window.addEventListener('touchmove', finish, {passive:true, ...options})
  motion.addEventListener('change', finish, options)
  root.classList.add('opening')
  panel.hidden = false
})()
