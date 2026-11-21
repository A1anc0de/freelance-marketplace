
import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100">
      <h1 className="text-5xl font-bold text-gray-800">404</h1>
      <p className="text-gray-600 mt-3">Page not found.</p>

      <Link to="/" className="mt-5 text-blue-600 hover:underline">
        Go Home
      </Link>
    </div>
  );
}

export default NotFound;
