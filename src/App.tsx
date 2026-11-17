import { useCallback, useEffect, useState } from 'react'
import { initSmoothScroll, lockScroll, ScrollTrigger } from './lib/motion'
import Loader from './components/Loader'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import Story from './components/Story'
import Signatures from './components/Signatures'
import Menu from './components/Menu'
import Voices from './components/Voices'
import Gallery from './components/Gallery'
import Locations from './components/Locations'
import Contact from './components/Contact'
import Footer from './components/Footer'
import Cursor from './components/Cursor'

export default function App() {
  const [sceneReady, setSceneReady] = useState(false)
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    initSmoothScroll()
    lockScroll(true)
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    document.fonts?.ready.then(refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])

  const onEnter = useCallback(() => {
    setEntered(true)
    lockScroll(false)
    requestAnimationFrame(() => ScrollTrigger.refresh())
    // honour deep links like /#menu after the intro
    const hash = window.location.hash
    if (hash && hash.length > 1) {
      window.setTimeout(() => document.querySelector(hash)?.scrollIntoView(), 600)
    }
  }, [])

  return (
    <div className="grain">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Loader ready={sceneReady} onDone={onEnter} />
      <Cursor />
      <Nav show={entered} />
      <main id="main">
        <Hero start={entered} onReady={() => setSceneReady(true)} />
        <Marquee />
        <Story />
        <Signatures />
        <Menu />
        <Voices />
        <Gallery />
        <Locations />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
