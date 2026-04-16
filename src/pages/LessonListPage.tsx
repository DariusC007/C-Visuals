import { useParams, Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { useLessonManifest, useLocalProgress } from '../hooks'
import { categoryNames, categoryIcons } from '../schemas'
import { LessonCard, Breadcrumb, LoadingSpinner } from '../components'
import { Icon } from '../components/Icon'

export function LessonListPage() {
  const { category } = useParams<{ category: string }>()
  const { getLessonsForCategory, isLoading, error } = useLessonManifest()
  const { isCompleted } = useLocalProgress()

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
        <div className="text-center">
          <p className="text-error-600 mb-4">{error}</p>
          <Link to="/" className="btn btn-primary">
            Înapoi acasă
          </Link>
        </div>
      </main>
    )
  }

  const lessons = category ? getLessonsForCategory(category) : []
  const categoryName = category ? categoryNames[category] : 'Lecții'
  const categoryIcon = category ? categoryIcons[category] : 'category'

  // Find first uncompleted lesson for recommendation
  const nextLessonIndex = lessons.findIndex(l => !isCompleted(l.id))

  return (
    <main className="min-h-screen bg-slate-50">
      <Helmet>
        <title>{`${categoryName} în C++ — Lecții Bacalaureat | C++ Visual`}</title>
        <meta
          name="description"
          content={`Lecții interactive despre ${categoryName} în C++. Vizualizare pas cu pas, cu memorie animată. ${lessons.length} lecții gratuite pentru Bacalaureat informatică.`}
        />
        <link rel="canonical" href={`/materie/${category}`} />
      </Helmet>
      {/* Header */}
      <header className="bg-white/90 border-b border-slate-200/70 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Breadcrumb
            items={[
              { label: 'Acasă', href: '/' },
              { label: categoryName },
            ]}
          />
        </div>
      </header>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Category header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-50 to-blue-100/60 shadow-sm">
            <Icon name={categoryIcon} size={28} className="text-primary-600" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">{categoryName}</h1>
            <p className="text-slate-500 text-sm">
              {lessons.length} {lessons.length === 1 ? 'lecție' : 'lecții'}
            </p>
          </div>
        </div>

        {/* Lessons list */}
        {lessons.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-500">Nu există lecții pentru această categorie încă.</p>
            <Link to="/" className="btn btn-primary mt-4 inline-block">
              Înapoi acasă
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {lessons.map((lesson, index) => (
              <LessonCard
                key={lesson.id}
                lesson={lesson}
                isCompleted={isCompleted(lesson.id)}
                isLast={index === nextLessonIndex}
              />
            ))}
          </div>
        )}

        {/* Back link */}
        <div className="mt-8 text-center">
          <Link
            to="/"
            className="text-gray-500 hover:text-gray-700 inline-flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Înapoi la toate materiile
          </Link>
        </div>
      </div>
    </main>
  )
}
