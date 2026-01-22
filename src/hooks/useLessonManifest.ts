import { useState, useEffect, useCallback } from 'react'
import { type Manifest, ManifestSchema, type ManifestEntry, getLessonsByCategory } from '../schemas'

interface ManifestState {
  manifest: Manifest | null
  isLoading: boolean
  error: string | null
}

// Global cache for the manifest
let manifestCache: Manifest | null = null

export function useLessonManifest() {
  const [state, setState] = useState<ManifestState>({
    manifest: manifestCache,
    isLoading: !manifestCache,
    error: null,
  })

  const fetchManifest = useCallback(async () => {
    if (manifestCache) {
      setState({ manifest: manifestCache, isLoading: false, error: null })
      return
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }))

    try {
      const response = await fetch('/lessons/manifest.json')

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      const result = ManifestSchema.safeParse(data)

      if (!result.success) {
        throw new Error('Manifestul lecțiilor conține date invalide')
      }

      manifestCache = result.data
      setState({ manifest: result.data, isLoading: false, error: null })
    } catch (err) {
      setState({
        manifest: null,
        isLoading: false,
        error: err instanceof Error ? err.message : 'Eroare la încărcarea lecțiilor',
      })
    }
  }, [])

  useEffect(() => {
    fetchManifest()
  }, [fetchManifest])

  const getLessonsForCategory = useCallback(
    (category: string): ManifestEntry[] => {
      if (!state.manifest) return []
      return getLessonsByCategory(state.manifest, category)
    },
    [state.manifest]
  )

  const getLessonById = useCallback(
    (id: string): ManifestEntry | undefined => {
      return state.manifest?.lessons.find(l => l.id === id)
    },
    [state.manifest]
  )

  const getCategories = useCallback((): string[] => {
    if (!state.manifest) return []
    const categories = new Set(state.manifest.lessons.map(l => l.category))
    return Array.from(categories)
  }, [state.manifest])

  const refetch = useCallback(() => {
    manifestCache = null
    fetchManifest()
  }, [fetchManifest])

  return {
    manifest: state.manifest,
    isLoading: state.isLoading,
    error: state.error,
    getLessonsForCategory,
    getLessonById,
    getCategories,
    refetch,
  }
}

// Clear manifest cache (useful for testing)
export function clearManifestCache(): void {
  manifestCache = null
}
