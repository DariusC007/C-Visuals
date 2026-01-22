import { useState, useEffect, useCallback } from 'react'
import { type Lesson, LessonSchema, formatLessonErrors } from '../schemas'
import type { ZodError } from 'zod'

// Error types for lesson loading
export type LessonErrorType = 'network' | 'notFound' | 'validation'

export interface LessonError {
  type: LessonErrorType
  message: string
  details?: string[]
}

// Cache for validated lessons
const lessonCache = new Map<string, Lesson>()

function getCacheKey(category: string, id: string, version?: number): string {
  return version ? `${category}/${id}-v${version}` : `${category}/${id}`
}

export function useLessonLoader(
  category: string | undefined,
  id: string | undefined,
  version?: number
) {
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<LessonError | null>(null)
  const [availableVersions, setAvailableVersions] = useState<number[]>([])

  const fetchLesson = useCallback(async () => {
    if (!category || !id) {
      setError({
        type: 'notFound',
        message: 'Categoria sau ID-ul lecției lipsește',
      })
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    // Check cache first
    const cacheKey = getCacheKey(category, id, version)
    const cached = lessonCache.get(cacheKey)
    if (cached) {
      setLesson(cached)
      setIsLoading(false)
      return
    }

    try {
      // First, try to fetch the manifest to get available versions
      const manifestResponse = await fetch('/lessons/manifest.json')
      if (manifestResponse.ok) {
        const manifest = await manifestResponse.json()
        const lessonEntry = manifest.lessons?.find(
          (l: { id: string; category: string }) => l.id === id && l.category === category
        )
        if (lessonEntry) {
          setAvailableVersions(lessonEntry.availableVersions || [lessonEntry.latestVersion])
        }
      }

      // Determine which version to fetch
      const versionToFetch = version || 1 // Default to v1 if no version specified
      const url = `/lessons/${category}/${id}-v${versionToFetch}.json`

      const response = await fetch(url)

      if (!response.ok) {
        if (response.status === 404) {
          setError({
            type: 'notFound',
            message: 'Lecția nu a fost găsită',
            details: [`Nu am putut găsi lecția: ${category}/${id}`],
          })
        } else {
          setError({
            type: 'network',
            message: 'Eroare de conexiune',
            details: [`Status: ${response.status}`],
          })
        }
        setIsLoading(false)
        return
      }

      const data = await response.json()

      // Validate with Zod
      const result = LessonSchema.safeParse(data)

      if (!result.success) {
        setError({
          type: 'validation',
          message: 'Lecția conține date invalide',
          details: formatLessonErrors(result.error as ZodError),
        })
        setIsLoading(false)
        return
      }

      // Cache the validated lesson
      lessonCache.set(cacheKey, result.data)
      setLesson(result.data)
    } catch (err) {
      setError({
        type: 'network',
        message: 'Nu s-a putut încărca lecția. Verifică conexiunea la internet.',
        details: [err instanceof Error ? err.message : 'Eroare necunoscută'],
      })
    } finally {
      setIsLoading(false)
    }
  }, [category, id, version])

  useEffect(() => {
    fetchLesson()
  }, [fetchLesson])

  const refetch = useCallback(() => {
    // Clear cache for this lesson
    if (category && id) {
      const cacheKey = getCacheKey(category, id, version)
      lessonCache.delete(cacheKey)
    }
    fetchLesson()
  }, [category, id, version, fetchLesson])

  return {
    lesson,
    isLoading,
    error,
    availableVersions,
    refetch,
  }
}

// Clear all cached lessons
export function clearLessonCache(): void {
  lessonCache.clear()
}
