import { useEffect, useCallback } from 'react'

interface KeyboardShortcuts {
  onPlay?: () => void
  onNext?: () => void
  onPrev?: () => void
  onReset?: () => void
  enabled?: boolean
}

export function useKeyboardNav({
  onPlay,
  onNext,
  onPrev,
  onReset,
  enabled = true,
}: KeyboardShortcuts) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return

      // Don't trigger shortcuts when typing in inputs
      const target = event.target as HTMLElement
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return
      }

      switch (event.key) {
        case ' ':
          event.preventDefault()
          onPlay?.()
          break
        case 'ArrowRight':
          event.preventDefault()
          onNext?.()
          break
        case 'ArrowLeft':
          event.preventDefault()
          onPrev?.()
          break
        case 'r':
        case 'R':
          if (!event.ctrlKey && !event.metaKey) {
            event.preventDefault()
            onReset?.()
          }
          break
      }
    },
    [enabled, onPlay, onNext, onPrev, onReset]
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])
}

// Shortcut descriptions for UI display
export const keyboardShortcuts = [
  { key: 'Space', description: 'Pornește/Oprește redarea' },
  { key: '→', description: 'Pasul următor' },
  { key: '←', description: 'Pasul anterior' },
  { key: 'R', description: 'Resetează lecția' },
]
