import { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { 
  GraduationCap, 
  Building2, 
  Users, 
  Briefcase, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  CheckCircle2, 
  Lock, 
  Mail, 
  User, 
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { register, user, isAuthenticated, getDashboardPath } = useAuth();

  // Selected Role: 'student' | 'company' | 'alumni'
  const initialRole = searchParams.get('role');
  const [selectedRole, setSelectedRole] = useState(
    initialRole && ['student', 'company', 'alumni'].includes(initialRole) ? initialRole : 'student'
  );

  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam && ['student', 'company', 'alumni'].includes(roleParam)) {
      setSelectedRole(roleParam);
    }
  }, [searchParams]);

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    // Student specific
    collegeName: '',
    degree: '',
    graduationYear: '2026',
    // Company specific
    companyName: '',
    industry: 'Software / IT',
    companySize: '51-200',
    website: '',
    // Alumni specific
    currentCompany: '',
    designation: '',
    alumniCollege: '',
    alumniGradYear: '2022'
  });

  const [formErrors, setFormErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getDashboardPath(user.role), { replace: true });
    }
  }, [isAuthenticated, user, navigate, getDashboardPath]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = selectedRole === 'company' ? 'Contact name is required' : 'Full name is required';
    }
    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (selectedRole === 'student') {
      if (!formData.collegeName.trim()) errors.collegeName = 'College name is required';
      if (!formData.degree.trim()) errors.degree = 'Degree/Branch is required (e.g. B.Tech CSE)';
    }

    if (selectedRole === 'company') {
      if (!formData.companyName.trim()) errors.companyName = 'Company name is required';
      if (!formData.website.trim()) errors.website = 'Company website is required';
    }

    if (selectedRole === 'alumni') {
      if (!formData.currentCompany.trim()) errors.currentCompany = 'Current employer company is required';
      if (!formData.designation.trim()) errors.designation = 'Current designation is required';
      if (!formData.alumniCollege.trim()) errors.alumniCollege = 'Alumni institution name is required';
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setRegistrationSuccess(false);

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: selectedRole,
      };

      if (selectedRole === 'student') {
        payload.collegeName = formData.collegeName.trim();
        payload.degree = formData.degree.trim();
        payload.graduationYear = Number(formData.graduationYear);
      } else if (selectedRole === 'company') {
        payload.companyName = formData.companyName.trim();
        payload.industry = formData.industry;
        payload.companySize = formData.companySize;
        payload.website = formData.website.trim();
      } else if (selectedRole === 'alumni') {
        payload.currentCompany = formData.currentCompany.trim();
        payload.designation = formData.designation.trim();
        payload.collegeName = formData.alumniCollege.trim();
        payload.graduationYear = Number(formData.alumniGradYear);
      }

      const data = await register(payload);
      setRegistrationSuccess(true);
      navigate(getDashboardPath(data.user.role), { replace: true });
    } catch (err) {
      setServerError(
        err.response?.data?.message ||
          'Registration failed. Please verify the backend server is running.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8 bg-dark-950 relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-brand-600/15 blur-[150px] pointer-events-none -z-10" />
      <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none" />

      <div className="max-w-4xl w-full glass-panel rounded-3xl shadow-2xl border border-white/15 overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative">
        
        {/* Left Side: Role Info & Highlights */}
        <div className="lg:col-span-5 bg-gradient-to-br from-dark-900/90 via-dark-850 to-brand-950/60 p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-glow-indigo">
                <Briefcase className="w-4 h-4 text-white" />
              </div>
              <span className="font-extrabold text-lg text-white">Career<span className="text-brand-400">Connect</span></span>
            </div>

            <span className="text-xs uppercase tracking-wider font-bold text-brand-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Role-Specific Access
            </span>
            <h2 className="text-2xl font-bold mt-1 text-white">
              {selectedRole === 'student' && 'Launch Your Tech Career'}
              {selectedRole === 'company' && 'Recruit Tested Talent'}
              {selectedRole === 'alumni' && 'Empower Campus Juniors'}
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 mt-3 leading-relaxed">
              {selectedRole === 'student' &&
                'Take skill assessments, climb the 60-20-20 leaderboard, enroll in company courses, and get placed.'}
              {selectedRole === 'company' &&
                'Publish job openings, filter candidates by concrete tested skills, and track applicant pipelines.'}
              {selectedRole === 'alumni' &&
                'Guide students through mock interviews, offer internal company referrals, and share real industry knowledge.'}
            </p>

            {/* Checklist highlights */}
            <div className="space-y-3 mt-6 pt-6 border-t border-white/10 text-xs text-slate-300">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Single secure account with role permissions</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Encrypted credentials with bcrypt &amp; JWT</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Dedicated custom dashboard access</span>
              </div>
            </div>
          </div>

          <div className="pt-8 text-xs text-slate-400 border-t border-white/10">
            Already registered?{' '}
            <Link to="/login" className="text-brand-400 hover:text-brand-300 font-semibold underline">
              Sign In here
            </Link>
          </div>
        </div>

        {/* Right Side: Registration Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 bg-dark-950/60">
          
          {/* Header */}
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-white">Create an Account</h3>
            <p className="text-xs text-slate-400 mt-1">Select your account type and fill in your details.</p>
          </div>

          {/* Role Selection Cards */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Step 1: Choose Your Role
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {/* Student */}
              <button
                type="button"
                onClick={() => setSelectedRole('student')}
                className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                  selectedRole === 'student'
                    ? 'border-blue-500 bg-blue-500/15 text-blue-200 shadow-glow-indigo ring-1 ring-blue-500'
                    : 'border-white/10 hover:border-white/20 bg-dark-900 text-slate-400'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${selectedRole === 'student' ? 'bg-blue-600 text-white' : 'bg-dark-800 text-slate-400'}`}>
                  <GraduationCap className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold">Student</span>
              </button>

              {/* Company */}
              <button
                type="button"
                onClick={() => setSelectedRole('company')}
                className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                  selectedRole === 'company'
                    ? 'border-purple-500 bg-purple-500/15 text-purple-200 shadow-glow-purple ring-1 ring-purple-500'
                    : 'border-white/10 hover:border-white/20 bg-dark-900 text-slate-400'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${selectedRole === 'company' ? 'bg-purple-600 text-white' : 'bg-dark-800 text-slate-400'}`}>
                  <Building2 className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold">Company</span>
              </button>

              {/* Alumni */}
              <button
                type="button"
                onClick={() => setSelectedRole('alumni')}
                className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                  selectedRole === 'alumni'
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-200 shadow-glow-emerald ring-1 ring-emerald-500'
                    : 'border-white/10 hover:border-white/20 bg-dark-900 text-slate-400'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${selectedRole === 'alumni' ? 'bg-emerald-600 text-white' : 'bg-dark-800 text-slate-400'}`}>
                  <Users className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold">Alumni</span>
              </button>
            </div>
          </div>

          {/* Server Error Banner */}
          {serverError && (
            <div className="mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
              {serverError}
            </div>
          )}

          {/* Success Banner */}
          {registrationSuccess && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 animate-fadeIn">
              <div className="flex items-center gap-2 font-bold text-sm text-emerald-300">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>Account Created Successfully!</span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Your <strong className="uppercase text-emerald-400">{selectedRole}</strong> account is saved in MongoDB Atlas and your JWT session is active.
              </p>
              <div className="mt-3">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 hover:underline"
                >
                  <span>Proceed to Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Common: Name & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {selectedRole === 'company' ? 'Contact Person Name' : 'Full Name'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder={selectedRole === 'company' ? 'HR Lead Name' : 'Aarav Sharma'}
                    className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-dark-900 border ${
                      formErrors.name ? 'border-rose-500 bg-rose-500/10' : 'border-white/10'
                    } text-white placeholder-slate-500 focus:outline-none focus:border-brand-500`}
                  />
                </div>
                {formErrors.name && <p className="text-[11px] text-rose-400 mt-1">{formErrors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {selectedRole === 'company' ? 'Work Email' : 'Email Address'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder={selectedRole === 'company' ? 'recruiting@company.com' : 'student@college.edu'}
                    className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-dark-900 border ${
                      formErrors.email ? 'border-rose-500 bg-rose-500/10' : 'border-white/10'
                    } text-white placeholder-slate-500 focus:outline-none focus:border-brand-500`}
                  />
                </div>
                {formErrors.email && <p className="text-[11px] text-rose-400 mt-1">{formErrors.email}</p>}
              </div>
            </div>

            {/* Role-Specific Fields */}
            {selectedRole === 'student' && (
              <div className="p-3.5 bg-blue-500/10 border border-blue-500/20 rounded-xl space-y-3">
                <span className="text-[11px] font-bold text-blue-300 uppercase tracking-wider block">
                  Student Academic Information
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      College / University Name
                    </label>
                    <input
                      type="text"
                      name="collegeName"
                      value={formData.collegeName}
                      onChange={handleInputChange}
                      placeholder="e.g. Delhi Technological University"
                      className={`w-full px-3 py-2 text-xs rounded-lg bg-dark-900 border ${
                        formErrors.collegeName ? 'border-rose-500' : 'border-white/10'
                      } text-white placeholder-slate-500 focus:outline-none focus:border-blue-500`}
                    />
                    {formErrors.collegeName && <p className="text-[11px] text-rose-400 mt-0.5">{formErrors.collegeName}</p>}
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Degree &amp; Branch
                    </label>
                    <input
                      type="text"
                      name="degree"
                      value={formData.degree}
                      onChange={handleInputChange}
                      placeholder="e.g. B.Tech Computer Science"
                      className={`w-full px-3 py-2 text-xs rounded-lg bg-dark-900 border ${
                        formErrors.degree ? 'border-rose-500' : 'border-white/10'
                      } text-white placeholder-slate-500 focus:outline-none focus:border-blue-500`}
                    />
                    {formErrors.degree && <p className="text-[11px] text-rose-400 mt-0.5">{formErrors.degree}</p>}
                  </div>
                </div>
              </div>
            )}

            {selectedRole === 'company' && (
              <div className="p-3.5 bg-purple-500/10 border border-purple-500/20 rounded-xl space-y-3">
                <span className="text-[11px] font-bold text-purple-300 uppercase tracking-wider block">
                  Company / Organization Profile
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Company Legal Name
                    </label>
                    <input
                      type="text"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleInputChange}
                      placeholder="e.g. CloudTech Labs"
                      className={`w-full px-3 py-2 text-xs rounded-lg bg-dark-900 border ${
                        formErrors.companyName ? 'border-rose-500' : 'border-white/10'
                      } text-white placeholder-slate-500 focus:outline-none focus:border-purple-500`}
                    />
                    {formErrors.companyName && <p className="text-[11px] text-rose-400 mt-0.5">{formErrors.companyName}</p>}
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Company Website
                    </label>
                    <input
                      type="text"
                      name="website"
                      value={formData.website}
                      onChange={handleInputChange}
                      placeholder="https://company.com"
                      className={`w-full px-3 py-2 text-xs rounded-lg bg-dark-900 border ${
                        formErrors.website ? 'border-rose-500' : 'border-white/10'
                      } text-white placeholder-slate-500 focus:outline-none focus:border-purple-500`}
                    />
                    {formErrors.website && <p className="text-[11px] text-rose-400 mt-0.5">{formErrors.website}</p>}
                  </div>
                </div>
              </div>
            )}

            {selectedRole === 'alumni' && (
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-3">
                <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider block">
                  Professional Credentials
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Current Company
                    </label>
                    <input
                      type="text"
                      name="currentCompany"
                      value={formData.currentCompany}
                      onChange={handleInputChange}
                      placeholder="e.g. Google / Microsoft"
                      className={`w-full px-3 py-2 text-xs rounded-lg bg-dark-900 border ${
                        formErrors.currentCompany ? 'border-rose-500' : 'border-white/10'
                      } text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500`}
                    />
                    {formErrors.currentCompany && <p className="text-[11px] text-rose-400 mt-0.5">{formErrors.currentCompany}</p>}
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Designation
                    </label>
                    <input
                      type="text"
                      name="designation"
                      value={formData.designation}
                      onChange={handleInputChange}
                      placeholder="e.g. Senior Software Engineer"
                      className={`w-full px-3 py-2 text-xs rounded-lg bg-dark-900 border ${
                        formErrors.designation ? 'border-rose-500' : 'border-white/10'
                      } text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500`}
                    />
                    {formErrors.designation && <p className="text-[11px] text-rose-400 mt-0.5">{formErrors.designation}</p>}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      Graduated College / Alma Mater
                    </label>
                    <input
                      type="text"
                      name="alumniCollege"
                      value={formData.alumniCollege}
                      onChange={handleInputChange}
                      placeholder="e.g. National Institute of Technology"
                      className={`w-full px-3 py-2 text-xs rounded-lg bg-dark-900 border ${
                        formErrors.alumniCollege ? 'border-rose-500' : 'border-white/10'
                      } text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500`}
                    />
                    {formErrors.alumniCollege && <p className="text-[11px] text-rose-400 mt-0.5">{formErrors.alumniCollege}</p>}
                  </div>
                </div>
              </div>
            )}

            {/* Password */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Min. 6 characters"
                    className={`w-full pl-9 pr-9 py-2 text-xs rounded-xl bg-dark-900 border ${
                      formErrors.password ? 'border-rose-500 bg-rose-500/10' : 'border-white/10'
                    } text-white placeholder-slate-500 focus:outline-none focus:border-brand-500`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {formErrors.password && <p className="text-[11px] text-rose-400 mt-1">{formErrors.password}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="Re-type password"
                    className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-dark-900 border ${
                      formErrors.confirmPassword ? 'border-rose-500 bg-rose-500/10' : 'border-white/10'
                    } text-white placeholder-slate-500 focus:outline-none focus:border-brand-500`}
                  />
                </div>
                {formErrors.confirmPassword && (
                  <p className="text-[11px] text-rose-400 mt-1">{formErrors.confirmPassword}</p>
                )}
              </div>
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-start gap-2 pt-1">
              <input
                type="checkbox"
                id="terms"
                required
                defaultChecked
                className="mt-0.5 rounded bg-dark-900 text-brand-600 focus:ring-brand-500 border-white/20"
              />
              <label htmlFor="terms" className="text-[11px] text-slate-400">
                I agree to the Career Connect college honor code and academic integrity standards.
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-xl text-white font-bold text-xs sm:text-sm bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 hover:scale-[1.02] shadow-glow-indigo transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Validating Account Details...</span>
              ) : (
                <>
                  <span>Create {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
