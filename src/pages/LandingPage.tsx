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
    <main className="min-h-screen">
      <a href="#main-content" className="skip-link">
        Sari la conținutul principal
      </a>

      <header className="px-4 pt-6 pb-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 shadow-sm backdrop-blur">
          <Link to="/" className="flex items-center gap-3">
            <img src="/images/logo.png" alt="C++ Visual Bacalaureat" className="h-12 w-12 object-contain" />
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">C++ Visual</p>
              <p className="text-base font-semibold text-slate-900">Bacalaureat</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a href="#main-content" className="hover:text-slate-900">Lecții</a>
            <a href="#caracteristici" className="hover:text-slate-900">Caracteristici</a>
            <a href="#progres" className="hover:text-slate-900">Progres</a>
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 md:flex">
              <Link
                to="/playground"
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:text-slate-900"
              >
                Playground C++
              </Link>
              <Link
                to="/playground/grafuri"
                className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800 transition hover:border-amber-300 hover:text-amber-900"
              >
                Playground Grafuri
              </Link>
            </div>
            <Link
              to="/materie/tipuri-si-operatii"
              className="rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-primary-200 transition hover:bg-primary-700"
            >
              Vezi lecțiile
            </Link>
          </div>
        </div>
      </header>

      <section className="px-4 pb-14">
        <div className="hero-shell relative mx-auto max-w-6xl rounded-[32px] border border-slate-200/80 px-6 py-12 md:px-14 md:py-16">
          <div className="hero-dots" aria-hidden />
          <div className="hero-spotlight -left-10 top-6 bg-primary-200/40" aria-hidden />
          <div className="hero-spotlight right-6 bottom-0 bg-amber-200/40" aria-hidden />

          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-3 rounded-full border border-slate-200 bg-white/90 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
              <span className="h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse" />
              Învățare vizuală pentru Bac
            </div>

            <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight text-slate-900 md:text-5xl">
              Gândește, planifică și urmărește
              <span className="block text-slate-600">algoritmii într-un singur loc</span>
            </h1>

            <p className="mt-4 max-w-3xl text-lg text-slate-600">
              Gestionează-ți lecțiile, vizualizează execuția codului și monitorizează progresul. Un hub unic pentru pregătirea la Bacalaureat cu C++.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
              <div className="flex flex-col gap-2 sm:flex-row">
                <Link
                  to="/playground"
                  className="inline-flex items-center justify-center rounded-xl bg-primary-600 px-6 py-3 text-base font-semibold text-white shadow-lg shadow-primary-200 transition hover:bg-primary-700"
                >
                  Playground C++
                </Link>
                <Link
                  to="/playground/grafuri"
                  className="inline-flex items-center justify-center rounded-xl border border-amber-200 bg-amber-50 px-6 py-3 text-base font-semibold text-amber-800 shadow-sm transition hover:border-amber-300 hover:text-amber-900"
                >
                  Playground Grafuri
                </Link>
              </div>
              <Link
                to="/materie/tipuri-si-operatii"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-base font-semibold text-slate-800 shadow-sm transition hover:border-slate-300 hover:text-slate-900"
              >
                Explorează lecțiile
              </Link>
            </div>

            {progress.lastVisited && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-slate-900/80 px-4 py-2 text-sm font-medium text-white shadow-md">
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs uppercase tracking-wide">Continuă</span>
                <Link
                  to={`/lectie/${progress.lastVisited.category}/${progress.lastVisited.id}`}
                  className="underline-offset-4 transition hover:underline"
                >
                  {progress.lastVisited.id.replace(/-/g, ' ')}
                </Link>
              </div>
            )}

            {totalLessons > 0 && (
              <div id="progres" className="mt-10 grid w-full grid-cols-1 gap-4 md:grid-cols-3">
                <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white/90 px-5 py-4 card-glow">
                  <ProgressRing progress={overallProgress} size={56} />
                  <div className="text-left">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Progres total</p>
                    <p className="text-lg font-semibold text-slate-900">
                      {completedLessons} din {totalLessons} lecții
                    </p>
                    <p className="text-sm text-slate-500">Actualizat automat pe măsură ce parcurgi lecțiile.</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white/90 px-5 py-4 card-glow">
                  <Icon name="toolbox" size={96} className="text-primary-600" />
                  <div className="text-left">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Playground</p>
                    <p className="text-lg font-semibold text-slate-900">Execuție în timp real</p>
                    <p className="text-sm text-slate-500">Testează codul și vezi ce se întâmplă în memorie, pas cu pas.</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white/90 px-5 py-4 card-glow">
                  <Icon name="graph" size={96} className="text-primary-600" />
                  <div className="text-left">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Grafuri</p>
                    <p className="text-lg font-semibold text-slate-900">Vizualizare interactivă</p>
                    <p className="text-sm text-slate-500">Construiește grafuri și urmărește BFS/DFS cu animații clare.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="main-content" className="px-4 pb-14">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Curriculum Bac</p>
              <h2 className="text-3xl font-semibold text-slate-900">Alege materia</h2>
              <p className="text-slate-600">Totul organizat pe capitole, cu progres vizibil și exemple vizuale.</p>
            </div>
            <div className="flex items-center gap-3 text-sm font-semibold text-primary-700">
              <Link to="/playground" className="hover:text-primary-800">
                Playground C++
              </Link>
              <span className="text-slate-400">/</span>
              <Link to="/playground/grafuri" className="text-amber-700 hover:text-amber-800">
                Playground Grafuri
              </Link>
            </div>
          </div>

          <div className="mt-8">
            {isLoading ? (
              <div className="text-center text-slate-500">Se încarcă...</div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {categories.map((category) => {
                  const { total, completed } = getCategoryProgress(category)
                  const categoryProgress = total > 0 ? (completed / total) * 100 : 0

                  return (
                    <Link
                      key={category}
                      to={`/materie/${category}`}
                      className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white/90 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                    >
                      <div className="absolute right-4 top-4 h-14 w-14 rounded-full bg-gradient-to-br from-primary-50 to-white" />
                      <div className="relative flex items-start justify-between">
                        <Icon name={categoryIcons[category]} size={40} className="text-primary-600" />
                        {total > 0 && (
                          <ProgressRing progress={categoryProgress} size={42} strokeWidth={3} />
                        )}
                      </div>

                      <h3 className="mt-4 text-lg font-semibold text-slate-900">
                        {categoryNames[category]}
                      </h3>

                      <p className="mt-2 text-sm text-slate-600">
                        {completed} din {total} lecții completate
                      </p>

                      <div className="mt-4 h-1.5 rounded-full bg-slate-100">
                        <div
                          className="h-1.5 rounded-full bg-primary-500 transition-all"
                          style={{ width: `${categoryProgress}%` }}
                        />
                      </div>

                      <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary-700">
                        Vezi lecțiile <span aria-hidden>→</span>
                      </div>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="caracteristici" className="px-4 pb-16">
        <div className="mx-auto max-w-6xl rounded-3xl border border-slate-200 bg-white/85 p-10 shadow-xl card-glow">
          <div className="flex flex-col gap-3 text-center">
            <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Instrumente vizuale</p>
            <h2 className="text-3xl font-semibold text-slate-900">De ce C++ Visual?</h2>
            <p className="text-slate-600">Tot ce ai nevoie pentru a înțelege rapid conceptele, fără a pierde detalii.</p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-6 text-left shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                <Icon name="screen" size={28} className="text-primary-700" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">Vizualizare memorie</h3>
              <p className="mt-2 text-sm text-slate-600">Vezi exact cum se modifică variabilele, vectorii și matricile în timp real.</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-6 text-left shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                <Icon name="loop" size={28} className="text-primary-700" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">Execuție pas cu pas</h3>
              <p className="mt-2 text-sm text-slate-600">Controlează viteza, sari la pași critici și urmărește logica fără să te pierzi.</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-6 text-left shadow-sm">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-700">
                <Icon name="book" size={28} className="text-primary-700" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">Focus pe Bac</h3>
              <p className="mt-2 text-sm text-slate-600">Conținut structurat pe cerințele examenului, cu exemple clare și printabile.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="px-4 pb-10">
        <div className="mx-auto max-w-6xl rounded-2xl border border-slate-200 bg-white/80 px-6 py-6 text-center text-sm text-slate-600 shadow-sm">
          <p>C++ Visual Bacalaureat © {new Date().getFullYear()}</p>
          <p className="mt-3 text-base font-semibold text-slate-700">
            Make with <span className="text-rose-500">❤</span> by Darius Cosoreci!
          </p>
          <div className="mt-3 flex items-center justify-center gap-4">
            <a
              href="https://github.com/DariusC007"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-semibold text-primary-600 hover:text-primary-700 transition"
            >
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v 3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
            </a>
            <a
              href="https://instagram.com/darius_cosoreci"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-primary-600 hover:text-primary-700 transition"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <rect x="4" y="4" width="16" height="16" rx="5" />
                <circle cx="12" cy="12" r="4.25" />
                <circle cx="17" cy="7" r="1.3" fill="currentColor" stroke="none" />
              </svg>
            </a>
          </div>
        </div>
      </footer>
    </main>
  )
}
