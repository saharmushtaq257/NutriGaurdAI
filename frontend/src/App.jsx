import { useState } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import HowItWorks from './components/HowItWorks'
import ScreeningForm from './components/ScreeningForm'
import ResultsDashboard from './components/ResultsDashboard'
import Footer from './components/Footer'

function App() {
  const [view, setView] = useState('home') // home | screening | results
  const [answers, setAnswers] = useState(null)
  const [result, setResult] = useState(null)

  const startScreening = () => {
    setView('screening')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleComplete = (formAnswers, screeningResult) => {
    setAnswers(formAnswers)
    setResult(screeningResult)
    setView('results')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const reset = () => {
    setAnswers(null)
    setResult(null)
    setView('home')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-surface text-ink">
      <Navbar onStart={startScreening} onHome={reset} />
      {view === 'home' && (
        <>
          <Hero onStart={startScreening} />
          <HowItWorks />
          <section className="py-16 px-6">
            <div className="max-w-5xl mx-auto rounded-3xl bg-brand-950 text-white p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <p className="text-brand-200 text-sm font-semibold tracking-wide uppercase mb-2">Ready to check in?</p>
                <h2 className="text-2xl md:text-3xl font-semibold mb-2">Get a clear, honest screening in minutes.</h2>
                <p className="text-brand-100/80 max-w-xl">Answer a short questionnaire and receive dietary diversity risk insights, contributing factors, and affordable food recommendations.</p>
              </div>
              <button onClick={startScreening} className="shrink-0 bg-white text-brand-900 px-7 py-3.5 rounded-xl font-semibold hover:bg-brand-50 transition shadow-lg">
                Start Screening
              </button>
            </div>
          </section>
          <Footer />
        </>
      )}
      {view === 'screening' && (
        <ScreeningForm onComplete={handleComplete} onCancel={reset} />
      )}
      {view === 'results' && result && (
        <ResultsDashboard result={result} answers={answers} onRestart={startScreening} onHome={reset} />
      )}
    </div>
  )
}

export default App
