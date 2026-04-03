import { useState } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../config/api';
import { LogoBadge } from './SchoolLogo';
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

const StaffLoginModal = ({ isOpen, onClose }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(API_ENDPOINTS.auth.loginStaff, { email, password });
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      showSuccess('Login successful! Redirecting...');
      setTimeout(() => {
        const role = response.data.user.role;
        if (role === 'Admin') window.location.href = '/admin/dashboard';
        else if (role === 'Admission_Officer') window.location.href = '/admission/dashboard';
        else if (role === 'Exam_Officer') window.location.href = '/exam/dashboard';
        else if (role === 'Teacher') window.location.href = '/teacher/dashboard';
      }, 1000);
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid email or password';
      setError(msg);
      showError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setEmail(''); setPassword(''); setError(''); setShowPassword(false); onClose();
  };

  if (!isOpen) return null;

  return (
    <>
    <div className="w-full min-h-screen flex items-center justify-center p-4 gb-gray-50">
      <div className="w-full max-w-6xl h-auto min-h-[600px] rounded-2xl bg-white shadow-2xl
      overflow-hidden flex flex-col lg:flex-row">

        {/* Left panel */}
        <div className="hidden lg:flex w-5/12 flex-col items-center justify-center relative overflow-hidden"
          style={{ background: 'linear-gradient(145deg, #001f4d 0%, #003080 50%, #0050b3 100%)' }}>
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #ffffff 0%, transparent 70%)', transform: 'translate(30%, -30%)' }} />
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #ffffff 0%, transparent 70%)', transform: 'translate(-30%, 30%)' }} />

          <div className="relative z-10 flex flex-col items-center px-10 text-center">
            {/* Bigger logo */}
            <div className="w-32 h-32 rounded-full bg-white/15 border-4 border-white/30 flex items-center justify-center mb-8 shadow-2xl overflow-hidden">
              <LogoBadge size="xl" />
            </div>
            <h2 className="text-2xl font-extrabold text-white leading-tight mb-3">
              Welcome Back to<br />Raphael's Academy
            </h2>
            <div className="w-12 h-0.5 bg-white/40 mb-4" />
            <p className="text-blue-200 text-sm leading-relaxed">
              Staff Portal — sign in to access<br />your dashboard
            </p>
            <div className="flex gap-2 mt-10">
              {[...Array(3)].map((_, i) => (
                <span key={i} className={`rounded-full ${i === 0 ? 'w-6 h-2 bg-white/70' : 'w-2 h-2 bg-white/30'}`} />
              ))}
            </div>
          </div>
        </div>

        {/* Right panel */}
        <div className="w-full lg:w-1/2 p-6 sm:p-8 lg:p-12 flex flex-col justify-center">
          {/* Close button */}
          <button onClick={handleClose}
            className="absolute top-5 right-5 text-gray-400 hover:text-gray-700 p-2 hover:bg-gray-100 transition-colors z-10">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* All content padded generously on both sides */}
          <div className="px-12 py-14 sm:px-16">

            {/* Mobile logo */}
            <div className="lg:hidden flex justify-center mb-8">
              <div className="w-24 h-24 rounded-full bg-blue-50 border-4 border-blue-100 flex items-center justify-center overflow-hidden">
                <LogoBadge size="lg" />
              </div>
            </div>

            {/* Title — centered */}
            <div className="mb-8 text-center">
              <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-2">Staff Login</h2>
              <p className="text-gray-500 text-base mt-2">Enter your credentials to continue</p>
              <div className="w-12 h-1 bg-blue-600 mt-4 mx-auto" />
            </div>

            <form onSubmit={handleSubmit} 
            className='space-y-6'>
              {/* Email */}
              <div className="mb-8 space-y-2">
                <label className="block text-base font-semibold text-gray-700 mb-3">
                  Email Address <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <input 
                  
                  type="email" value={email} onChange={(e) => setEmail(e.target.value)}

                    placeholder="staff@school.com" 
                    
                    required disabled={loading}

                    className="w-full px-4 py-3 border border-gray-300 rounded-lg 
                focus:ring-2 focus:ring-[#002853] focus:border-transparent 
                outline-none transition-all 
                duration-200 text-sm" />

                  <span className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 
                  pointer-events-none">

                    <svg className="w-5 h-5" fill="none" stroke="currentColor" 
                    viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" 
                      strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Password */}
              <div className="mb-12">
                <div className="flex items-center justify-between mb-3">
                  <label className="text-base font-semibold text-gray-700">
                    Password <span className="text-red-500">*</span>
                  </label>
                  <button type="button" onClick={() => setShowPassword(!showPassword)} disabled={loading}
                    className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 transition-colors font-medium">
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password" required disabled={loading}
                    className="w-full pl-5 pr-14 py-5 border border-gray-200 bg-gray-50 text-base text-gray-800
                      focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white
                      disabled:opacity-50 transition-all placeholder:text-gray-400" />
                  <span className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="mb-8 bg-red-50 border border-red-200 text-red-800 px-4 py-3 flex items-start gap-3 text-sm">
                  <svg className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  {error}
                </div>
              )}

              {/* Submit — centered, not full width */}
              <div className="flex justify-center">
                <button type="submit" disabled={loading}
                  className="px-16 py-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800
                    text-white font-bold text-lg tracking-wide
                    transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed
                    flex items-center gap-3 shadow-lg shadow-blue-600/30 min-w-[220px] justify-center">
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

            <p className="text-center text-sm text-gray-400 mt-4">
              <button type="button" onClick={() => setShowForgot(true)}
                className="text-blue-600 hover:text-blue-800 font-medium underline">
                Forgot your password?
              </button>
            </p>

            <p className="text-center text-sm text-gray-400 mt-4">
              Protected by school security protocols
            </p>
          </div>
        </div>
      </div>
    </div>

    <ForgotPasswordModal isOpen={showForgot} onClose={() => setShowForgot(false)} />
    </>
  );
};

export default StaffLoginModal;
