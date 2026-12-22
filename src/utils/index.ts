export { highlightCpp, highlightCppLine } from './prismSetup'
export {
  announce,
  announceImmediate,
  focusElement,
  prefersReducedMotion,
} from './a11y'
export {
  trackEvent,
  trackLessonStart,
  trackLessonComplete,
  trackFeedbackSubmitted,
} from './analytics'
export {
  parseLiveVariables,
  getTypeDisplayName,
} from './liveVariableParser'
export type { LiveVariable, ParsedVariables } from './liveVariableParser'
