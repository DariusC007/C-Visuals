import { z } from 'zod'

// Feedback type enum
export const FeedbackTypeEnum = z.enum(['confusing', 'error', 'suggestion'])

export type FeedbackType = z.infer<typeof FeedbackTypeEnum>

// Feedback submission schema
export const FeedbackSchema = z.object({
  lessonId: z.string(),
  version: z.number().int().min(1),
  stepIndex: z.number().int().min(0),
  feedbackType: FeedbackTypeEnum,
  message: z.string().max(500).optional(),
  timestamp: z.number(),
})

export type Feedback = z.infer<typeof FeedbackSchema>

// Feedback type labels in Romanian
export const feedbackTypeLabels: Record<FeedbackType, string> = {
  confusing: 'Confuz',
  error: 'Eroare',
  suggestion: 'Sugestie',
}
