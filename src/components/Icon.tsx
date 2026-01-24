import type { IconName } from '../icons/types'

interface IconProps {
  name: IconName
  size?: number
  color?: string
  strokeWidth?: number
  className?: string
}

const DEFAULT_COLOR = '#2563EB'
const DEFAULT_SIZE = 30
const DEFAULT_STROKE = 1.8

export function Icon({
  name,
  size = DEFAULT_SIZE,
  color = DEFAULT_COLOR,
  strokeWidth = DEFAULT_STROKE,
  className,
}: IconProps) {
  const common = {
    width: size,
    height: size,
    stroke: color,
    strokeWidth,
    fill: 'none' as const,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
  }

  switch (name) {
    case 'box':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <rect x="5" y="5" width="14" height="14" rx="3" />
          <path d="M9 9h6v6H9z" />
        </svg>
      )
    case 'decision':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M12 3l9 9-9 9-9-9 9-9z" />
          <path d="M12 8v8m-4-4h8" />
        </svg>
      )
    case 'loop':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M7 7h10a4 4 0 0 1 0 8h-2" />
          <path d="M7 7l3-3" />
          <path d="M7 7l3 3" />
        </svg>
      )
    case 'barchart':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M5 19h14" />
          <rect x="6" y="11" width="3" height="6" rx="1" />
          <rect x="11" y="7" width="3" height="10" rx="1" />
          <rect x="16" y="4" width="3" height="13" rx="1" />
        </svg>
      )
    case 'search':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <circle cx="11" cy="11" r="6" />
          <path d="M16 16l4 4" />
        </svg>
      )
    case 'clipboard':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <rect x="7" y="5" width="10" height="14" rx="2" />
          <path d="M9 5h6" />
          <path d="M9 9h6" />
          <path d="M9 13h4" />
        </svg>
      )
    case 'pencil':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M4 20l4-1 9-9a2 2 0 0 0-3-3l-9 9-1 4z" />
          <path d="M14 7l3 3" />
        </svg>
      )
    case 'grid':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <rect x="4" y="4" width="6" height="6" rx="1.5" />
          <rect x="14" y="4" width="6" height="6" rx="1.5" />
          <rect x="4" y="14" width="6" height="6" rx="1.5" />
          <rect x="14" y="14" width="6" height="6" rx="1.5" />
        </svg>
      )
    case 'toolbox':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <rect x="4" y="8" width="16" height="10" rx="2" />
          <path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
          <path d="M9 13h6" />
        </svg>
      )
    case 'graph':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <circle cx="7" cy="7" r="2.2" />
          <circle cx="17" cy="6" r="2.2" />
          <circle cx="17" cy="17" r="2.2" />
          <circle cx="6" cy="17" r="2.2" />
          <path d="M8.5 7l6 9.5" />
          <path d="M14.8 6.5l-7 10" />
          <path d="M7 9l0 6" />
        </svg>
      )
    case 'network':
      return (
        <svg viewBox="0 0 32 32" {...common}>
          {/* Edges */}
          <path d="M8 5.5 24 5.5" strokeWidth={strokeWidth} />
          <path d="M8 5.5 4 14" strokeWidth={strokeWidth} />
          <path d="M8 5.5 12 14" strokeWidth={strokeWidth} />
          <path d="M24 5.5 20 14" strokeWidth={strokeWidth} />
          <path d="M24 5.5 28 14" strokeWidth={strokeWidth} />
          <path d="M4 14 12 14" strokeWidth={strokeWidth} />
          <path d="M4 14 4 24" strokeWidth={strokeWidth} />
          <path d="M12 14 4 24" strokeWidth={strokeWidth} />
          <path d="M12 14 16 18" strokeWidth={strokeWidth} />
          <path d="M20 14 16 18" strokeWidth={strokeWidth} />
          <path d="M20 14 28 14" strokeWidth={strokeWidth} />
          <path d="M28 14 28 24" strokeWidth={strokeWidth} />
          <path d="M4 24 12 28" strokeWidth={strokeWidth} />
          <path d="M4 24 16 24" strokeWidth={strokeWidth} />
          <path d="M16 18 16 24" strokeWidth={strokeWidth} />
          <path d="M16 24 28 24" strokeWidth={strokeWidth} />
          <path d="M16 24 24 28" strokeWidth={strokeWidth} />
          <path d="M12 28 24 28" strokeWidth={strokeWidth} />

          {/* Nodes */}
          <circle cx="8" cy="5.5" r="2.2" fill={color} />
          <circle cx="8" cy="5.5" r="0.9" fill="white" />
          <circle cx="24" cy="5.5" r="2.2" fill={color} />
          <circle cx="24" cy="5.5" r="0.9" fill="white" />
          <circle cx="4" cy="14" r="2.2" fill={color} />
          <circle cx="4" cy="14" r="0.9" fill="white" />
          <circle cx="28" cy="14" r="2.2" fill={color} />
          <circle cx="28" cy="14" r="0.9" fill="white" />
          <circle cx="12" cy="14" r="2.2" fill={color} />
          <circle cx="12" cy="14" r="0.9" fill="white" />
          <circle cx="20" cy="14" r="2.2" fill={color} />
          <circle cx="20" cy="14" r="0.9" fill="white" />
          <circle cx="4" cy="24" r="2.2" fill={color} />
          <circle cx="4" cy="24" r="0.9" fill="white" />
          <circle cx="16" cy="18" r="2.2" fill={color} />
          <circle cx="16" cy="18" r="0.9" fill="white" />
          <circle cx="16" cy="24" r="2.2" fill={color} />
          <circle cx="16" cy="24" r="0.9" fill="white" />
          <circle cx="28" cy="24" r="2.2" fill={color} />
          <circle cx="28" cy="24" r="0.9" fill="white" />
          <circle cx="12" cy="28" r="2.2" fill={color} />
          <circle cx="12" cy="28" r="0.9" fill="white" />
          <circle cx="24" cy="28" r="2.2" fill={color} />
          <circle cx="24" cy="28" r="0.9" fill="white" />
        </svg>
      )
    case 'book':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M6 5h9a3 3 0 0 1 3 3v11H9a3 3 0 0 0-3 3z" />
          <path d="M6 5v14a3 3 0 0 1 3-3h9" />
        </svg>
      )
    case 'printer':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <rect x="6" y="4" width="12" height="5" rx="1" />
          <rect x="5" y="9" width="14" height="9" rx="2" />
          <path d="M8 13h8" />
          <path d="M8 16h5" />
        </svg>
      )
    case 'bulb':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M9 17h6" />
          <path d="M10 21h4" />
          <path d="M12 3a6 6 0 0 0-4 10l1 1.5h6l1-1.5a6 6 0 0 0-4-10z" />
        </svg>
      )
    case 'note':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <rect x="6" y="4" width="12" height="16" rx="2" />
          <path d="M9 9h6" />
          <path d="M9 13h6" />
          <path d="M9 17h4" />
        </svg>
      )
    case 'screen':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <rect x="4" y="5" width="16" height="11" rx="2" />
          <path d="M10 19h4" />
        </svg>
      )
    case 'target':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <circle cx="12" cy="12" r="7" />
          <circle cx="12" cy="12" r="3" />
          <path d="M12 5v2M12 17v2M5 12h2M17 12h2" />
        </svg>
      )
    case 'trash':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M6 7h12" />
          <path d="M10 7V5h4v2" />
          <rect x="6.5" y="7" width="11" height="12" rx="2" />
          <path d="M10 11v4M14 11v4" />
        </svg>
      )
    case 'hand':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M9 12V7a1.5 1.5 0 1 1 3 0v4" />
          <path d="M12 11V6.5a1.5 1.5 0 1 1 3 0V12" />
          <path d="M15 12V8.5a1.5 1.5 0 1 1 3 0V13a6 6 0 0 1-6 6H9.5a3.5 3.5 0 0 1-3.5-3.5V11a1.5 1.5 0 1 1 3 0v1" />
        </svg>
      )
    case 'add-node':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <circle cx="12" cy="12" r="5" />
          <path d="M12 9v6M9 12h6" />
        </svg>
      )
    case 'edge':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <circle cx="6" cy="12" r="2.2" />
          <circle cx="18" cy="8" r="2.2" />
          <circle cx="18" cy="16" r="2.2" />
          <path d="M7.8 11.4 16 8.8" />
          <path d="M7.8 12.6 16 15.2" />
        </svg>
      )
    case 'scissors':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <circle cx="6" cy="7" r="2" />
          <circle cx="6" cy="17" r="2" />
          <path d="M8 6l8 5" />
          <path d="M8 18l8-5" />
          <path d="M15 11l3-5" />
          <path d="M15 13l3 5" />
        </svg>
      )
    case 'triangle':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M12 5l7 14H5z" />
        </svg>
      )
    case 'square':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <rect x="5" y="5" width="14" height="14" rx="2" />
        </svg>
      )
    case 'pentagon':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M12 4l7 5-3 9H8L5 9z" />
        </svg>
      )
    case 'complete':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <rect x="5" y="5" width="14" height="14" rx="3" />
          <path d="M9 9h6v6H9z" />
          <path d="M9 9l6 6M15 9l-6 6" />
        </svg>
      )
    case 'star':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M12 4l2.5 5 5.5.8-4 3.9.9 5.6L12 16.5 7.1 19.3l.9-5.6-4-3.9 5.5-.8z" />
        </svg>
      )
    case 'formula':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M6 7h7" />
          <path d="M6 12h5" />
          <path d="M6 17h9" />
          <path d="M15 7l3-2v14l-3-2" />
        </svg>
      )
    case 'properties':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <circle cx="7" cy="8" r="2" />
          <circle cx="7" cy="16" r="2" />
          <path d="M11 8h7" />
          <path d="M11 16h7" />
        </svg>
      )
    case 'reference':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M7 5h8a3 3 0 0 1 3 3v11H10a3 3 0 0 0-3 3z" />
          <path d="M7 5v14a3 3 0 0 1 3-3h8" />
          <path d="M10 9h6" />
        </svg>
      )
    case 'category':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <rect x="4" y="4" width="7" height="7" rx="2" />
          <rect x="13" y="4" width="7" height="7" rx="2" />
          <rect x="4" y="13" width="7" height="7" rx="2" />
          <rect x="13" y="13" width="7" height="7" rx="2" />
        </svg>
      )
    case 'undo':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M3 7v6h6" />
          <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-7.7 4.3L3 13" />
        </svg>
      )
    case 'redo':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <path d="M21 7v6h-6" />
          <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 7.7 4.3L21 13" />
        </svg>
      )
    case 'numbers':
      return (
        <svg viewBox="0 0 24 24" {...common}>
          <text x="2" y="10" fontSize="9" fill={color} stroke="none" fontWeight="bold">12</text>
          <text x="12" y="21" fontSize="9" fill={color} stroke="none" fontWeight="bold">34</text>
          <path d="M10 13l6-6" />
        </svg>
      )
    default:
      return null
  }
}

export default Icon
