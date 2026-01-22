import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useLessonLoader } from '../hooks'
import { LoadingSpinner } from '../components'
import { Icon } from '../components/Icon'
import type { Step, Mistake } from '../schemas'

export function LessonPrint() {
  const { category, id, version: versionParam } = useParams<{
    category: string
    id: string
    version?: string
  }>()
  const version = versionParam ? parseInt(versionParam) : undefined

  const { lesson, isLoading, error } = useLessonLoader(category, id, version)

  // Auto-trigger print dialog after render
  useEffect(() => {
    if (lesson) {
      const timer = setTimeout(() => {
        window.print()
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [lesson])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error || !lesson) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-error-600 mb-4">{error?.message || 'Lecția nu a fost găsită'}</p>
          <Link to="/" className="btn btn-primary">
            Înapoi acasă
          </Link>
        </div>
      </main>
    )
  }

  return (
    <div className="print-container max-w-4xl mx-auto p-8">
      {/* No-print back button */}
      <div className="no-print mb-6 flex justify-between items-center">
        <Link
          to={`/lectie/${category}/${id}`}
          className="text-gray-500 hover:text-gray-700 inline-flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Înapoi la lecție
        </Link>
        <button
          onClick={() => window.print()}
          className="btn btn-primary"
        >
          <span className="inline-flex items-center gap-2">
            <Icon name="printer" size={24} />
            Printează
          </span>
        </button>
      </div>

      {/* Print header */}
      <header className="print-header border-b-2 border-gray-300 pb-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{lesson.title}</h1>
        <p className="text-sm text-gray-500 mt-1">
          C++ Visual Bac România • {lesson.category} • Versiunea {lesson.version}
        </p>
      </header>

      {/* Problem description */}
      <section className="problem-section mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Enunț</h2>
        <p className="text-gray-700 bg-gray-50 p-4 rounded border border-gray-200">
          {lesson.summary}
        </p>
      </section>

      {/* C++ Code */}
      <section className="code-section mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Cod C++</h2>
        <pre className="bg-gray-100 p-4 rounded border border-gray-200 overflow-x-auto">
          <code className="text-sm font-mono">
            {lesson.codeTemplate.split('\n').map((line: string, index: number) => (
              <div key={index} className="flex">
                <span className="w-8 text-right pr-4 text-gray-400 select-none">
                  {index + 1}
                </span>
                <span>{line || ' '}</span>
              </div>
            ))}
          </code>
        </pre>
      </section>

      {/* Step-by-step explanations */}
      <section className="steps-section mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Explicații pas cu pas ({lesson.steps.length} pași)
        </h2>
        <div className="space-y-3">
          {lesson.steps.map((step: Step, index: number) => (
            <div key={index} className="step-item flex gap-4 p-3 bg-gray-50 rounded border border-gray-200">
              <div className="shrink-0">
                <span className="inline-block w-8 h-8 bg-primary-100 text-primary-700 rounded-full text-center leading-8 font-bold text-sm">
                  {index + 1}
                </span>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Linia {step.lineNumber}</p>
                <p className="text-gray-800">{step.explanation}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Common mistakes */}
      <section className="mistakes-section mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Greșeli frecvente la Bac ({lesson.commonMistakes.length})
        </h2>
        <div className="space-y-4">
          {lesson.commonMistakes.map((mistake: Mistake, index: number) => (
            <div key={index} className="mistake-item p-4 border border-gray-200 rounded">
              <p className="text-error-700 mb-2">
                <strong>❌ Greșeală:</strong> {mistake.description}
              </p>
              <p className="text-error-600 font-mono text-sm mb-2">
                {mistake.wrong}
              </p>
              <p className="text-success-700 mb-2">
                <strong>✓ Corect:</strong>
              </p>
              <p className="text-success-600 font-mono text-sm mb-2">
                {mistake.correct}
              </p>
              <p className="text-gray-600 text-sm italic">
                <span className="inline-flex items-center gap-2">
                  <Icon name="bulb" size={22} />
                  {mistake.explanation}
                </span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Print footer */}
      <footer className="print-footer pt-4 border-t border-gray-200 text-sm text-gray-500 text-center">
        <p>Generat de C++ Visual Bac România • {new Date().toLocaleDateString('ro-RO')}</p>
        <p className="mt-1">https://cpp-visual-bac.ro</p>
      </footer>
    </div>
  )
}
