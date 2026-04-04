import { useState } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../config/api';

const ForgotPasswordModal = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1); // 1=enter email, 2=enter OTP+new password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const reset = () => {
    setStep(1); setEmail(''); setOtp(''); setNewPassword(''); setConfirmPassword('');
    setLoading(false); setMessage(''); setError(''); setShowPassword(false);
  };

  const handleClose = () => { reset(); onClose(); };

  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setMessage('');
    try {
      const res = await axios.post(API_ENDPOINTS.auth.forgotPassword, { email });
      setMessage(res.data.message);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) { setError('Passwords do not match.'); return; }
    if (newPassword.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true); setError(''); setMessage('');
    try {
      const res = await axios.post(API_ENDPOINTS.auth.resetPassword(otp), {
        newPassword,
        confirmNewPassword: confirmPassword,
      });
      setMessage(res.data.message + ' You can now close this and log in.');
      setTimeout(handleClose, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const inputCls = `w-full px-4 py-3.5 border border-gray-300 rounded-lg text-sm bg-white
focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
transition-colors placeholder:text-gray-400`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">
              {step === 1 ? 'Forgot Password' : 'Enter OTP & New Password'}
            </h2>
            <p className="text-blue-200 text-xs mt-0.5">
              {step === 1 ? 'For staff and admin accounts only' : 'Check your email for the 6-digit OTP'}
            </p>
          </div>
          <button onClick={handleClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-blue-200 hover:text-white hover:bg-blue-500 transition text-xl">&times;</button>
        </div>

        <div className="px-8 py-8 space-y-5">
          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-2">
            {[1, 2].map((s) => (
              <div key={s} className="flex items-center gap-2 flex-1">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0
                  ${step >= s ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>{s}</div>
                <span className={`text-xs font-medium ${step >= s ? 'text-blue-600' : 'text-gray-400'}`}>
                  {s === 1 ? 'Enter Email' : 'Reset Password'}
                </span>
                {s < 2 && <div className={`flex-1 h-0.5 ${step > s ? 'bg-blue-600' : 'bg-gray-200'}`} />}
              </div>
            ))}
          </div>

          {message && (
            <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg text-sm">{message}</div>
          )}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg text-sm">{error}</div>
          )}

          {step === 1 && (
            <form onSubmit={handleRequestOTP} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Staff / Admin Email *</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="your.email@school.com" required disabled={loading}
                  className={inputCls} />
                <p className="text-xs text-gray-500 mt-1">A 6-digit OTP will be sent to this email address.</p>
              </div>
              <div className="pt-3">
              <button type="submit" disabled={loading}
                className="w-full py-3.5 bg-blue-600 text-white font-semibold rounded-lg disabled:bg-gray-400 transition-colors flex items-center justify-center gap-2"
                style={{ backgroundColor: loading ? undefined : '#2563eb' }}
                onMouseEnter={e => !loading && (e.currentTarget.style.backgroundColor = '#1d4ed8')}
                onMouseLeave={e => !loading && (e.currentTarget.style.backgroundColor = '#2563eb')}>
                {loading ? <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Sending OTP...</> : '📧 Send OTP to Email'}
              </button>
              </div>
              <p className="text-center text-xs text-gray-500">
                Already have an OTP?{' '}
                <button type="button" onClick={() => setStep(2)} className="text-blue-600 underline">Enter it here</button>
              </p>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">6-Digit OTP *</label>
                <input type="text" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter the 6-digit code from your email" required disabled={loading}
                  maxLength={6} className={`${inputCls} text-center text-2xl tracking-widest font-bold`} />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-semibold text-gray-700">New Password *</label>
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="text-xs text-blue-600 hover:text-blue-800">{showPassword ? 'Hide' : 'Show'}</button>
                </div>
                <input type={showPassword ? 'text' : 'password'} value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  placeholder="Min. 6 characters" required disabled={loading} className={inputCls} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm Password *</label>
                <input type={showPassword ? 'text' : 'password'} value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password" required disabled={loading} className={inputCls} />
                {newPassword && confirmPassword && newPassword !== confirmPassword && (
                  <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                )}
              </div>
              <div className="pt-3">
              <button type="submit" disabled={loading}
                className="w-full py-3.5 bg-blue-600 text-white font-semibold rounded-lg disabled:bg-gray-400 transition-colors flex items-center justify-center gap-2"
                style={{ backgroundColor: loading ? undefined : '#2563eb' }}
                onMouseEnter={e => !loading && (e.currentTarget.style.backgroundColor = '#1d4ed8')}
                onMouseLeave={e => !loading && (e.currentTarget.style.backgroundColor = '#2563eb')}>
                {loading ? <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Resetting...</> : '🔐 Reset Password'}
              </button>
              </div>
              <button type="button" onClick={() => { setStep(1); setError(''); setMessage(''); }}
                className="w-full py-2 text-sm text-gray-500 hover:text-gray-700 underline">← Back to email entry</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordModal;
