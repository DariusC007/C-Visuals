import { z } from 'zod'
import { CategoryEnum, DifficultyEnum } from './lessonSchema'
import type { IconName } from '../icons/types'

// Single lesson entry in the manifest
export const ManifestEntrySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  latestVersion: z.number().int().min(1),
  availableVersions: z.array(z.number().int().min(1)).min(1),
  title: z.string().min(5),
  category: CategoryEnum,
  difficulty: DifficultyEnum,
  estimatedMinutes: z.number().int().min(1).max(120),
  tags: z.array(z.string()).optional(),
})

export type ManifestEntry = z.infer<typeof ManifestEntrySchema>

// Complete manifest schema
export const ManifestSchema = z.object({
  version: z.string(),
  lastUpdated: z.string(),
  lessons: z.array(ManifestEntrySchema),
})

export type Manifest = z.infer<typeof ManifestSchema>

// Validation helper
export function validateManifest(data: unknown): {
  success: boolean
  data?: Manifest
  errors?: z.ZodError
} {
  const result = ManifestSchema.safeParse(data)
  if (result.success) {
    return { success: true, data: result.data }
  }
  return { success: false, errors: result.error }
}

// Get lessons by category
export function getLessonsByCategory(manifest: Manifest, category: string): ManifestEntry[] {
  return manifest.lessons
    .filter(lesson => lesson.category === category)
}

// Get category display names in Romanian
export const categoryNames: Record<string, string> = {
  'tipuri-si-operatii': 'Tipuri de Date și Operații',
  'structuri-decizionale': 'Structuri Decisive',
  'structuri-repetitive': 'Structuri Repetitive',
  'tablouri': 'Tablouri (Vectori)',
  'algoritmi-sortare': 'Algoritmi de Sortare',
  'subprograme': 'Subprograme (Funcții)',
  'siruri-caractere': 'Șiruri de Caractere',
  'matrice': 'Matrice',
  'prelucrare-numere': 'Prelucrarea Numerelor',
}

// Get category icons
export const categoryIcons: Record<string, IconName> = {
  'tipuri-si-operatii': 'box',
  'structuri-decizionale': 'decision',
  'structuri-repetitive': 'loop',
  'tablouri': 'barchart',
  'algoritmi-sortare': 'search',
  'subprograme': 'clipboard',
  'siruri-caractere': 'pencil',
  'matrice': 'grid',
  'prelucrare-numere': 'numbers',
}
