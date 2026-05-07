import { Link } from 'react-router-dom'

const NotFoundPage = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
      <h1 className="text-9xl font-bold text-primary-200">404</h1>
      <h2 className="mt-4 text-3xl font-bold text-gray-900">Page not found</h2>
      <p className="mt-2 text-lg text-gray-600">
        Sorry, we couldn't find the page you're looking for.
      </p>
      <div className="mt-8">
        <Link to="/dashboard" className="btn-primary">
          Go back to dashboard
        </Link>
      </div>
    </div>
  )
}

export default NotFoundPage
