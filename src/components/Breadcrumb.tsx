import { Link, useLocation } from 'react-router-dom'
import { categoryNames } from '../schemas'

interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbProps {
  items?: BreadcrumbItem[]
  className?: string
}

// Auto-generate breadcrumbs from current path
function generateBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const items: BreadcrumbItem[] = [{ label: 'Acasă', href: '/' }]

  const segments = pathname.split('/').filter(Boolean)

  if (segments[0] === 'materie' && segments[1]) {
    items.push({
      label: categoryNames[segments[1]] || segments[1],
      href: `/materie/${segments[1]}`,
    })
  }

  if (segments[0] === 'lectie' && segments[1] && segments[2]) {
    items.push({
      label: categoryNames[segments[1]] || segments[1],
      href: `/materie/${segments[1]}`,
    })
    // The lesson name will be passed as the last item
  }

  return items
}

export function Breadcrumb({ items, className = '' }: BreadcrumbProps) {
  const location = useLocation()
  const breadcrumbItems = items || generateBreadcrumbs(location.pathname)

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex items-center gap-2 text-sm">
        {breadcrumbItems.map((item, index) => {
          const isLast = index === breadcrumbItems.length - 1

          return (
            <li key={index} className="flex items-center gap-2">
              {index > 0 && (
                <svg
                  className="w-4 h-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              )}

              {isLast || !item.href ? (
                <span
                  className={isLast ? 'text-gray-900 font-medium' : 'text-gray-500'}
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  to={item.href}
                  className="text-gray-500 hover:text-primary-600 transition-colors"
                >
                  {item.label}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
