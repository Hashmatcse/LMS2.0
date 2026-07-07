import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
      <Link to="/" className="text-xl font-bold text-gray-900">Coursly</Link>

      <div className="flex items-center gap-4">
        {!user && (
          <>
            <Link to="/login" className="text-sm font-medium text-gray-700 hover:text-blue-600">
              Log in
            </Link>
            <Link to="/register" className="text-sm font-medium bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              Sign up
            </Link>
          </>
        )}

        {user?.role === 'student' && (
          <>
            <Link to="/my-learning" className="text-sm font-medium text-gray-700 hover:text-blue-600">
              My Learning
            </Link>
            <span className="text-sm text-gray-500">Hi, {user.name}</span>
            <button onClick={handleLogout} className="text-sm font-medium text-gray-700 hover:text-red-600">
              Log out
            </button>
          </>
        )}

        {user?.role === 'instructor' && (
          <>
            <Link to="/instructor/dashboard" className="text-sm font-medium text-gray-700 hover:text-blue-600">
              Dashboard
            </Link>
            <Link to="/instructor/create" className="text-sm font-medium bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
              + New Course
            </Link>
            <span className="text-sm text-gray-500">Hi, {user.name}</span>
            <button onClick={handleLogout} className="text-sm font-medium text-gray-700 hover:text-red-600">
              Log out
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
