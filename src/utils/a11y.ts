// Accessible announcer utility for screen readers

let announcer: HTMLElement | null = null

function getAnnouncer(): HTMLElement {
  if (!announcer) {
    announcer = document.createElement('div')
    announcer.setAttribute('role', 'status')
    announcer.setAttribute('aria-live', 'polite')
    announcer.setAttribute('aria-atomic', 'true')
    announcer.className = 'sr-only'
    document.body.appendChild(announcer)
  }
  return announcer
}

// Queue for announcements to prevent overlap
let announcementQueue: string[] = []
let isAnnouncing = false

async function processQueue(): Promise<void> {
  if (isAnnouncing || announcementQueue.length === 0) return

  isAnnouncing = true
  const message = announcementQueue.shift()!

  const el = getAnnouncer()
  
  // Clear and re-announce to ensure screen readers pick it up
  el.textContent = ''
  
  // Small delay to ensure the clear is processed
  await new Promise(resolve => setTimeout(resolve, 50))
  
  el.textContent = message

  // Wait before processing next announcement
  await new Promise(resolve => setTimeout(resolve, 1000))
  
  isAnnouncing = false
  processQueue()
}

// Announce a message to screen readers
export function announce(message: string): void {
  announcementQueue.push(message)
  processQueue()
}

// Announce immediately, clearing queue
export function announceImmediate(message: string): void {
  announcementQueue = [message]
  isAnnouncing = false
  processQueue()
}

// Clear all pending announcements
export function clearAnnouncements(): void {
  announcementQueue = []
}

// Focus management utilities
export function focusElement(selector: string): void {
  const element = document.querySelector<HTMLElement>(selector)
  if (element) {
    element.focus()
  }
}

export function focusMain(): void {
  focusElement('main')
}

// Check if user prefers reduced motion
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// Generate unique IDs for ARIA relationships
let idCounter = 0
export function generateId(prefix: string = 'a11y'): string {
  return `${prefix}-${++idCounter}`
}
