import { useEffect, useState, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useLessonLoader, useVisualization, useLocalProgress, useKeyboardNav, useLessonManifest } from '../hooks'
import { categoryNames } from '../schemas'
import { CodePanel, MemoryPanel, OutputPanel } from '../visualizers'
import { ControlBar, Breadcrumb, LoadingSpinner, StepFeedback } from '../components'
import { trackLessonStart, trackLessonComplete, announce } from '../utils'

const difficultyLabel: Record<string, string> = {
  incepator: 'începător',
  mediu: 'mediu',
  avansat: 'avansat',
}

export function LessonView() {
  const { category, id, version: versionParam } = useParams<{
    category: string
    id: string
    version?: string
  }>()
  const navigate = useNavigate()
  const version = versionParam ? parseInt(versionParam) : undefined

  const { lesson, isLoading, error, availableVersions } = useLessonLoader(category, id, version)
  const { getLessonById } = useLessonManifest()
  const { progress, markComplete, updateLastStep, setLastVisited, setSpeed } = useLocalProgress()

  const [isComplete, setIsComplete] = useState(false)
  const [lessonStartTime] = useState(() => Date.now())

  // Check if lesson was already completed before
  useEffect(() => {
    if (lesson) {
      const isAlreadyComplete = progress.completedLessons.some(l => l.id === lesson.id)
      if (isAlreadyComplete) {
        setIsComplete(true)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson?.id, progress.completedLessons])

  // Mark lesson complete when reaching the last step (manual or auto)
  const handleStepChange = useCallback((step: number) => {
    if (lesson) {
      updateLastStep(lesson.id, lesson.version, step)
      announce(`Pasul ${step + 1}: ${lesson.steps[step]?.explanation || ''}`)
      
      // Mark complete when reaching the last step
      if (step === lesson.steps.length - 1 && !isComplete) {
        setIsComplete(true)
        markComplete(lesson.id, lesson.version)
        trackLessonComplete(lesson.id, lesson.version, Date.now() - lessonStartTime, 0)
        announce('Felicitări! Ai completat lecția.')
      }
    }
  }, [lesson, isComplete, updateLastStep, markComplete, lessonStartTime])

  // Visualization state
  const visualization = useVisualization(lesson, {
    initialSpeed: progress.preferredSpeed,
    onStepChange: handleStepChange,
  })

  // Keyboard navigation
  useKeyboardNav({
    onPlay: visualization.togglePlay,
    onNext: visualization.nextStep,
    onPrev: visualization.prevStep,
    onReset: visualization.reset,
    enabled: !!lesson,
  })

  // Track lesson start and set last visited
  useEffect(() => {
    if (lesson && category) {
      setLastVisited(category, lesson.id, lesson.version)
      trackLessonStart(lesson.id, lesson.version, category)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson?.id, lesson?.version, category, setLastVisited])

  // document.title is now handled by <Helmet> below

  // Speed change handler
  const handleSpeedChange = (newSpeed: number) => {
    visualization.setSpeed(newSpeed)
    setSpeed(newSpeed)
  }

  // Get next lesson from manifest
  const nextLesson = lesson?.nextLessonId 
    ? getLessonById(lesson.nextLessonId)
    : undefined

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-6 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-error-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-error-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">{error.message}</h1>
          {error.details && (
            <ul className="text-sm text-gray-600 mb-4">
              {error.details.map((detail, i) => (
                <li key={i}>{detail}</li>
              ))}
            </ul>
          )}
          <Link to="/" className="btn btn-primary">
            Înapoi acasă
          </Link>
        </div>
      </main>
    )
  }

  if (!lesson) {
    return null
  }

  const categoryName = category ? categoryNames[category] : ''
  const canonicalUrl = `/lectie/${category}/${id}`
  const metaDescription =
    `${lesson.objectives[0]}. Lecție interactivă cu ${lesson.steps.length} pași vizuali. ` +
    `Nivel: ${difficultyLabel[lesson.difficulty] ?? lesson.difficulty}. ` +
    `Timp estimat: ${lesson.estimatedMinutes} minute.`

  const schemaJson = {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: lesson.title,
    description: lesson.summary,
    learningResourceType: 'InteractiveResource',
    teaches: lesson.objectives,
    timeRequired: `PT${lesson.estimatedMinutes}M`,
    inLanguage: 'ro',
    educationalLevel:
      lesson.difficulty === 'incepator'
        ? 'beginner'
        : lesson.difficulty === 'mediu'
          ? 'intermediate'
          : 'advanced',
    isPartOf: {
      '@type': 'Course',
      name: `${categoryName} — C++ Visual Bacalaureat`,
      provider: {
        '@type': 'Person',
        name: 'Darius Cosoreci',
        url: '/despre',
      },
    },
  }

  return (
    <>
      <Helmet>
        <title>{`${lesson.title} în C++ — C++ Visual Bacalaureat`}</title>
        <meta name="description" content={metaDescription} />
        <meta property="og:title" content={`${lesson.title} — C++ Visual Bacalaureat`} />
        <meta property="og:description" content={lesson.summary} />
        <link rel="canonical" href={canonicalUrl} />
        <script type="application/ld+json">{JSON.stringify(schemaJson)}</script>
      </Helmet>
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Breadcrumb
              items={[
                { label: 'Acasă', href: '/' },
                { label: categoryName, href: `/materie/${category}` },
                { label: lesson.title },
              ]}
            />
            <div className="flex items-center gap-2">
              {/* Version indicator */}
              {availableVersions.length > 1 && (
                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  v{lesson.version}
                </span>
              )}
              {/* Print button */}
              <Link
                to={`/lectie/${category}/${id}/print`}
                className="btn-icon p-2 text-gray-500 hover:text-gray-700"
                title="Printează lecția"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main aria-label={`Lecție: ${lesson.title}`} className="max-w-7xl mx-auto px-4 py-6">
        {/* Lesson title and problem */}
        <section className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{lesson.title}</h1>
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <h2 className="text-sm font-medium text-gray-500 mb-2">Enunț</h2>
            <p className="text-gray-700">{lesson.summary}</p>
          </div>
        </section>

        {/* Completion celebration */}
        {isComplete && (
          <div className="mb-6 bg-success-50 border border-success-200 rounded-lg p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-success-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-success-800">Felicitări!</p>
                <p className="text-sm text-success-700">Ai completat această lecție.</p>
              </div>
            </div>
            {nextLesson && (
              <button
                onClick={() => navigate(`/lectie/${category}/${nextLesson.id}`)}
                className="btn btn-primary"
              >
                Următoarea lecție →
              </button>
            )}
          </div>
        )}

        {/* Main visualization area */}
        <div className="grid lg:grid-cols-5 gap-6 mb-6">
          {/* Code panel - 2 columns */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
                <h2 className="text-sm font-medium text-gray-700">Cod C++</h2>
              </div>
              <CodePanel
                cppCode={lesson.codeTemplate}
                highlightedLine={visualization.highlightedLine}
              />
            </div>

            {/* Output panel */}
            <OutputPanel
              steps={lesson.steps}
              currentStep={visualization.currentStep}
            />
          </div>

          {/* Memory panel - 3 columns */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
                <h2 className="text-sm font-medium text-gray-700">Memorie</h2>
              </div>
              <MemoryPanel memoryState={visualization.memoryState} />
            </div>
          </div>
        </div>

        {/* Explanation box */}
        <section className="mb-6">
          <div
            className="bg-primary-50 border border-primary-200 rounded-lg p-4"
            aria-live="polite"
            aria-atomic="true"
          >
            <h2 className="text-sm font-medium text-primary-700 mb-1">
              Pasul {visualization.currentStep + 1} din {visualization.totalSteps}
            </h2>
            <p className="text-primary-900">{visualization.explanation}</p>
          </div>
        </section>

        {/* Step feedback */}
        <section className="mb-6">
          <StepFeedback
            lessonId={lesson.id}
            version={lesson.version}
            stepIndex={visualization.currentStep}
          />
        </section>

        {/* Common mistakes accordion */}
        <section className="mb-6">
          <details className="bg-white rounded-lg border border-gray-200">
            <summary className="px-4 py-3 cursor-pointer font-medium text-gray-900 hover:bg-gray-50">
              Greșeli frecvente la Bac ({lesson.commonMistakes.length})
            </summary>
            <div className="px-4 pb-4 space-y-4">
              {lesson.commonMistakes.map((mistake, index) => (
                <div key={index} className="border-l-4 border-error-300 pl-4">
                  <p className="text-error-700">
                    <strong>❌ Greșeală:</strong> {mistake.description}
                  </p>
                  <p className="text-error-600 font-mono text-sm mt-1">
                    {mistake.wrong}
                  </p>
                  <p className="text-success-700 mt-1">
                    <strong>✓ Corect:</strong>
                  </p>
                  <p className="text-success-600 font-mono text-sm">
                    {mistake.correct}
                  </p>
                  <p className="text-gray-600 text-sm mt-1 italic">
                    {mistake.explanation}
                  </p>
                </div>
              ))}
            </div>
          </details>
        </section>
      </main>

      {/* Control bar */}
      <ControlBar
        currentStep={visualization.currentStep}
        totalSteps={visualization.totalSteps}
        isPlaying={visualization.isPlaying}
        speed={visualization.speed}
        isFirstStep={visualization.isFirstStep}
        isLastStep={visualization.isLastStep}
        onPlay={visualization.play}
        onPause={visualization.pause}
        onNext={visualization.nextStep}
        onPrev={visualization.prevStep}
        onReset={visualization.reset}
        onSpeedChange={handleSpeedChange}
      />
    </div>
    </>
  )
}
