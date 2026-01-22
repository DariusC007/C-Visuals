import { Link } from 'react-router-dom'
import type { ManifestEntry } from '../schemas'
import { categoryNames } from '../schemas'

interface LessonCardProps {
  lesson: ManifestEntry
  isCompleted?: boolean
  isLast?: boolean
}

const difficultyLabels: Record<string, string> = {
  incepator: 'Ușor',
  mediu: 'Mediu',
  avansat: 'Dificil',
}
const difficultyColors: Record<string, string> = {
  incepator: 'bg-green-100 text-green-700',
  mediu: 'bg-yellow-100 text-yellow-700',
  avansat: 'bg-red-100 text-red-700',
}

export function LessonCard({ lesson, isCompleted = false, isLast = false }: LessonCardProps) {
  return (
    <Link
      to={`/lectie/${lesson.category}/${lesson.id}`}
      className={`
        card block p-4 transition-all hover:shadow-md hover:border-primary-300
        ${isCompleted ? 'border-l-4 border-l-success-500' : ''}
      `}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{lesson.title}</h3>
          <p className="text-sm text-gray-500 mt-1">
            {categoryNames[lesson.category] || lesson.category}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Difficulty badge */}
          <span
            className={`text-xs px-2 py-0.5 rounded-full ${difficultyColors[lesson.difficulty]}`}
          >
            {difficultyLabels[lesson.difficulty]}
          </span>

          {/* Completion indicator */}
          {isCompleted && (
            <span
              className="w-6 h-6 bg-success-100 rounded-full flex items-center justify-center"
              aria-label="Lecție completată"
            >
              <svg
                className="w-4 h-4 text-success-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </span>
          )}
        </div>
      </div>

      {/* Next lesson indicator */}
      {isLast && !isCompleted && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <span className="text-xs text-primary-600 font-medium flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
            Lecția recomandată
          </span>
        </div>
      )}
    </Link>
  )
}
