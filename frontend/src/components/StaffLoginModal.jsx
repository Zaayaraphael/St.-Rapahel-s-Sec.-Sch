import { useState, useEffect } from 'react';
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

  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = originalOverflow || 'unset'; };
  }, [isOpen]);

  if (!isOpen) return null;

  const inputCls = `w-full px-4 py-3.5 border border-gray-300 rounded-lg bg-gray-50 
  text-sm text-gray-800
    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white
    disabled:opacity-50 disabled:bg-gray-100 transition-all placeholder:text-gray-400`;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
        style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
        <div className="w-full max-w-[95vw] sm:max-w-3xl mx-auto bg-white 
        
        rounded-2xl shadow-2xl overflow-hidden flex max-h-[calc(100vh-4rem)]">

          {/* Left decorative panel */}
          <div className="hidden lg:flex w-5/12 flex-col items-center
           justify-center px-10 py-14 text-center"
            style={{ background: 'linear-gradient(145deg, #001f4d 0%, #003080 50%, #0050b3 100%)' }}>
            <div className="w-28 h-28 rounded-full bg-white/15 border-2
            
            border-white/30 flex items-center justify-center 
            mb-8 shadow-xl overflow-hidden">
              <LogoBadge size="2xl" />


            </div>
            <h2 className="text-2xl font-bold text-white
             leading-tight mb-3">


              Welcome Back to<br />Raphael's Academy
            </h2>


            <div className="w-10 h-0.5 bg-white/40 mb-4" />
            <p className="text-blue-200 text-sm leading-relaxed">
              Staff Portal — sign in to access<br />your dashboard
            </p>
          </div>

          {/* Right form panel */}
          <div className="w-full lg:w-7/12 flex flex-col justify-center
           px-12 sm:px-16 lg:px-28 py-14 sm:py-12 relative min-h-[560px]">
            <button onClick={handleClose}


              className="absolute top-6 right-6 w-8 h-8 flex items-center
               justify-center rounded-full text-gray-400
                hover:text-gray-600
                hover:bg-gray-100 transition-colors text-xl">
              &times;
            </button>

            {/* Mobile badge */}
            <div className="lg:hidden flex justify-center mb-12">
              <div className="w-24 h-24 rounded-full
               bg-blue-50 flex items-center justify-center overflow-hidden">
                <LogoBadge size="3xl" />
              </div>
            </div>

            {/* Header Section - Centered */}
            <div className="text-center mb-12">
              <h2 className="text-4xl sm:text-3xl 
              font-bold text-gray-900">Staff Login</h2>



              <p className="text-gray-500 text-sm mt-3"
              >Enter your credentials to continue</p>


              <div className="flex justify-center mt-5">
                <div className="w-12 h-1 bg-blue-600 rounded-full" />
              </div>
            </div>

            {/* Form Container - Centered with max width */}
            <div className='items-center justify-center flex'>

            <form onSubmit={handleSubmit} className="max-w-sm mx-auto w-full gap-8 flex flex-col">
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-3.5">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="staff@school.com" required disabled={loading}
                  className={inputCls} />
              </div>

              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <label className="text-sm font-semibold text-gray-800">
                    Password <span className="text-red-500">*</span>
                  </label>
                </div>
                <div className="relative">
                  <input type={showPassword ? 'text' : 'password'} value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter your password" required disabled={loading}
                    className={inputCls + ' pr-12'} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} disabled={loading}

                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400
                     hover:text-gray-600  p-1">
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              {/* Extra breathing space before button */}
              <div className="mt-12 flex justify-center">
                <button type="submit" disabled={loading}
                  className="inline-flex items-center justify-center px-8 py-3 bg-blue-600 text-white font-semibold text-base rounded-lg
                    min-w-[170px] max-w-[220px] w-auto transition-all disabled:opacity-50 disabled:cursor-not-allowed gap-2 shadow-md hover:shadow-lg"
                  style={{ backgroundColor: loading ? undefined : '#2563eb' }}
                  onMouseEnter={e => !loading && (e.currentTarget.style.backgroundColor = '#1d4ed8')}
                  onMouseLeave={e => !loading && (e.currentTarget.style.backgroundColor = '#2563eb')}>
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

            <div className="mt-10 text-center">
              <button type="button" onClick={() => setShowForgot(true)}
                className="text-sm text-blue-600 hover:text-blue-800 transition-colors font-medium underline">
                Forgot your password?
              </button>
            </div>

            <p className="text-center text-xs text-gray-400 mt-5">
              Protected by school security protocols
            </p>
            
          </div>
        </div>
      </div>

      <ForgotPasswordModal isOpen={showForgot} onClose={() => setShowForgot(false)} />
    </>
  );
};

export default StaffLoginModal;
