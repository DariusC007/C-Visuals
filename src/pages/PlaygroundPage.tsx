import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import {
  PlaygroundEditor,
  PlaygroundControls,
  PlaygroundVariablesPanel,
  PlaygroundOutputPanel,
  PlaygroundExplanationPanel,
  LiveVariablesPanel,
  LessonSelector,
  Breadcrumb,
} from '../components'
import { usePlayground } from '../hooks'
import { announce, announceImmediate } from '../utils'
import { Icon } from '../components/Icon'

export function PlaygroundPage() {
  const {
    code,
    setCode,
    status,
    currentState,
    states,
    currentStateIndex,
    error,
    inputRequest,
    run,
    step,
    pause,
    resume,
    reset,
    provideInput,
    goToState,
    speed,
    setSpeed,
  } = usePlayground()

  // Document title
  useEffect(() => {
    document.title = 'Playground C++ | C++ Visual Bac'
    return () => {
      document.title = 'C++ Visual Bac România'
    }
  }, [])

  // Announce state changes for accessibility
  useEffect(() => {
    if (currentState?.explanation) {
      announce(currentState.explanation)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentState?.stepIndex])

  useEffect(() => {
    if (error) {
      announceImmediate(`Eroare la linia ${error.line}: ${error.message}`)
    }
  }, [error])

  const canStep = status === 'idle' || status === 'paused' || status === 'error'

  return (
    <main className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      <Helmet>
        <title>Playground C++ Online — Execuție vizuală pas cu pas | C++ Visual</title>
        <meta name="description" content="Scrie și execută cod C++ direct în browser. Vizualizează variabilele, vectorii și matricele pas cu pas, fără instalare. Gratuit, pentru Bacalaureat." />
        <link rel="canonical" href="/playground" />
      </Helmet>
      {/* Skip link */}
      <a href="#playground-editor" className="skip-link">
        Salt la editor
      </a>

      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <Breadcrumb
            items={[
              { label: 'Acasă', href: '/' },
              { label: 'Playground C++' },
            ]}
          />
          <Link
            to="/"
            className="btn btn-secondary text-sm"
            aria-label="Înapoi la pagina principală"
          >
            ← Înapoi
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <section className="py-8 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Title and Description */}
          <div className="mb-8 text-center">
            <h1 className="text-3xl md:text-4xl font-bold text-primary-800 mb-3 flex items-center justify-center gap-2">
              <Icon name="toolbox" size={32} />
              Playground C++
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Scrie cod C++ și vizualizează execuția pas cu pas. Observă cum se modifică
              variabilele, vectorii și outputul în timp real.
            </p>
            {/* Lesson Selector */}
            <div className="mt-4 flex justify-center">
              <LessonSelector
                onSelectCode={(code, title) => {
                  setCode(code)
                  reset()
                  announce(`Codul lecției "${title}" a fost încărcat`)
                }}
              />
            </div>
          </div>

          {/* Controls */}
          <div className="mb-6">
            <PlaygroundControls
              status={status}
              onRun={run}
              onStep={step}
              onPause={pause}
              onResume={resume}
              onReset={reset}
              speed={speed}
              onSpeedChange={setSpeed}
              canStep={canStep}
              stateCount={states.length}
              currentStateIndex={currentStateIndex}
              onGoToState={goToState}
            />
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Editor */}
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Icon name="note" size={28} />
                  Editor de cod
                </h2>
                <div id="playground-editor">
                  <PlaygroundEditor
                    code={code}
                    onChange={setCode}
                    highlightedLine={currentState?.currentLine}
                    errorLine={error?.line}
                    readOnly={status === 'running'}
                    className="h-96 lg:h-[500px]"
                  />
                </div>
              </div>

              {/* Explanation Panel */}
              <div>
                <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Icon name="bulb" size={28} />
                  Explicație
                </h2>
                <PlaygroundExplanationPanel state={currentState} error={error} />
              </div>
            </div>

            {/* Right Column - Variables, Output */}
            <div className="space-y-6">
              {/* Live Variables Panel - Real-time parsing */}
              <div>
                <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Icon name="barchart" size={28} />
                  Variabile Live
                </h2>
                <LiveVariablesPanel
                  code={code}
                  className="h-48 lg:h-56"
                />
              </div>

              {/* Runtime Variables Panel - During execution */}
              <div>
                <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Icon name="barchart" size={28} />
                  Variabile Runtime
                </h2>
                <PlaygroundVariablesPanel
                  state={currentState}
                  className="h-48 lg:h-56"
                />
              </div>

              {/* Output Panel */}
              <div>
                <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Icon name="screen" size={28} />
                  Consolă
                </h2>
                <PlaygroundOutputPanel
                  state={currentState}
                  inputRequest={inputRequest}
                  onProvideInput={provideInput}
                  className="h-48 lg:h-56"
                />
              </div>
            </div>
          </div>

          {/* Help Section */}
          <div className="mt-8 bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Icon name="reference" size={26} />
              Cum să folosești Playground-ul
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm text-gray-600">
              <div>
                <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <Icon name="target" size={22} /> Comenzi
                </h3>
                <ul className="space-y-1">
                  <li>
                    <strong>Rulează</strong> – execută codul automat pas cu pas
                  </li>
                  <li>
                    <strong>Pas</strong> – execută un singur pas
                  </li>
                  <li>
                    <strong>Pauză</strong> – oprește temporar execuția
                  </li>
                  <li>
                    <strong>Reset</strong> – resetează la starea inițială
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">⚡ Funcții suportate</h3>
                <ul className="space-y-1">
                  <li>Variabile: int, long long, string</li>
                  <li>Vectori (tablouri unidimensionale)</li>
                  <li>Funcții: parametri prin valoare și referință, recursivitate</li>
                  <li>Struct și pointeri (new, delete)</li>
                  <li>Structuri: if, else, for, while, do-while</li>
                  <li>Input/Output: cin, cout</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">⚠️ Limitări</h3>
                <ul className="space-y-1">
                  <li>Nu sunt suportate: matrice, switch</li>
                  <li>Nu sunt suportate: float, double, metode în clase</li>
                  <li>Maxim 1000 de pași de execuție</li>
                  <li>Detectare bucle infinite</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-gray-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto text-center text-gray-600 text-sm">
          <p>
            <Link to="/" className="text-primary-600 hover:underline">
              C++ Visual Bac România
            </Link>{' '}
            – Învață C++ vizual pentru examenul de Bacalaureat
          </p>
        </div>
      </footer>
    </main>
  )
}
