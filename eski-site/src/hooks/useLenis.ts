import { useEffect } from 'react'
import Lenis from 'lenis'

export function useLenis() {
  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    })

    let rafId = 0
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    // Allow programmatic smooth scroll reset on route changes
    const onScrollTop = () => lenis.scrollTo(0, { immediate: true })
    window.addEventListener('erasmus-scroll-top', onScrollTop)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('erasmus-scroll-top', onScrollTop)
      lenis.destroy()
    }
  }, [])
}
