import { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { API_ENDPOINTS } from '../config/api';
import SchoolBadge from './SchoolBadge';
import { showSuccess, showError } from '../utils/toast';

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

  const inputCls = (hasErr) =>
    `w-full px-4 py-3.5 border rounded-lg bg-gray-50 text-sm text-gray-800
     focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent focus:bg-white
     disabled:opacity-50 transition-colors placeholder:text-gray-400
     ${hasErr ? 'border-red-400' : 'border-gray-300'}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden flex">

        {/* Left decorative panel */}
        <div className="hidden lg:flex w-5/12 flex-col items-center justify-center px-10 py-14 text-center"
          style={{ background: 'linear-gradient(145deg, #064e3b 0%, #065f46 50%, #047857 100%)' }}>
          <div className="w-24 h-24 rounded-full bg-white/15 border-2 border-white/30 flex items-center justify-center mb-8 shadow-xl">
            <SchoolBadge size="sm" />
          </div>
          <h2 className="text-2xl font-bold text-white leading-tight mb-3">
            Welcome Back to<br />Raphael's Academy
          </h2>
          <div className="w-10 h-0.5 bg-white/40 mb-4" />
          <p className="text-green-200 text-sm leading-relaxed">
            Student Portal — sign in to access<br />your results &amp; timetable
          </p>
        </div>

        {/* Right form panel */}
        <div className="w-full lg:w-7/12 flex flex-col justify-center px-8 sm:px-12 py-12 relative">
          <button onClick={handleClose}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors text-xl">
            &times;
          </button>

          {/* Mobile badge */}
          <div className="lg:hidden flex justify-center mb-8">
            <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
              <SchoolBadge size="sm" />
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Student Login</h2>
            <p className="text-gray-500 text-sm mt-1">Enter your credentials to continue</p>
            <div className="w-10 h-1 bg-green-600 mt-3 rounded-full" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Student ID <span className="text-red-500">*</span>
              </label>
              <input
                {...register('studentId', { required: 'Student ID is required' })}
                placeholder="e.g., AAA/2025/001"
                disabled={loading}
                className={inputCls(errors.studentId)}
              />
              {errors.studentId && <p className="text-xs text-red-500 mt-1">{errors.studentId.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password', { required: 'Password is required' })}
                  placeholder="Enter your password"
                  disabled={loading}
                  className={inputCls(errors.password) + ' pr-12'}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} disabled={loading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-1">
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Good spacing between last field and button */}
            <div className="pt-4 pb-5">
              <button type="submit" disabled={loading}
                className="w-full py-3.5 bg-green-600 text-white font-semibold text-base rounded-lg
                  transition-colors disabled:opacity-50 disabled:cursor-not-allowed
                  flex items-center justify-center gap-4"
                style={{ backgroundColor: loading ? undefined : '#16a34a' }}
                onMouseEnter={e => !loading && (e.currentTarget.style.backgroundColor = '#15803d')}
                onMouseLeave={e => !loading && (e.currentTarget.style.backgroundColor = '#16a34a')}>
                {loading ? (
                  <><svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>Signing in...</>
                ) : 'Sign In'}
              </button>
            </div>
          </form>

         
        </div>
      </div>
    </div>
  );
};

export default StudentLoginModal;
