import { useState, useCallback } from 'react'

const RATE_LIMIT = 5
const WINDOW_MS = 60000 // 1 minute

export function useFeedbackRateLimit() {
  const [submissions, setSubmissions] = useState<number[]>([])

  const canSubmit = useCallback((): boolean => {
    const now = Date.now()
    const recentSubmissions = submissions.filter(t => now - t < WINDOW_MS)
    return recentSubmissions.length < RATE_LIMIT
  }, [submissions])

  const recordSubmission = useCallback(() => {
    const now = Date.now()
    setSubmissions(prev => [...prev.filter(t => now - t < WINDOW_MS), now])
  }, [])

  const remainingSubmissions = useCallback((): number => {
    const now = Date.now()
    const recent = submissions.filter(t => now - t < WINDOW_MS)
    return Math.max(0, RATE_LIMIT - recent.length)
  }, [submissions])

  const timeUntilReset = useCallback((): number => {
    if (submissions.length === 0) return 0
    const oldest = Math.min(...submissions.filter(t => Date.now() - t < WINDOW_MS))
    return Math.max(0, oldest + WINDOW_MS - Date.now())
  }, [submissions])

  return {
    canSubmit,
    recordSubmission,
    remainingSubmissions,
    timeUntilReset,
  }
}
