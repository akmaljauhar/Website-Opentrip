/** ScrollToTop — starts every new page at the top (the browser's own restore is off). */
import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'

if ('scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual'
}

export default function ScrollToTop() {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}
