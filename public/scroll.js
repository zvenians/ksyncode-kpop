'use strict'

// Hash links are route changes. Never start an anchor tween for them.
const resetPageScroll = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const mouse = matchMedia('(any-pointer: fine)')
  const overlay = document.querySelector('dialog')
  let engine
  function syncOverlay() {
    if (overlay.open) engine?.stop()
    else engine?.start()
  }
  function configure() {
    engine?.destroy()
    engine = null
    if (!window.Lenis || reduce.matches || !mouse.matches || self !== top) return
    engine = new window.Lenis({
      autoRaf: true,
      autoResize: true,
      smoothWheel: true,
      syncTouch: false,
      anchors: false,
      lerp: 0.16,
      prevent: (node) => node.matches?.('textarea, select[multiple], nav.open'),
    })
    syncOverlay()
  }
  new MutationObserver(syncOverlay).observe(overlay, { attributes: true, attributeFilter: ['open'] })
  reduce.addEventListener('change', configure)
  mouse.addEventListener('change', configure)
  configure()
  return () => {
    if (engine) {
      syncOverlay()
      engine.scrollTo(0, { immediate: true, force: true })
    } else window.scrollTo({ top: 0, behavior: 'instant' })
  }
})()
