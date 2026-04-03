import { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { API_ENDPOINTS } from '../config/api';
import SchoolBadge from './SchoolBadge';
import { showSuccess, showError } from '../utils/toast';
import ForgotPasswordModal from './ForgotPasswordModal';

const EyeIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

const EyeOffIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
  </svg>
);

const StudentLoginModal = ({ isOpen, onClose }) => {
  const { register, handleSubmit, formState: { errors }, reset } = useForm();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgot, setShowForgot] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(API_ENDPOINTS.auth.loginStudent, data);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      showSuccess('Login successful! Redirecting...');
      setTimeout(() => { window.location.href = '/student/dashboard'; }, 1000);
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid Student ID or password';
      setError(msg);
      showError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => { reset(); setError(''); setShowPassword(false); onClose(); };

  if (!isOpen) return null;

  return (
    <>
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-4xl bg-white shadow-2xl overflow-hidden flex min-h-[520px]">

        {/* Left panel */}
        <div className="hidden lg:flex w-5/12 flex-col items-center justify-center relative overflow-hidden"
          style={{ background: 'linear-gradient(145deg, #064e3b 0%, #065f46 50%, #047857 100%)' }}>
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #ffffff 0%, transparent 70%)', transform: 'translate(30%, -30%)' }} />
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #ffffff 0%, transparent 70%)', transform: 'translate(-30%, 30%)' }} />

          <div className="relative z-10 flex flex-col items-center px-10 text-center">
            <div className="w-20 h-20 rounded-full bg-white/15 border-2 border-white/30 flex items-center justify-center mb-8 shadow-xl">
              <SchoolBadge size="sm" />
            </div>
            <h2 className="text-2xl font-extrabold text-white leading-tight mb-3">
              Welcome Back to<br />Raphael's Academy
            </h2>
            <div className="w-12 h-0.5 bg-white/40 mb-4" />
            <p className="text-green-200 text-sm leading-relaxed">
              Student Portal — sign in to access<br />your results & timetable
            </p>
            <div className="flex gap-2 mt-10">
              {[...Array(3)].map((_, i) => (
                <span key={i} className={`rounded-full ${i === 0 ? 'w-6 h-2 bg-white/70' : 'w-2 h-2 bg-white/30'}`} />
              ))}
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div className="w-full lg:w-7/12 flex flex-col justify-center px-10 py-12 relative">
          <button onClick={handleClose}
            className="absolute top-5 right-5 text-gray-400 hover:text-gray-700 p-2 hover:bg-gray-100 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Mobile logo */}
          <div className="lg:hidden flex justify-center mb-8">
            <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
              <SchoolBadge size="sm" />
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Student Login</h2>
            <p className="text-gray-500 text-sm mt-2">Enter your credentials to continue</p>
            <div className="w-10 h-1 bg-green-600 mt-3" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Student ID */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Student ID <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                  </svg>
                </span>
                <input
                  {...register('studentId', { required: 'Student ID is required' })}
                  placeholder="e.g., AAA/2025/001"
                  disabled={loading}
                  className={`w-full pl-12 pr-4 py-4 border bg-gray-50 text-sm text-gray-800
                    focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent focus:bg-white
                    disabled:opacity-50 transition-all placeholder:text-gray-400
                    ${errors.studentId ? 'border-red-400' : 'border-gray-200'}`}
                />
              </div>
              {errors.studentId && <p className="text-xs text-red-500 mt-1">{errors.studentId.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password', { required: 'Password is required' })}
                  placeholder="Enter your password"
                  disabled={loading}
                  className={`w-full pl-12 pr-14 py-4 border bg-gray-50 text-sm text-gray-800
                    focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent focus:bg-white
                    disabled:opacity-50 transition-all placeholder:text-gray-400
                    ${errors.password ? 'border-red-400' : 'border-gray-200'}`}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} disabled={loading}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 flex items-start gap-3 text-sm">
                <svg className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            <div className="pt-2">
              <button type="submit" disabled={loading}
                className="w-full py-4 px-6 bg-green-600 hover:bg-green-700 active:bg-green-800
                  text-white font-bold text-base tracking-wide
                  transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed
                  flex items-center justify-center gap-3 shadow-lg shadow-green-600/30">
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </>
                )}
              </button>
            </div>
          </form>

          <p className="text-center text-sm mt-4">
            <button type="button" onClick={() => setShowForgot(true)}
              className="text-green-600 hover:text-green-800 font-medium underline">
              Forgot your password?
            </button>
          </p>

          <p className="text-center text-xs text-gray-400 mt-4">
            Protected by school security protocols
          </p>
        </div>
      </div>
    </div>

    <ForgotPasswordModal isOpen={showForgot} onClose={() => setShowForgot(false)} />
    </>
  );
};

export default StudentLoginModal;
