import { useState, useEffect, useCallback, useRef } from 'react'

const STORAGE_KEY = 'bacVisual_progress'

// Progress data structure
export interface LessonState {
  version: number
  lastStep: number
  completedAt?: number
}

export interface LastVisited {
  category: string
  id: string
  version: number
  timestamp: number
}

export interface CompletedLesson {
  id: string
  version: number
  completedAt: number
}

export interface Progress {
  completedLessons: CompletedLesson[]
  lastVisited: LastVisited | null
  lessonStates: Record<string, LessonState>
  preferredSpeed: number
  analyticsOptOut: boolean
  reducedMotion: boolean
}

const defaultProgress: Progress = {
  completedLessons: [],
  lastVisited: null,
  lessonStates: {},
  preferredSpeed: 1,
  analyticsOptOut: false,
  reducedMotion: false,
}

function loadProgress(): Progress {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      return { ...defaultProgress, ...parsed }
    }
  } catch (err) {
    console.error('Error loading progress from localStorage:', err)
  }
  return defaultProgress
}

function saveProgress(progress: Progress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch (err) {
    console.error('Error saving progress to localStorage:', err)
  }
}

export function useLocalProgress() {
  const [progress, setProgress] = useState<Progress>(loadProgress)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Save progress with debouncing
  const debouncedSave = useCallback((newProgress: Progress) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }
    debounceRef.current = setTimeout(() => {
      saveProgress(newProgress)
    }, 500)
  }, [])

  // Save immediately (for important updates)
  const saveImmediately = useCallback((newProgress: Progress) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }
    saveProgress(newProgress)
  }, [])

  // Mark a lesson as completed
  const markComplete = useCallback(
    (lessonId: string, version: number) => {
      setProgress(prev => {
        const now = Date.now()
        const existingIndex = prev.completedLessons.findIndex(l => l.id === lessonId)

        let completedLessons: CompletedLesson[]
        if (existingIndex >= 0) {
          completedLessons = [...prev.completedLessons]
          completedLessons[existingIndex] = { id: lessonId, version, completedAt: now }
        } else {
          completedLessons = [...prev.completedLessons, { id: lessonId, version, completedAt: now }]
        }

        const lessonStates = {
          ...prev.lessonStates,
          [lessonId]: {
            ...prev.lessonStates[lessonId],
            version,
            completedAt: now,
          },
        }

        const newProgress = { ...prev, completedLessons, lessonStates }
        saveImmediately(newProgress)
        return newProgress
      })
    },
    [saveImmediately]
  )

  // Update last step for a lesson
  const updateLastStep = useCallback(
    (lessonId: string, version: number, step: number) => {
      setProgress(prev => {
        // Skip update if step hasn't changed
        const existing = prev.lessonStates[lessonId]
        if (existing && existing.version === version && existing.lastStep === step) {
          return prev
        }
        const lessonStates = {
          ...prev.lessonStates,
          [lessonId]: {
            ...prev.lessonStates[lessonId],
            version,
            lastStep: step,
          },
        }
        const newProgress = { ...prev, lessonStates }
        debouncedSave(newProgress)
        return newProgress
      })
    },
    [debouncedSave]
  )

  // Update last visited lesson
  const setLastVisited = useCallback(
    (category: string, id: string, version: number) => {
      setProgress(prev => {
        // Skip update if same lesson is already the last visited
        if (
          prev.lastVisited &&
          prev.lastVisited.category === category &&
          prev.lastVisited.id === id &&
          prev.lastVisited.version === version
        ) {
          return prev
        }
        const newProgress = {
          ...prev,
          lastVisited: { category, id, version, timestamp: Date.now() },
        }
        debouncedSave(newProgress)
        return newProgress
      })
    },
    [debouncedSave]
  )

  // Set preferred speed
  const setSpeed = useCallback(
    (speed: number) => {
      setProgress(prev => {
        const newProgress = { ...prev, preferredSpeed: speed }
        saveImmediately(newProgress)
        return newProgress
      })
    },
    [saveImmediately]
  )

  // Set analytics opt-out
  const setAnalyticsOptOut = useCallback(
    (optOut: boolean) => {
      setProgress(prev => {
        const newProgress = { ...prev, analyticsOptOut: optOut }
        saveImmediately(newProgress)
        return newProgress
      })
    },
    [saveImmediately]
  )

  // Set reduced motion preference
  const setReducedMotion = useCallback(
    (reduced: boolean) => {
      setProgress(prev => {
        const newProgress = { ...prev, reducedMotion: reduced }
        saveImmediately(newProgress)
        return newProgress
      })
    },
    [saveImmediately]
  )

  // Check if a lesson is completed
  const isCompleted = useCallback(
    (lessonId: string): boolean => {
      return progress.completedLessons.some(l => l.id === lessonId)
    },
    [progress.completedLessons]
  )

  // Get progress for a specific lesson
  const getProgress = useCallback(
    (lessonId: string): LessonState | undefined => {
      return progress.lessonStates[lessonId]
    },
    [progress.lessonStates]
  )

  // Get completion count
  const getCompletionCount = useCallback((): number => {
    return progress.completedLessons.length
  }, [progress.completedLessons])

  // Save on beforeunload
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
      saveProgress(progress)
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [progress])

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [])

  return {
    progress,
    markComplete,
    updateLastStep,
    setLastVisited,
    setSpeed,
    setAnalyticsOptOut,
    setReducedMotion,
    isCompleted,
    getProgress,
    getCompletionCount,
  }
}
