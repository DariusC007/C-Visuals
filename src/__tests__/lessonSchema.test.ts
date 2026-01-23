import { describe, it, expect } from 'vitest'
import { LessonSchema, CategoryEnum } from '../schemas/lessonSchema'

describe('LessonSchema', () => {
  const createValidLesson = (overrides = {}) => ({
    id: 'test-lesson',
    version: 1,
    title: 'Test Lesson Title',
    category: 'tablouri',
    difficulty: 'incepator',
    estimatedMinutes: 10,
    objectives: ['Learn testing'],
    prerequisites: [],
    codeTemplate: `#include <iostream>
using namespace std;
int main() {
    int x = 5;
    return 0;
}`,
    steps: [
      {
        id: 'step-1',
        lineNumber: 4,
        explanation: 'Declarăm variabila x cu valoarea 5',
        memory: [{ name: 'x', type: 'int', value: 5 }]
      }
    ],
    commonMistakes: [
      {
        description: 'Greșeală de test',
        wrong: 'int x = ;',
        correct: 'int x = 5;',
        explanation: 'Trebuie să specifici o valoare la inițializare'
      }
    ],
    summary: 'Aceasta este o lecție de test pentru validarea schemei',
    ...overrides
  })

  it('validates a complete valid lesson', () => {
    const validLesson = createValidLesson()
    const result = LessonSchema.safeParse(validLesson)
    expect(result.success).toBe(true)
  })

  it('rejects lesson without required fields', () => {
    const invalidLesson = {
      id: 'test-lesson',
      // missing all other required fields
    }

    const result = LessonSchema.safeParse(invalidLesson)
    expect(result.success).toBe(false)
  })

  it('validates all category types', () => {
    const categories = CategoryEnum.options

    categories.forEach(category => {
      const lesson = createValidLesson({ category })
      const result = LessonSchema.safeParse(lesson)
      expect(result.success, `Category "${category}" should be valid`).toBe(true)
    })
  })

  it('validates memory items with different value types', () => {
    const lesson = createValidLesson({
      steps: [{
        id: 'step-1',
        lineNumber: 4,
        explanation: 'Testăm diferite tipuri de valori în memorie',
        memory: [
          { name: 'intVar', type: 'int', value: 42 },
          { name: 'strVar', type: 'string', value: 'hello' },
          { name: 'boolVar', type: 'bool', value: true },
          { name: 'nullVar', type: 'int', value: null },
          { name: 'arrayVar', type: 'int[]', value: [1, 2, 3] }
        ]
      }]
    })

    const result = LessonSchema.safeParse(lesson)
    expect(result.success).toBe(true)
  })

  it('rejects invalid category', () => {
    const lesson = createValidLesson({ category: 'invalid-category' })
    const result = LessonSchema.safeParse(lesson)
    expect(result.success).toBe(false)
  })

  it('rejects empty steps array', () => {
    const lesson = createValidLesson({ steps: [] })
    const result = LessonSchema.safeParse(lesson)
    expect(result.success).toBe(false)
  })

  it('rejects invalid lesson id format', () => {
    const lesson = createValidLesson({ id: 'Invalid_ID!' })
    const result = LessonSchema.safeParse(lesson)
    expect(result.success).toBe(false)
  })
})
