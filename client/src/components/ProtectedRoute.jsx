import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Route guard for React Router:
 * 1. Waits while AuthContext verifies any saved JWT on initial load.
 * 2. Redirects unauthenticated visitors to /login.
 * 3. Redirects users who lack the required role to their own dashboard.
 */
export default function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading, isAuthenticated, getDashboardPath } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-semibold text-slate-500">Verifying your session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    const roleHint = allowedRoles?.length === 1 ? `?role=${allowedRoles[0]}` : '';
    return <Navigate to={`/login${roleHint}`} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  return children;
}

