// CSV export utility for analytics data

export interface LessonAnalytics {
  id: string
  version: number
  title: string
  starts: number
  completions: number
  completionRate: number
  avgCompletionTime: number
  feedbackCount: number
}

export interface StepAnalytics {
  step: number
  views: number
  avgDwell: number
  dropoffs: number
  dropoffRate: number
}

// Generate CSV content from lesson analytics
export function generateLessonsCsv(lessons: LessonAnalytics[]): string {
  const headers = [
    'ID Lecție',
    'Versiune',
    'Titlu',
    'Începute',
    'Completate',
    'Rată completare (%)',
    'Timp mediu (s)',
    'Nr. feedback',
  ]

  const rows = lessons.map(lesson => [
    lesson.id,
    lesson.version.toString(),
    `"${lesson.title.replace(/"/g, '""')}"`, // Escape quotes
    lesson.starts.toString(),
    lesson.completions.toString(),
    (lesson.completionRate * 100).toFixed(1),
    (lesson.avgCompletionTime / 1000).toFixed(0),
    lesson.feedbackCount.toString(),
  ])

  return [headers.join(','), ...rows.map(row => row.join(','))].join('\n')
}

// Generate CSV content from step analytics
export function generateStepsCsv(lessonId: string, steps: StepAnalytics[]): string {
  const headers = [
    'Pas',
    'Vizualizări',
    'Timp mediu (ms)',
    'Abandonări',
    'Rată abandon (%)',
  ]

  const rows = steps.map(step => [
    (step.step + 1).toString(), // 1-indexed for display
    step.views.toString(),
    step.avgDwell.toFixed(0),
    step.dropoffs.toString(),
    (step.dropoffRate * 100).toFixed(1),
  ])

  const content = [
    `Lecție: ${lessonId}`,
    '',
    headers.join(','),
    ...rows.map(row => row.join(',')),
  ]

  return content.join('\n')
}

// Trigger download of CSV file
export function downloadCsv(content: string, filename: string): void {
  const blob = new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8;' }) // BOM for Excel
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)

  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'

  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  URL.revokeObjectURL(url)
}

// Format date for filename
export function formatDateForFilename(): string {
  return new Date().toISOString().split('T')[0]
}
