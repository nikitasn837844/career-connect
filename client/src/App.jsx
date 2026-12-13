import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import StudentDashboard from './pages/student/StudentDashboard';
import CompanyDashboard from './pages/company/CompanyDashboard';
import AlumniDashboard from './pages/alumni/AlumniDashboard';
import { 
  Activity, 
  CheckCircle2, 
  AlertCircle,
  X
} from 'lucide-react';
import { useState } from 'react';
import api from './services/api';

// Floating API Health Check Widget (Maintains Phase 1 verification capability)
function ApiHealthWidget() {
  const [open, setOpen] = useState(false);
  const [apiStatus, setApiStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const checkHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/health');
      setApiStatus(res.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Server unreachable');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open ? (
        <div className="glass-panel rounded-2xl shadow-2xl border border-white/20 p-4 w-80 text-xs animate-fadeIn space-y-3 bg-dark-900/95 backdrop-blur-xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="font-bold text-white flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-brand-400" />
              API Server Health Monitor
            </span>
            <button 
              onClick={() => setOpen(false)} 
              className="text-slate-400 hover:text-white"
              aria-label="Close API monitor"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-slate-400 text-[11px]">
            Test live proxy connection to Express backend (<code className="text-brand-400 font-mono">GET /api/health</code>).
          </p>

          <button
            onClick={checkHealth}
            disabled={loading}
            className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 text-white font-bold hover:opacity-90 shadow-glow-indigo disabled:opacity-50 transition"
          >
            {loading ? 'Pinging Server...' : 'Ping Express Server'}
          </button>

          {apiStatus && (
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 text-[11px]">
              <div className="font-bold flex items-center gap-1 text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" /> Online (200 OK)
              </div>
              <p className="mt-1 text-slate-300">{apiStatus.message}</p>
            </div>
          )}

          {error && (
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[11px]">
              <div className="font-bold flex items-center gap-1 text-rose-400">
                <AlertCircle className="w-3.5 h-3.5" /> Offline / Error
              </div>
              <p className="mt-1 text-slate-300">{error}</p>
            </div>
          )}
        </div>
      ) : (
        <button
          onClick={() => {
            setOpen(true);
            checkHealth();
          }}
          className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-dark-900 border border-white/15 text-white text-xs font-semibold shadow-glow-indigo hover:border-brand-500/50 hover:scale-105 transition-all"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>API Monitor</span>
        </button>
      )}
    </div>
  );
}

function AppLayout() {
  const location = useLocation();
  // Dashboards render their own dedicated SaaS top bar & sidebar via DashboardLayout
  const isDashboardPortal =
    location.pathname.startsWith('/student/dashboard') ||
    location.pathname.startsWith('/company/dashboard') ||
    location.pathname.startsWith('/alumni/dashboard');

  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-800 font-sans selection:bg-orange-500 selection:text-white">
      {!isDashboardPortal && <Navbar />}

      <div className="flex-grow">
        <Routes>
          {/* Landing Page */}
          <Route path="/" element={<LandingPage />} />

          {/* Authentication Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Role Portals (RBAC enforced via ProtectedRoute) */}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/company/dashboard"
            element={
              <ProtectedRoute allowedRoles={['company']}>
                <CompanyDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/alumni/dashboard"
            element={
              <ProtectedRoute allowedRoles={['alumni']}>
                <AlumniDashboard />
              </ProtectedRoute>
            }
          />

          {/* 404 Fallback */}
          <Route
            path="*"
            element={
              <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center p-6 text-center bg-slate-50">
                <div className="space-y-3">
                  <h2 className="text-3xl font-extrabold text-slate-900">404 - Page Not Found</h2>
                  <p className="text-sm text-slate-500">The requested Career Connect route does not exist.</p>
                  <Link to="/" className="inline-block mt-2 px-5 py-2.5 text-xs font-bold text-white bg-orange-500 rounded-full shadow-md">
                    Back to Home
                  </Link>
                </div>
              </div>
            }
          />
        </Routes>
      </div>

      {!isDashboardPortal && <Footer />}
      <ApiHealthWidget />
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppLayout />
      </AuthProvider>
    </Router>
  );
}

export default App;
