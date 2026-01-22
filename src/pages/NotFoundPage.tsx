import { Link } from 'react-router-dom'
import { Icon } from '../components/Icon'

export function NotFoundPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <div className="text-center">
        <div className="text-6xl mb-4">
          <Icon name="search" size={56} />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Pagina nu a fost găsită
        </h1>
        <p className="text-gray-600 mb-6">
          Ne pare rău, nu am putut găsi pagina pe care o cauți.
        </p>
        <Link to="/" className="btn btn-primary">
          Înapoi acasă
        </Link>
      </div>
    </main>
  )
}
