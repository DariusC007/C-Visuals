// Analytics utility for anonymous learning data

interface BaseAnalyticsEvent {
  type: 'lesson_start' | 'step_view' | 'lesson_complete' | 'lesson_exit' | 'feedback_submitted'
  lessonId: string
  version: number
}

interface AnalyticsEvent extends BaseAnalyticsEvent {
  timestamp: number
  [key: string]: unknown
}

// Event queue for batching
let eventQueue: AnalyticsEvent[] = []
const BATCH_SIZE = 5
const FLUSH_INTERVAL = 30000 // 30 seconds

// Check if analytics should be enabled
function isAnalyticsEnabled(): boolean {
  // Disable in development (no backend)
  if (import.meta.env.DEV) return false

  // Check Do Not Track
  if (navigator.doNotTrack === '1') return false

  // Check localStorage opt-out
  try {
    const progress = localStorage.getItem('bacVisual_progress')
    if (progress) {
      const parsed = JSON.parse(progress)
      if (parsed.analyticsOptOut) return false
    }
  } catch {
    // Ignore errors
  }

  return true
}

// Queue an event
export function trackEvent(event: BaseAnalyticsEvent & Record<string, unknown>): void {
  if (!isAnalyticsEnabled()) return

  const fullEvent: AnalyticsEvent = {
    ...event,
    timestamp: Date.now(),
  }
  eventQueue.push(fullEvent)

  if (eventQueue.length >= BATCH_SIZE) {
    flushEvents()
  }
}

// Send events to the server
async function flushEvents(): Promise<void> {
  if (eventQueue.length === 0) return

  const events = [...eventQueue]
  eventQueue = []

  try {
    await fetch('/api/analytics', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ events }),
    })
  } catch {
    // Re-queue events on failure (with limit to prevent memory issues)
    if (eventQueue.length < 50) {
      eventQueue = [...events, ...eventQueue]
    }
  }
}

// Specific event trackers
export function trackLessonStart(lessonId: string, version: number, category: string): void {
  trackEvent({
    type: 'lesson_start',
    lessonId,
    version,
    category,
  })
}

export function trackStepView(
  lessonId: string,
  version: number,
  stepIndex: number,
  dwellTimeMs: number
): void {
  trackEvent({
    type: 'step_view',
    lessonId,
    version,
    stepIndex,
    dwellTimeMs,
  })
}

export function trackLessonComplete(
  lessonId: string,
  version: number,
  totalTimeMs: number,
  stepsRevisited: number
): void {
  trackEvent({
    type: 'lesson_complete',
    lessonId,
    version,
    totalTimeMs,
    stepsRevisited,
  })
}

export function trackLessonExit(
  lessonId: string,
  version: number,
  exitStep: number,
  totalSteps: number,
  timeSpentMs: number
): void {
  trackEvent({
    type: 'lesson_exit',
    lessonId,
    version,
    exitStep,
    totalSteps,
    timeSpentMs,
  })
}

export function trackFeedbackSubmitted(
  lessonId: string,
  version: number,
  stepIndex: number,
  feedbackType: string
): void {
  trackEvent({
    type: 'feedback_submitted',
    lessonId,
    version,
    stepIndex,
    feedbackType,
  })
}

// Flush on page visibility change
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushEvents()
    }
  })

  // Flush on beforeunload
  window.addEventListener('beforeunload', () => {
    flushEvents()
  })

  // Periodic flush
  setInterval(flushEvents, FLUSH_INTERVAL)
}
