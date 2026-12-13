import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  GraduationCap,
  Building2,
  Users,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../../components/BrandLogo';

const ROLE_TABS = [
  {
    id: 'student',
    label: 'Student',
    icon: GraduationCap,
    activeClass: 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-md shadow-blue-500/25',
  },
  {
    id: 'company',
    label: 'Company',
    icon: Building2,
    activeClass: 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md shadow-orange-500/25',
  },
  {
    id: 'alumni',
    label: 'Alumni',
    icon: Users,
    activeClass: 'bg-gradient-to-r from-blue-900 to-blue-700 text-white shadow-md shadow-blue-900/25',
  },
];

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { login, user, isAuthenticated, getDashboardPath } = useAuth();

  const initialRole = searchParams.get('role');
  const [selectedRole, setSelectedRole] = useState(
    initialRole && ['student', 'company', 'alumni'].includes(initialRole) ? initialRole : 'student'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginFeedback, setLoginFeedback] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam && ['student', 'company', 'alumni'].includes(roleParam)) {
      setSelectedRole(roleParam);
    }
  }, [searchParams]);

  // Redirect already-logged-in users straight to their role dashboard
  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getDashboardPath(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate, getDashboardPath]);

  const handleRoleSwitch = (role) => {
    setSelectedRole(role);
    setError('');
    setLoginFeedback(null);
  };

  // Quick Demo Pre-fill for reviewers & testing
  const handleQuickDemoFill = (role) => {
    setSelectedRole(role);
    setError('');
    setLoginFeedback(null);
    if (role === 'student') {
      setEmail('aarav.student@college.edu');
      setPassword('password123');
    } else if (role === 'company') {
      setEmail('recruiting@techcorp.com');
      setPassword('password123');
    } else if (role === 'alumni') {
      setEmail('mentor.alumni@techcorp.com');
      setPassword('password123');
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoginFeedback(null);

    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }
    if (!password) {
      setError('Please enter your password');
      return;
    }

    setLoading(true);
    try {
      const data = await login({
        email: email.trim(),
        password,
        role: selectedRole,
      });

      setLoginFeedback({
        role: data.user.role,
        message: `Welcome back, ${data.user.name}! Redirecting to your ${data.user.role} dashboard...`,
      });

      const fromPath = location.state?.from?.pathname;
      const targetPath = fromPath || getDashboardPath(data.user.role);
      navigate(targetPath, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to sign in. Make sure the backend server is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-sky-50/80 via-white to-orange-50/50 relative overflow-hidden">
      {/* Soft Orange & Blue Background Glows matching Landing Page */}
      <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-orange-200/40 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-20 w-96 h-96 rounded-full bg-sky-200/50 blur-3xl pointer-events-none" />
      <div className="absolute inset-0 bg-grid-pattern opacity-70 pointer-events-none" />

      {/* Main White Card Container */}
      <div className="max-w-md w-full bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl shadow-blue-900/10 border border-sky-100 overflow-hidden relative z-10">
        {/* Top Blue-to-Orange Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-sky-500 to-orange-500" />

        <div className="p-7 sm:p-10 space-y-6">
          {/* Brand Header (Exact same BrandLogo as Landing Page / Navbar) */}
          <div className="text-center space-y-2 flex flex-col items-center">
            <BrandLogo size="large" />
            <h2 className="text-2xl font-black text-slate-900 pt-2 tracking-tight">
              Welcome <span className="text-orange-500">Back</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Sign in to your specialized Career Connect portal
            </p>
          </div>

          {/* Role Selector Tabs (Blue & Orange Palette) */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 text-center mb-2">
              Select Your Role
            </label>
            <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-slate-100/90 rounded-2xl border border-slate-200/80">
              {ROLE_TABS.map(({ id, label, icon: Icon, activeClass }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleRoleSwitch(id)}
                  className={`py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all duration-150 ${
                    selectedRole === id
                      ? activeClass
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Demo Shortcut Strip */}
          <div className="flex items-center justify-between text-[11px] text-slate-600 bg-sky-50/80 px-3 py-2.5 rounded-xl border border-sky-100">
            <span className="flex items-center gap-1.5 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-orange-500" />
              Quick fill:
            </span>
            <button
              type="button"
              onClick={() => handleQuickDemoFill(selectedRole)}
              className="text-orange-600 hover:text-orange-700 font-bold underline"
            >
              Auto-fill {selectedRole} demo
            </button>
          </div>

          {/* Login Success Banner */}
          {loginFeedback && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-emerald-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Signed In ({loginFeedback.role.toUpperCase()})</span>
              </div>
              <p className="text-emerald-700 leading-relaxed text-[11px]">
                {loginFeedback.message}
              </p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Registered Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-blue-600/70 absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full pl-10 pr-3 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50/80 border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  Password
                </label>
                <a href="#forgot" className="text-[11px] font-bold text-blue-700 hover:text-orange-600 hover:underline">
                  Forgot password?
                </a>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-blue-600/70 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm rounded-xl bg-slate-50/80 border border-slate-200 text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-blue-700 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  defaultChecked
                  className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                />
                <span>Remember me for 7 days</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-5 rounded-full text-white font-bold text-xs sm:text-sm bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-lg shadow-orange-500/25 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <span>Authenticating...</span>
              ) : (
                <>
                  <span>
                    Sign In to {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} Portal
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Switch to Register */}
          <div className="text-center pt-2 text-xs text-slate-500 border-t border-slate-100">
            Don&apos;t have an account yet?{' '}
            <Link
              to={`/register?role=${selectedRole}`}
              className="font-bold text-blue-700 hover:text-orange-600 underline transition-colors"
            >
              Register as a {selectedRole}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
