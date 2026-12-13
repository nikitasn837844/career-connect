import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight, Sun, LogOut, LayoutDashboard } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, getDashboardPath } = useAuth();
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-xs transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Brand Logo matching the reference design */}
          <BrandLogo size="default" />

          {/* Desktop Navigation Links (hidden on auth pages for a clean header) */}
          {!isAuthPage && (
            <nav className="hidden md:flex items-center space-x-1 lg:space-x-2 text-xs lg:text-sm font-semibold text-slate-600">
              <Link
                to="/"
                className="px-4 py-1.5 rounded-full bg-orange-500 text-white shadow-xs font-bold transition-all"
              >
                Home
              </Link>
              <a
                href="#about"
                className="px-3 py-1.5 rounded-full hover:text-orange-600 hover:bg-orange-50/50 transition-colors"
              >
                About
              </a>
              <a
                href="#features"
                className="px-3 py-1.5 rounded-full hover:text-orange-600 hover:bg-orange-50/50 transition-colors"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className="px-3 py-1.5 rounded-full hover:text-orange-600 hover:bg-orange-50/50 transition-colors"
              >
                How It Works
              </a>
              <a
                href="#testimonials"
                className="px-3 py-1.5 rounded-full hover:text-orange-600 hover:bg-orange-50/50 transition-colors"
              >
                Testimonials
              </a>
              <a
                href="#contact"
                className="px-3 py-1.5 rounded-full hover:text-orange-600 hover:bg-orange-50/50 transition-colors"
              >
                Contact
              </a>
            </nav>
          )}

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center space-x-3">
            {/* Soft Sun Accent matching reference */}
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 shadow-xs" title="Light Theme Active">
              <Sun className="w-4 h-4 text-amber-500" />
            </div>

            {isAuthenticated && user ? (
              <>
                <Link
                  to={getDashboardPath(user.role)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs lg:text-sm font-bold text-slate-800 bg-orange-50 border border-orange-200 hover:bg-orange-100 rounded-full transition-all"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-orange-600" />
                  <span>{user.name.split(' ')[0]} ({user.role})</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs lg:text-sm font-bold text-white rounded-full bg-slate-900 hover:bg-slate-800 shadow-xs transition-all"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                {location.pathname !== '/login' && (
                  <Link
                    to="/login"
                    className="px-4 py-2 text-xs lg:text-sm font-bold text-slate-700 hover:text-orange-600 rounded-full hover:bg-slate-50 transition-all"
                  >
                    Sign In
                  </Link>
                )}

                {location.pathname !== '/register' && (
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-1.5 px-5 py-2 text-xs lg:text-sm font-bold text-white rounded-full bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-md shadow-orange-500/25 hover:scale-105 transition-all duration-150"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center space-x-2">
            {isAuthenticated && user ? (
              <Link
                to={getDashboardPath(user.role)}
                className="px-3 py-1.5 text-xs font-bold text-white rounded-full bg-gradient-to-r from-orange-500 to-amber-500 shadow-xs"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                to="/register"
                className="px-3 py-1.5 text-xs font-bold text-white rounded-full bg-gradient-to-r from-orange-500 to-amber-500 shadow-xs"
              >
                Get Started
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 focus:outline-none transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white/98 backdrop-blur-xl border-b border-slate-200 px-5 pt-3 pb-6 space-y-3 shadow-lg">
          {!isAuthPage && (
            <div className="flex flex-col space-y-1 text-sm font-semibold text-slate-700 pb-3 border-b border-slate-100">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl bg-orange-50 text-orange-600 font-bold flex items-center justify-between"
              >
                <span>Home</span>
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
              </Link>
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl hover:bg-slate-50 transition-colors"
              >
                About
              </a>
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl hover:bg-slate-50 transition-colors"
              >
                How It Works
              </a>
              <a
                href="#testimonials"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Testimonials
              </a>
              <a
                href="#contact"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Contact
              </a>
            </div>
          )}

          <div className="flex flex-col gap-2 pt-1">
            {isAuthenticated && user ? (
              <>
                <Link
                  to={getDashboardPath(user.role)}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-xs font-bold text-slate-800 rounded-full border border-orange-200 bg-orange-50"
                >
                  Open {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-center py-2.5 text-xs font-bold text-white rounded-full bg-slate-900"
                >
                  Logout ({user.name})
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-xs font-bold text-slate-800 rounded-full border border-slate-200 hover:bg-slate-50"
                >
                  Sign In to Portal
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 text-xs font-bold text-white rounded-full bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 shadow-md shadow-orange-500/25"
                >
                  Get Started Free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
