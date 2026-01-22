import { useState } from 'react'
import { useFeedbackRateLimit } from '../hooks'
import { feedbackTypeLabels, type FeedbackType } from '../schemas'
import { trackFeedbackSubmitted } from '../utils'

interface StepFeedbackProps {
  lessonId: string
  version: number
  stepIndex: number
}

export function StepFeedback({ lessonId, version, stepIndex }: StepFeedbackProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { canSubmit, recordSubmission, remainingSubmissions } = useFeedbackRateLimit()

  const handleSubmit = async (type: FeedbackType) => {
    if (!canSubmit()) {
      setError('Ai trimis prea multe rapoarte. Așteaptă un minut și încearcă din nou.')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          lessonId,
          version,
          stepIndex,
          feedbackType: type,
          message: message.trim() || undefined,
          timestamp: Date.now(),
        }),
      })

      if (response.status === 429) {
        setError('Prea multe cereri. Așteaptă un minut.')
        return
      }

      if (!response.ok) {
        throw new Error('Eroare la trimitere')
      }

      recordSubmission()
      trackFeedbackSubmitted(lessonId, version, stepIndex, type)
      setSubmitted(true)
      setMessage('')

      // Reset after 2 seconds
      setTimeout(() => {
        setSubmitted(false)
        setIsExpanded(false)
      }, 2000)
    } catch {
      setError('Nu am putut trimite feedback-ul. Încearcă din nou.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div
        role="status"
        className="flex items-center gap-2 p-3 bg-success-50 text-success-700 rounded-lg"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 13l4 4L19 7"
          />
        </svg>
        <span className="font-medium">Mulțumim pentru feedback!</span>
      </div>
    )
  }

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      {!isExpanded ? (
        <button
          onClick={() => setIsExpanded(true)}
          aria-expanded="false"
          className="w-full px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-2 justify-center"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          Ai o problemă cu acest pas?
        </button>
      ) : (
        <div
          role="group"
          aria-label="Trimite feedback pentru acest pas"
          className="p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">
              Ce problemă ai întâmpinat?
            </span>
            <button
              onClick={() => setIsExpanded(false)}
              aria-label="Închide"
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Feedback type buttons */}
          <div className="flex flex-wrap gap-2">
            {(Object.entries(feedbackTypeLabels) as [FeedbackType, string][]).map(
              ([type, label]) => (
                <button
                  key={type}
                  onClick={() => handleSubmit(type)}
                  disabled={isSubmitting}
                  className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
                >
                  {label}
                </button>
              )
            )}
          </div>

          {/* Optional message */}
          <div>
            <label htmlFor="feedback-message" className="sr-only">
              Mesaj opțional
            </label>
            <textarea
              id="feedback-message"
              value={message}
              onChange={e => setMessage(e.target.value)}
              maxLength={500}
              placeholder="Detalii opționale (maxim 500 caractere)..."
              aria-label="Mesaj opțional"
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              rows={2}
            />
            <div className="flex justify-between mt-1">
              <span className="text-xs text-gray-500">
                {message.length}/500 caractere
              </span>
              <span className="text-xs text-gray-500">
                Rapoarte rămase: {remainingSubmissions()}/5 pe minut
              </span>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <p role="alert" className="text-sm text-error-600">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
