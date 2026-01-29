import { useState, useEffect, useMemo } from 'react'
import { Icon } from './Icon'

// Category display names in Romanian
const CATEGORY_NAMES: Record<string, string> = {
  'tipuri-si-operatii': 'Tipuri și Operații',
  'structuri-decizionale': 'Structuri Decizionale',
  'structuri-repetitive': 'Structuri Repetitive',
  'tablouri': 'Tablouri (Vectori)',
  'algoritmi-sortare': 'Algoritmi de Sortare',
  'subprograme': 'Subprograme (Funcții)',
  'siruri-caractere': 'Șiruri de Caractere',
  'matrice': 'Matrice (Tablouri 2D)',
  'prelucrare-numere': 'Prelucrarea Numerelor',
}

// Category order for display
const CATEGORY_ORDER = [
  'tipuri-si-operatii',
  'structuri-decizionale',
  'structuri-repetitive',
  'tablouri',
  'matrice',
  'prelucrare-numere',
  'siruri-caractere',
  'algoritmi-sortare',
  'subprograme',
]

interface ManifestEntry {
  id: string
  title: string
  category: string
  difficulty: 'incepator' | 'mediu' | 'avansat'
  estimatedMinutes: number
  latestVersion: number
  availableVersions: number[]
  tags: string[]
}

interface Manifest {
  version: string
  lastUpdated: string
  lessons: ManifestEntry[]
}

interface LessonSelectorProps {
  onSelectCode: (code: string, lessonTitle: string) => void
  className?: string
}

