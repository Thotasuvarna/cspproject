import React, { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Lock,
  UserCheck,
  ArrowLeft,
  ShieldCheck,
  UserPlus,
  Mail,
  User,
  Sparkles,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import ApsrtcLogo from '../../components/ApsrtcLogo';

const AdminLoginPage = () => {
  const { login, register, demoLogin, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [registerForm, setRegisterForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    role: 'depot_manager',
  });

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const validateLogin = () => {
    const nextErrors = {};
    if (!identifier.trim()) nextErrors.identifier = 'Username or Email is required.';
    if (!password) nextErrors.password = 'Password is required.';
    else if (password.length < 6)
      nextErrors.password = 'Password must be at least 6 characters.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validateRegister = () => {
    const nextErrors = {};
    if (!registerForm.fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!registerForm.username.trim() || registerForm.username.trim().length < 3) {
      nextErrors.username = 'Username must be at least 3 characters.';
    }
    if (!registerForm.email.trim() || !/^\S+@\S+\.\S+$/.test(registerForm.email)) {
      nextErrors.email = 'Valid email address is required.';
    }
    if (!registerForm.password || registerForm.password.length < 6) {
      nextErrors.regPassword = 'Password must be at least 6 characters.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!validateLogin()) return;

    setSubmitting(true);
    try {
      await login(identifier.trim(), password);
      toast.success('Welcome! Signed in to APSRTC Depot Console.');
      navigate('/admin', { replace: true });
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        'Unable to reach server or invalid credentials. Ensure backend is running.';
      setAuthError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!validateRegister()) return;

    setSubmitting(true);
    try {
      const data = await register({
        ...registerForm,
        username: registerForm.username.trim(),
        email: registerForm.email.trim(),
      });
      toast.success(data.message || 'Account created! Redirecting to dashboard...');
      navigate('/admin', { replace: true });
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        'Could not create account. Ensure backend is running.';
      setAuthError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoAccess = async () => {
    setAuthError('');
    setSubmitting(true);
    try {
      const data = await demoLogin();
      toast.success(data.message || 'Signed in with demonstration access.');
      navigate('/admin', { replace: true });
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        'Demo login failed. Ensure backend server is running.';
      setAuthError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14213D] hover:text-[#B5121B] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Public Portal
          </Link>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 p-8">
          <div className="mb-6">
            <ApsrtcLogo />
            <div className="mt-5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B5121B]">
              <ShieldCheck className="w-4 h-4" />
              Depot Management Portal Access
            </div>
            <h1 className="text-2xl font-extrabold text-[#14213D] mt-1">
              {mode === 'login' ? 'Admin Portal Login' : 'Create Admin / User Account'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Sign in with existing credentials, create a new user account, or use instant demo access.
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrors({});
              }}
              className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-[#14213D] shadow-xs'
                  : 'text-slate-600 hover:text-[#14213D]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrors({});
              }}
              className={`py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-[#14213D] shadow-xs'
                  : 'text-slate-600 hover:text-[#14213D]'
              }`}
            >
              Register / New User
            </button>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
              {authError}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Username or Email
                </label>
                <div className="relative">
                  <UserCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="depot_admin or your email"
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B] ${
                      errors.identifier ? 'border-red-400 bg-red-50/40' : 'border-slate-300'
                    }`}
                  />
                </div>
                {errors.identifier && (
                  <p className="text-xs text-red-600 mt-1">{errors.identifier}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className={`w-full pl-10 pr-11 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B] ${
                      errors.password ? 'border-red-400 bg-red-50/40' : 'border-slate-300'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-red-600 mt-1">{errors.password}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#B5121B] hover:bg-[#8E0D14] disabled:opacity-60 text-white font-semibold text-sm shadow-md transition cursor-pointer"
              >
                {submitting ? 'Authenticating...' : 'Sign In to Dashboard'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5" noValidate>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={registerForm.fullName}
                    onChange={(e) =>
                      setRegisterForm({ ...registerForm, fullName: e.target.value })
                    }
                    placeholder="Enter your full name"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                  />
                </div>
                {errors.fullName && (
                  <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Username *
                  </label>
                  <input
                    type="text"
                    value={registerForm.username}
                    onChange={(e) =>
                      setRegisterForm({ ...registerForm, username: e.target.value })
                    }
                    placeholder="username"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                  />
                  {errors.username && (
                    <p className="text-xs text-red-600 mt-1">{errors.username}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Access Role
                  </label>
                  <select
                    value={registerForm.role}
                    onChange={(e) =>
                      setRegisterForm({ ...registerForm, role: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                  >
                    <option value="depot_manager">Depot Manager</option>
                    <option value="super_admin">Super Admin</option>
                    <option value="maintenance_officer">Maintenance Officer</option>
                    <option value="user">Standard User</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={registerForm.email}
                    onChange={(e) =>
                      setRegisterForm({ ...registerForm, email: e.target.value })
                    }
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                  />
                </div>
                {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={registerForm.password}
                    onChange={(e) =>
                      setRegisterForm({ ...registerForm, password: e.target.value })
                    }
                    placeholder="Minimum 6 characters"
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#B5121B]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.regPassword && (
                  <p className="text-xs text-red-600 mt-1">{errors.regPassword}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#B5121B] hover:bg-[#8E0D14] disabled:opacity-60 text-white font-semibold text-sm shadow-md transition inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                {submitting ? 'Creating Account...' : 'Create Account & Enter Dashboard'}
              </button>
            </form>
          )}

          {/* One-Click Demo Access for All Users */}
          <div className="mt-5 pt-5 border-t border-slate-200 space-y-3">
            <button
              type="button"
              disabled={submitting}
              onClick={handleDemoAccess}
              className="w-full py-2.5 px-4 rounded-xl bg-[#14213D] hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              Instant Demo Access (Open Admin Dashboard)
            </button>
            <p className="text-[11px] text-center text-slate-500">
              All registered users and demo staff have full access to manage buses, maintenance, routes, and complaints.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
