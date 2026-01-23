import { useRef, useEffect } from 'react'
import { highlightCppLine } from '../utils'
import '../styles/prism-bac.css'

interface CodePanelProps {
  cppCode: string
  highlightedLine: number
  className?: string
}

export function CodePanel({ cppCode, highlightedLine, className = '' }: CodePanelProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const activeLineRef = useRef<HTMLDivElement>(null)
  
  // Split code into lines
  const codeLines = cppCode.split('\n')

  // Auto-scroll to keep highlighted line visible
  useEffect(() => {
    if (activeLineRef.current && containerRef.current) {
      activeLineRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    }
  }, [highlightedLine])

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Cod C++"
      className={`code-panel overflow-auto max-h-[60vh] ${className}`}
    >
      <pre className="p-0 m-0 min-w-max">
        <code className="language-cpp block">
          {codeLines.map((line, index) => {
            const lineNumber = index + 1
            const isActive = lineNumber === highlightedLine

            return (
              <div
                key={index}
                ref={isActive ? activeLineRef : null}
                className={`code-line flex ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'step' : undefined}
              >
                <span
                  className="code-line-number shrink-0 w-10 text-right pr-4 select-none text-gray-500"
                  aria-hidden="true"
                >
                  {lineNumber}
                </span>
                <span
                  className="whitespace-pre"
                  dangerouslySetInnerHTML={{ __html: highlightCppLine(line) || '&nbsp;' }}
                />
              </div>
            )
          })}
        </code>
      </pre>

      {/* Screen reader announcement for line changes */}
      <div role="status" aria-live="polite" className="sr-only">
        Linia {highlightedLine} activă
      </div>
    </div>
  )
}
