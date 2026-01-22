import { Link } from 'react-router-dom'
import { useLessonManifest, useLocalProgress } from '../hooks'
import { categoryNames, categoryIcons } from '../schemas'
import { ProgressRing } from '../components'
import { Icon } from '../components/Icon'

export function LandingPage() {
  const { manifest, isLoading } = useLessonManifest()
  const { progress, getCompletionCount } = useLocalProgress()
  const categories = Object.keys(categoryNames)

  // Calculate completion stats
  const totalLessons = manifest?.lessons.length || 0
  const completedLessons = getCompletionCount()
  const overallProgress = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0

  // Get lessons per category for progress
  const getCategoryProgress = (category: string) => {
    if (!manifest) return { total: 0, completed: 0 }
    const categoryLessons = manifest.lessons.filter((l) => l.category === category)
    const completed = categoryLessons.filter((l) =>
      progress.completedLessons.some((c) => c.id === l.id)
    ).length
    return { total: categoryLessons.length, completed }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      {/* Skip link */}
      <a href="#main-content" className="skip-link">
        Sari la conținutul principal
      </a>

      {/* Hero section */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            C++ Visual <span className="text-primary-600">Bac România</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Învață C++ vizual pentru Bacalaureat. Vizualizează pas cu pas ce se întâmplă
            în memorie și în algoritmi.
          </p>

          {/* Overall progress */}
          {totalLessons > 0 && (
            <div className="inline-flex items-center gap-4 bg-white rounded-full px-6 py-3 shadow-sm">
              <ProgressRing progress={overallProgress} size={56} />
              <div className="text-left">
                <div className="text-sm text-gray-500">Progres total</div>
                <div className="font-bold text-gray-900">
                  {completedLessons} din {totalLessons} lecții
                </div>
              </div>
            </div>
          )}

          {/* Continue learning */}
          {progress.lastVisited && (
            <div className="mt-6">
              <Link
                to={`/lectie/${progress.lastVisited.category}/${progress.lastVisited.id}`}
                className="btn btn-primary inline-flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Continuă de unde ai rămas
              </Link>
            </div>
          )}

          {/* Playground CTAs */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/playground"
              className="inline-flex items-center gap-3 bg-white border-2 border-primary-200 hover:border-primary-400 rounded-xl px-6 py-4 shadow-sm hover:shadow-md transition-all group"
            >
              <Icon name="toolbox" size={32} className="text-primary-600" />
              <div className="text-left">
                <div className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                  Playground C++
                </div>
                <div className="text-sm text-gray-500">
                  Scrie și testează cod C++ în timp real
                </div>
              </div>
              <Icon
                name="search"
                size={20}
                className="text-gray-400 group-hover:text-primary-500 group-hover:translate-x-1 transition-all"
              />
            </Link>
            <Link
              to="/playground/grafuri"
              className="inline-flex items-center gap-3 bg-white border-2 border-accent-200 hover:border-accent-400 rounded-xl px-6 py-4 shadow-sm hover:shadow-md transition-all group"
            >
              <Icon name="graph" size={32} className="text-primary-600" />
              <div className="text-left">
                <div className="font-semibold text-gray-900 group-hover:text-accent-600 transition-colors">
                  Playground Grafuri
                </div>
                <div className="text-sm text-gray-500">
                  Construiește și explorează grafuri vizual
                </div>
              </div>
              <Icon
                name="search"
                size={20}
                className="text-gray-400 group-hover:text-accent-500 group-hover:translate-x-1 transition-all"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* Categories grid */}
      <section id="main-content" className="py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            Alege o materie
          </h2>

          {isLoading ? (
            <div className="text-center text-gray-500">Se încarcă...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((category) => {
                const { total, completed } = getCategoryProgress(category)
                const categoryProgress = total > 0 ? (completed / total) * 100 : 0

                return (
                  <Link
                    key={category}
                    to={`/materie/${category}`}
                    className="card p-6 hover:shadow-lg transition-all group"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <Icon name={categoryIcons[category]} size={36} />
                      {total > 0 && (
                        <ProgressRing progress={categoryProgress} size={40} strokeWidth={3} />
                      )}
                    </div>

                    <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                      {categoryNames[category]}
                    </h3>

                    <p className="text-sm text-gray-500 mt-2">
                      {completed} din {total} lecții completate
                    </p>

                    <div className="mt-4 flex items-center text-primary-600 text-sm font-medium">
                      <span>Vezi lecțiile</span>
                      <svg
                        className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Features section */}
      <section className="py-16 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
            De ce C++ Visual?
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-4 bg-primary-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Vizualizare memorie</h3>
              <p className="text-sm text-gray-600">
                Vezi exact ce se întâmplă în memorie la fiecare pas al algoritmului.
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-4 bg-primary-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Pas cu pas</h3>
              <p className="text-sm text-gray-600">
                Controlează viteza execuției și navighează înapoi și înainte.
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-4 bg-primary-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Focus pe Bac</h3>
              <p className="text-sm text-gray-600">
                Conținut adaptat pentru examenul de Bacalaureat din România.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-gray-200">
        <div className="max-w-4xl mx-auto text-center text-sm text-gray-500">
          <p>C++ Visual Bac România © {new Date().getFullYear()}</p>
          <p className="mt-2">
            Creat pentru a ajuta elevii să înțeleagă programarea vizual.
          </p>
        </div>
      </footer>
    </main>
  )
}
