import { useRef, useEffect, useCallback } from 'react'
import { highlightCpp } from '../utils/prismSetup'

interface PlaygroundEditorProps {
  code: string
  onChange: (code: string) => void
  highlightedLine?: number
  errorLine?: number
  readOnly?: boolean
  className?: string
}

export function PlaygroundEditor({
  code,
  onChange,
  highlightedLine,
  errorLine,
  readOnly = false,
  className = '',
}: PlaygroundEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const highlightRef = useRef<HTMLPreElement>(null)
  const lineNumbersRef = useRef<HTMLDivElement>(null)

  // Sync scroll between textarea and highlight
  const syncScroll = useCallback(() => {
    if (textareaRef.current && highlightRef.current && lineNumbersRef.current) {
      highlightRef.current.scrollTop = textareaRef.current.scrollTop
      highlightRef.current.scrollLeft = textareaRef.current.scrollLeft
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop
    }
  }, [])

  // Highlight code
  useEffect(() => {
    if (highlightRef.current) {
      highlightRef.current.innerHTML = highlightCpp(code)
    }
  }, [code])

  // Generate line numbers
  const lines = code.split('\n')
  const lineNumbers = lines.map((_, i) => i + 1)

  // Handle tab key
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const textarea = e.currentTarget
      const start = textarea.selectionStart
      const end = textarea.selectionEnd

      const newCode = code.substring(0, start) + '    ' + code.substring(end)
      onChange(newCode)

      // Set cursor position after tab
      requestAnimationFrame(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 4
      })
    }
  }

  return (
    <div className={`relative font-mono text-sm bg-gray-900 rounded-lg overflow-hidden ${className}`}>
      {/* Line numbers */}
      <div
        ref={lineNumbersRef}
        className="absolute left-0 top-0 bottom-0 w-12 bg-gray-800 text-gray-500 text-right pr-2 pt-4 overflow-hidden select-none border-r border-gray-700"
        aria-hidden="true"
      >
        {lineNumbers.map(num => (
          <div
            key={num}
            className={`leading-6 h-6 ${
              num === highlightedLine
                ? 'bg-primary-900/50 text-primary-300'
                : num === errorLine
                ? 'bg-error-900/50 text-error-300'
                : ''
            }`}
          >
            {num}
          </div>
        ))}
      </div>

      {/* Code highlight layer */}
      <pre
        ref={highlightRef}
        className="language-cpp absolute left-12 right-0 top-0 bottom-0 p-4 overflow-auto pointer-events-none whitespace-pre text-zinc-200"
        aria-hidden="true"
        style={{ lineHeight: '1.5rem' }}
      />

      {/* Line highlight overlay */}
      <div className="absolute left-12 right-0 top-0 bottom-0 pointer-events-none p-4">
        {lines.map((_, i) => {
          const lineNum = i + 1
          let bgClass = ''
          if (lineNum === highlightedLine) {
            bgClass = 'bg-primary-500/20 border-l-2 border-primary-400'
          } else if (lineNum === errorLine) {
            bgClass = 'bg-error-500/20 border-l-2 border-error-400'
          }
          return (
            <div
              key={i}
              className={`h-6 -ml-4 pl-4 ${bgClass}`}
              style={{ marginRight: '-1rem', paddingRight: '1rem' }}
            />
          )
        })}
      </div>

      {/* Textarea */}
      <textarea
        ref={textareaRef}
        value={code}
        onChange={e => onChange(e.target.value)}
        onScroll={syncScroll}
        onKeyDown={handleKeyDown}
        readOnly={readOnly}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        className="absolute left-12 right-0 top-0 bottom-0 p-4 bg-transparent text-transparent caret-white resize-none outline-none whitespace-pre overflow-auto"
        style={{ lineHeight: '1.5rem' }}
        aria-label="Editor de cod C++"
      />

      {/* Minimum height container */}
      <div className="min-h-[300px] pl-12" />
    </div>
  )
}
