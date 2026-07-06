import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';

export default function Nav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-[1100]">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-4">
        <Link to="/" className="font-bold text-lg text-emerald-700 shrink-0">
          Fair<span className="text-amber-500">Shift</span>
        </Link>
        <nav className="flex items-center gap-3 text-sm ml-auto">
          <Link to="/map" className="hover:text-emerald-700">
            Map
          </Link>
          <Link to="/add-business" className="hover:text-emerald-700 hidden sm:block">
            Add a workplace
          </Link>
          {user ? (
            <>
              {user.role === 'admin' && (
                <Link to="/admin" className="hover:text-emerald-700">
                  Admin
                </Link>
              )}
              <Link to="/me" className="hover:text-emerald-700">
                My reviews
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="text-slate-500 hover:text-slate-700"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-emerald-700">
                Log in
              </Link>
              <Link
                to="/register"
                className="bg-emerald-600 text-white px-3 py-1.5 rounded-md hover:bg-emerald-700"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
