import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ErrorBoundary } from './components'
import { LandingPage, LessonListPage, LessonView, LessonPrint, NotFoundPage, PlaygroundPage, GraphPlaygroundPage } from './pages'

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          {/* Main pages */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/playground" element={<PlaygroundPage />} />
          <Route path="/playground/grafuri" element={<GraphPlaygroundPage />} />
          <Route path="/materie/:category" element={<LessonListPage />} />
          
          {/* Lesson pages */}
          <Route path="/lectie/:category/:id" element={<LessonView />} />
          <Route path="/lectie/:category/:id/v/:version" element={<LessonView />} />
          
          {/* Print pages */}
          <Route path="/lectie/:category/:id/print" element={<LessonPrint />} />
          <Route path="/lectie/:category/:id/v/:version/print" element={<LessonPrint />} />
          
          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  )
}

export default App
