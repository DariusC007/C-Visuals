import { z } from 'zod'

// Category enum for all mandatory modules - using Romanian slugs for URL-friendliness
export const CategoryEnum = z.enum([
  'tipuri-si-operatii',
  'structuri-decizionale',
  'structuri-repetitive',
  'tablouri',
  'algoritmi-sortare',
  'subprograme',
  'siruri-caractere',
  'matrice',
  'prelucrare-numere',
])

export type Category = z.infer<typeof CategoryEnum>

// Difficulty levels
export const DifficultyEnum = z.enum(['incepator', 'mediu', 'avansat'])

export type Difficulty = z.infer<typeof DifficultyEnum>

// Memory types supported by visualizers
export const MemoryTypeEnum = z.enum([
  'int',
  'float',
  'char',
  'bool',
  'int[]',
  'float[]',
  'char[]',
  'int[][]',
  'string',
])

export type MemoryType = z.infer<typeof MemoryTypeEnum>

// Single memory item (variable, array element, etc.)
export const MemoryItemSchema = z.object({
  name: z.string().min(1, 'Numele variabilei este obligatoriu'),
  type: MemoryTypeEnum,
  value: z.union([
    z.number(),
    z.string(),
    z.boolean(),
    z.array(z.union([z.number(), z.string(), z.null()])),
    z.array(z.array(z.union([z.number(), z.string(), z.null()]))),
    z.null(),
  ]),
  address: z.string().optional(),
  highlighted: z.boolean().optional(),
  previousValue: z.union([z.number(), z.string()]).optional(),
  highlightedIndices: z.array(z.number()).optional(),
  pointers: z.array(z.object({
    index: z.number(),
    label: z.string(),
  })).optional(),
  swap: z.object({
    from: z.number(),
    to: z.number(),
  }).optional(),
})

export type MemoryItem = z.infer<typeof MemoryItemSchema>

// Single step in the visualization
export const StepSchema = z.object({
  id: z.string().min(1, 'ID-ul pasului este obligatoriu'),
  lineNumber: z.number().int().min(1, 'Linia trebuie să fie cel puțin 1'),
  explanation: z.string().min(10, 'Explicația trebuie să aibă cel puțin 10 caractere'),
  memory: z.array(MemoryItemSchema),
  output: z.string().optional(),
})

export type Step = z.infer<typeof StepSchema>

// Common mistake entry
export const MistakeSchema = z.object({
  description: z.string().min(5, 'Descrierea greșelii este prea scurtă'),
  wrong: z.string().min(1, 'Exemplul greșit este obligatoriu'),
  correct: z.string().min(1, 'Exemplul corect este obligatoriu'),
  explanation: z.string().min(10, 'Explicația este prea scurtă'),
})

export type Mistake = z.infer<typeof MistakeSchema>

// Complete lesson schema
export const LessonSchema = z.object({
  id: z
    .string()
    .regex(/^[a-z0-9-]+$/, 'ID-ul poate conține doar litere mici, cifre și cratimă'),
  version: z.number().int().min(1, 'Versiunea trebuie să fie cel puțin 1'),
  title: z.string().min(5, 'Titlul trebuie să aibă cel puțin 5 caractere'),
  category: CategoryEnum,
  difficulty: DifficultyEnum,
  estimatedMinutes: z.number().int().min(1).max(120),
  objectives: z.array(z.string()).min(1, 'Trebuie să existe cel puțin un obiectiv'),
  prerequisites: z.array(z.string()),
  codeTemplate: z.string().min(10, 'Codul C++ trebuie să aibă cel puțin 10 caractere'),
  steps: z.array(StepSchema).min(1, 'Lecția trebuie să aibă cel puțin un pas'),
  commonMistakes: z.array(MistakeSchema).min(1, 'Lecția trebuie să aibă cel puțin o greșeală frecventă'),
  summary: z.string().min(20, 'Rezumatul trebuie să aibă cel puțin 20 caractere'),
  nextLessonId: z.string().optional(),
})

export type Lesson = z.infer<typeof LessonSchema>

// Validation helper function
export function validateLesson(data: unknown): {
  success: boolean
  data?: Lesson
  errors?: z.ZodError
} {
  const result = LessonSchema.safeParse(data)
  if (result.success) {
    return { success: true, data: result.data }
  }
  return { success: false, errors: result.error }
}

// Format Zod errors for display in Romanian
export function formatLessonErrors(errors: z.ZodError): string[] {
  return errors.issues.map(issue => {
    const path = issue.path.join('.')
    return `${path}: ${issue.message}`
  })
}
