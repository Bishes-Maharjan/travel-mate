import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Compass, Menu, X, LogOut, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-emerald-700 font-bold text-xl">
            <Compass className="w-6 h-6" />
            <span>TravelMate</span>
            <span className="text-xs font-semibold px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
              Nepal
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/packages" className={navLinkClass}>
              Packages
            </NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/recommendations" className={navLinkClass}>
                  For You
                </NavLink>
                <NavLink to="/preferences" className={navLinkClass}>
                  Preferences
                </NavLink>
                <NavLink to="/itineraries" className={navLinkClass}>
                  Itineraries
                </NavLink>
                <NavLink to="/bookings" className={navLinkClass}>
                  My Bookings
                </NavLink>
              </>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass}>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" />
                  Admin
                </span>
              </NavLink>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-slate-600 inline-flex items-center gap-1.5">
                  <User className="w-4 h-4 text-slate-400" />
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 text-sm font-medium text-slate-700 hover:text-slate-900"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                >
                  Create account
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
            <NavLink to="/packages" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              <div className="py-1">Packages</div>
            </NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/recommendations" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  <div className="py-1">For You</div>
                </NavLink>
                <NavLink to="/preferences" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  <div className="py-1">Preferences</div>
                </NavLink>
                <NavLink to="/itineraries" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  <div className="py-1">Itineraries</div>
                </NavLink>
                <NavLink to="/bookings" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                  <div className="py-1">My Bookings</div>
                </NavLink>
              </>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                <div className="py-1">Admin</div>
              </NavLink>
            )}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              {isAuthenticated ? (
                <>
                  <span className="text-sm text-slate-600">{user.name}</span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <div className="flex gap-2 w-full">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center px-3 py-2 text-sm font-medium border border-slate-300 rounded-lg"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center px-3 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-slate-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-slate-500">
          <p>TravelMate Nepal — Transparent travel planning &amp; booking (NPR)</p>
          <p>Pokhara • Kathmandu • Chitwan • Everest • Annapurna</p>
        </div>
      </footer>
    </div>
  );
}
