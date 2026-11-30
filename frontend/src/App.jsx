import { useCallback, useState } from 'react'
import Nav from './components/landing/Nav'
import Hero from './components/landing/Hero'
import Marquee from './components/landing/Marquee'
import Problem from './components/landing/Problem'
import Method from './components/landing/Method'
import DataSection from './components/landing/DataSection'
import Preview from './components/landing/Preview'
import FoodGuidance from './components/landing/FoodGuidance'
import Evidence from './components/landing/Evidence'
import FAQ from './components/landing/FAQ'
import CTA from './components/landing/CTA'
import Footer from './components/landing/Footer'
import ScreeningFlow from './components/app/ScreeningFlow'
import ResultsView from './components/app/ResultsView'
import { requestScreening } from './lib/api'
import { localScreening } from './lib/screening'

function App() {
  const [view, setView] = useState('landing') // landing | screening | results
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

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
    setLoading(true)
    let data
    try {
      data = await requestScreening(payload)
    } catch {
      data = localScreening(payload)
    }
    // small pause so the transition does not feel jarring
    await new Promise((r) => setTimeout(r, 350))
    setResult(data)
    setLoading(false)
    setView('results')
    setTimeout(scrollTop, 10)
  }

  return (
    <div className="min-h-screen">
      <Nav onStart={startScreening} onHome={goHome} solid={view !== 'landing'} />

      {view === 'landing' && (
        <main>
          <Hero onStart={startScreening} />
          <Marquee />
          <Problem />
          <Method />
          <DataSection />
          <Preview />
          <FoodGuidance />
          <Evidence />
          <FAQ />
          <CTA onStart={startScreening} />
          <Footer />
        </main>
      )}

      {view === 'screening' && (
        <ScreeningFlow onSubmit={handleSubmit} onExit={goHome} loading={loading} />
      )}

      {view === 'results' && result && (
        <ResultsView result={result} onRestart={startScreening} onHome={goHome} />
      )}
    </div>
  )
}

export default App