export function LessonSelector({ onSelectCode, className = '' }: LessonSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [manifest, setManifest] = useState<Manifest | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [loadingLesson, setLoadingLesson] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  // Fetch manifest on first open
  useEffect(() => {
    if (isOpen && !manifest && !isLoading) {
      fetchManifest()
    }
  }, [isOpen, manifest, isLoading])

  const fetchManifest = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch('/lessons/manifest.json')
      if (!response.ok) throw new Error('Nu am putut încărca lista de lecții')
      const data = await response.json()
      setManifest(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Eroare necunoscută')
    } finally {
      setIsLoading(false)
    }
  }

  // Group lessons by category
  const lessonsByCategory = useMemo(() => {
    if (!manifest) return new Map<string, ManifestEntry[]>()
    
    const grouped = new Map<string, ManifestEntry[]>()
    for (const category of CATEGORY_ORDER) {
      grouped.set(category, [])
    }
    
    for (const lesson of manifest.lessons) {
      const existing = grouped.get(lesson.category) || []
      grouped.set(lesson.category, [...existing, lesson])
    }
    
    return grouped
  }, [manifest])

  // Filter lessons based on search
  const filteredLessons = useMemo(() => {
    if (!manifest || !searchQuery.trim()) return null
    
    const query = searchQuery.toLowerCase()
    return manifest.lessons.filter(lesson => 
      lesson.title.toLowerCase().includes(query) ||
      lesson.tags.some(tag => tag.toLowerCase().includes(query)) ||
      lesson.id.toLowerCase().includes(query)
    )
  }, [manifest, searchQuery])

  const loadLessonCode = async (lesson: ManifestEntry) => {
    setLoadingLesson(lesson.id)
    try {
      const url = `/lessons/${lesson.category}/${lesson.id}-v${lesson.latestVersion}.json`
      const response = await fetch(url)
      if (!response.ok) throw new Error('Nu am putut încărca lecția')
      
      const data = await response.json()
      if (data.codeTemplate) {
        onSelectCode(data.codeTemplate, lesson.title)
        setIsOpen(false)
        setSearchQuery('')
        setSelectedCategory(null)
      } else {
        throw new Error('Lecția nu conține cod')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Eroare la încărcarea lecției')
    } finally {
      setLoadingLesson(null)
    }
  }

  const getDifficultyBadge = (difficulty: string) => {
    const styles: Record<string, string> = {
      incepator: 'bg-green-100 text-green-700 border-green-200',
      mediu: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      avansat: 'bg-red-100 text-red-700 border-red-200',
    }
    const labels: Record<string, string> = {
      incepator: 'Începător',
      mediu: 'Mediu',
      avansat: 'Avansat',
    }
    return (
      <span className={`px-2 py-0.5 text-xs rounded-full border ${styles[difficulty] || ''}`}>
        {labels[difficulty] || difficulty}
      </span>
    )
  }

  return (
    <div className={`relative ${className}`}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn btn-primary flex items-center gap-2"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
      >
        <Icon name="book" size={23} color="#FFFFFF" />
        Încarcă din lecții
      </button>

      {/* Modal Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setIsOpen(false)}
        >
          {/* Modal Content */}
          <div
            className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[80vh] flex flex-col"
            onClick={e => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Selectează o lecție"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Icon name="book" size={24} />
                Încarcă cod din lecții
              </h2>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Închide"
              >
                <span className="text-2xl leading-none">&times;</span>
              </button>
            </div>

            {/* Search */}
            <div className="p-4 border-b border-gray-200">
              <div className="relative">
                <Icon
                  name="search"
                  size={20}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Caută lecții (ex: while, vector, sortare...)"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <span className="text-lg leading-none">&times;</span>
                  </button>
                )}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden flex">
              {isLoading ? (
                <div className="flex-1 flex items-center justify-center p-8">
                  <div className="text-center">
                    <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-gray-600">Se încarcă lecțiile...</p>
                  </div>
                </div>
              ) : error ? (
                <div className="flex-1 flex items-center justify-center p-8">
                  <div className="text-center text-red-600">
                    <Icon name="triangle" size={32} color="#DC2626" className="mx-auto mb-2" />
                    <p>{error}</p>
                    <button
                      onClick={fetchManifest}
                      className="mt-3 btn btn-secondary"
                    >
                      Reîncearcă
                    </button>
                  </div>
                </div>
              ) : searchQuery && filteredLessons ? (
                // Search Results
                <div className="flex-1 overflow-y-auto p-4">
                  <h3 className="text-sm font-medium text-gray-500 mb-3">
                    {filteredLessons.length} rezultate pentru "{searchQuery}"
                  </h3>
                  {filteredLessons.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">
                      Nu am găsit lecții care să corespundă căutării.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {filteredLessons.map(lesson => (
                        <LessonItem
                          key={lesson.id}
                          lesson={lesson}
                          isLoading={loadingLesson === lesson.id}
                          onSelect={() => loadLessonCode(lesson)}
                          getDifficultyBadge={getDifficultyBadge}
                          showCategory
                        />
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                // Category Browser
                <>
                  {/* Categories Sidebar */}
                  <div className="w-64 border-r border-gray-200 overflow-y-auto bg-gray-50">
                    <nav className="p-2">
                      {CATEGORY_ORDER.map(category => {
                        const lessons = lessonsByCategory.get(category) || []
                        if (lessons.length === 0) return null
                        
                        return (
                          <button
                            key={category}
                            onClick={() => setSelectedCategory(category)}
                            className={`w-full text-left px-3 py-2 rounded-lg mb-1 transition-colors ${
                              selectedCategory === category
                                ? 'bg-primary-100 text-primary-700 font-medium'
                                : 'hover:bg-gray-100 text-gray-700'
                            }`}
                          >
                            <span className="block text-sm">
                              {CATEGORY_NAMES[category] || category}
                            </span>
                            <span className="text-xs text-gray-500">
                              {lessons.length} lecții
                            </span>
                          </button>
                        )
                      })}
                    </nav>
                  </div>

                  {/* Lessons List */}
                  <div className="flex-1 overflow-y-auto p-4">
                    {!selectedCategory ? (
                      <div className="text-center py-12 text-gray-500">
                        <Icon name="book" size={48} className="mx-auto mb-3 opacity-50" />
                        <p>Selectează o categorie din stânga</p>
                        <p className="text-sm mt-1">sau caută o lecție</p>
                      </div>
                    ) : (
                      <>
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                          <Icon name="category" size={20} />
                          {CATEGORY_NAMES[selectedCategory] || selectedCategory}
                        </h3>
                        <div className="space-y-2">
                          {(lessonsByCategory.get(selectedCategory) || []).map(lesson => (
                            <LessonItem
                              key={lesson.id}
                              lesson={lesson}
                              isLoading={loadingLesson === lesson.id}
                              onSelect={() => loadLessonCode(lesson)}
                              getDifficultyBadge={getDifficultyBadge}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200 bg-gray-50 text-sm text-gray-600">
              <p>
                💡 <strong>Sfat:</strong> După ce încarci codul, poți să îl modifici și să experimentezi în playground!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Lesson Item Component
interface LessonItemProps {
  lesson: ManifestEntry
  isLoading: boolean
  onSelect: () => void
  getDifficultyBadge: (difficulty: string) => React.ReactNode
  showCategory?: boolean
}

function LessonItem({ lesson, isLoading, onSelect, getDifficultyBadge, showCategory }: LessonItemProps) {
  return (
    <button
      onClick={onSelect}
      disabled={isLoading}
      className="w-full text-left p-3 bg-white border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors disabled:opacity-50 disabled:cursor-wait"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-gray-800 truncate">{lesson.title}</h4>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            {getDifficultyBadge(lesson.difficulty)}
            <span className="text-xs text-gray-500">
              ~{lesson.estimatedMinutes} min
            </span>
            {showCategory && (
              <span className="text-xs text-gray-400">
                în {CATEGORY_NAMES[lesson.category] || lesson.category}
              </span>
            )}
          </div>
          {lesson.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {lesson.tags.slice(0, 5).map(tag => (
                <span
                  key={tag}
                  className="px-1.5 py-0.5 text-xs bg-gray-100 text-gray-600 rounded"
                >
                  {tag}
                </span>
              ))}
              {lesson.tags.length > 5 && (
                <span className="text-xs text-gray-400">+{lesson.tags.length - 5}</span>
              )}
            </div>
          )}
        </div>
        <div className="flex-shrink-0">
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
          ) : (
            <Icon name="pencil" size={20} color="#9CA3AF" />
          )}
        </div>
      </div>
    </button>
  )
}
