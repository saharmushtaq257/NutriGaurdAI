import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import Nav from './components/landing/Nav'
import Hero from './components/landing/Hero'
import Marquee from './components/landing/Marquee'
import Problem from './components/landing/Problem'
import Method from './components/landing/Method'
import DemoVideo from './components/landing/DemoVideo'
import DataSection from './components/landing/DataSection'
import Preview from './components/landing/Preview'
import FoodGuidance from './components/landing/FoodGuidance'
import Evidence from './components/landing/Evidence'
import FAQ from './components/landing/FAQ'
import CTA from './components/landing/CTA'
import Footer from './components/landing/Footer'
import ScreeningFlow from './components/app/ScreeningFlow'
import ResultsView from './components/app/ResultsView'
import BackToTop from './components/ui/BackToTop'
import { AppLoader, ScreeningLoader } from './components/ui/Loader'
import { requestScreening } from './lib/api'
import { localScreening } from './lib/screening'

const MIN_SCREENING_MS = 1900

function App() {
  const [view, setView] = useState('landing') // landing | screening | results
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [booting, setBooting] = useState(
    () => typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    if (!booting) return undefined
    const timer = window.setTimeout(() => setBooting(false), 420)
    return () => window.clearTimeout(timer)
  }, [booting])

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  const goHome = useCallback(() => {
    setView('landing')
    setResult(null)
    setTimeout(scrollTop, 10)
  }, [])

  const startScreening = useCallback(() => {
    setResult(null)
    setView('screening')
    setTimeout(scrollTop, 10)
  }, [])

  const handleSubmit = async (payload) => {
    const started = Date.now()
    setLoading(true)
    let data
    try {
      data = await requestScreening(payload)
    } catch {
      data = localScreening(payload)
    }
    // let the staged loader finish so the transition never snaps
    const elapsed = Date.now() - started
    if (elapsed < MIN_SCREENING_MS) {
      await new Promise((r) => setTimeout(r, MIN_SCREENING_MS - elapsed))
    }
    setResult(data)
    setView('results')
    setLoading(false)
    setTimeout(scrollTop, 10)
  }

  return (
    <div className="min-h-screen">
      <Nav onStart={startScreening} onHome={goHome} solid={view !== 'landing'} />

      {view === 'landing' && (
        <main>
          <Hero onStart={startScreening} ready={!booting} />
          <Marquee />
          <Problem />
          <Method />
          <DemoVideo />
          <DataSection />
          <Preview />
          <FoodGuidance />
          <Evidence />
          <FAQ />
          <CTA onStart={startScreening} />
          <Footer onNavigate={goHome} onStart={startScreening} />
        </main>
      )}

      {view === 'screening' && (
        <ScreeningFlow onSubmit={handleSubmit} onExit={goHome} loading={loading} />
      )}

      {view === 'results' && result && (
        <>
          <ResultsView result={result} onRestart={startScreening} onHome={goHome} />
          <Footer onNavigate={goHome} onStart={startScreening} />
        </>
      )}

      <BackToTop />

      <AnimatePresence>{booting && <AppLoader key="boot" />}</AnimatePresence>
      <AnimatePresence>{loading && <ScreeningLoader key="screening" />}</AnimatePresence>
    </div>
  )
}

export default App
