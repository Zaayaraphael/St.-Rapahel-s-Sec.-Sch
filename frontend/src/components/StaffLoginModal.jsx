import { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { API_ENDPOINTS } from '../config/api';
import SchoolBadge from './SchoolBadge';
import LoadingSpinner from './LoadingSpinner';
import { showSuccess, showError } from '../utils/toast';
import { faEye, faEyeSlash, FaSpinner } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Swal from 'sweetalert2';

const StaffLoginModal = ({ isOpen, onClose }) => {
  //const { register, handleSubmit, formState: { errors }, reset } = useForm();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);



  const handleSubmit = async (data) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post(API_ENDPOINTS.auth.loginStaff, data);
      
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      showSuccess('Login successful! Redirecting...');
      
      setTimeout(() => {
        const role = response.data.user.role;
        if (role === 'Admin') {
          window.location.href = '/admin/dashboard';
        } else if (role === 'Admission_Officer') {
          window.location.href = '/admission/dashboard';
        } else if (role === 'Exam_Officer') {
          window.location.href = '/exam/dashboard';
        } else if (role === 'Teacher') {
          window.location.href = '/teacher/dashboard';
        }
      }, 1000);

      //show success message after login

      Alert.fire({
        title : 'Success!',
        text: response.data.message || 'Login successful!',
        icon: 'success',
        timer: 1500,
      })
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Invalid email or password';
      setError(errorMessage);
      showError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset();
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    
    <div className='w-full min-h-screen flex items-center justify-center
    p-4 bg-gray-100'>
      <div className='w-full max-w-6xl h-auto min-h-[600px] rounded-2xl bg-white
      shadow-2xl overflow-hidden flex flex-col lg:flex-row'>

        {/* left side - hidden on mobile, visible on large screens */}
        <div className='hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#002853] to-[#004080]
        p-8 items-center justify-center'>
          <div className='text-center text-white max-w-md'>

            <h2 className='text-3xl font-bold mb-4'>
              Welcome Back to <br />SPSS
            </h2>
            <div className='w-20 h-1 bg-white-40 mx-auto mb-6'></div>

          </div>

        </div>


        {/* Right side - login form */}
        <div className='w-full lg:w-1/2 p-6 sm:p-8 lg:p-12 flex flex-col justify-center'>
        {/*title */}
        <div className='text-center mb-8'>
          <h2 className='text-2xl sm:text-3xl font-bold text-[#002853] mb-2'>Sign In as Staff</h2>
          <p className='text-gray-800 text-sm'>Welcome Back! please sign in to accesss your dashboard</p>

        </div>

        {/*login form */}
        <form onSubmit={handleSubmit}
        className='space-y-6'>

          {/* email field */}

          <div className='space-y-2'>
            <label className='block text-sm font-medium text-gray-800'>
              Email Address <span className='text-red-500'>*</span>
            </label>
            <input type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder='Enter your email address'
            className='w-full px-4 py-3 border-gray-400 rounded-lg focus:ring-2 focus:ring-[#002853]
            focus:border-transparent outline-none transition-all duration-200 text-sm' 
            required
            disabled={loading}/>

          </div>

          {/* password field */}

          <div className='space-y-2'>
            <label className='block text-sm font-medium text-gray-800'>
              Password <span className='text-red-500'>*</span>
            </label>
            <div className='relative'>
              <input type={showPassword ? "text" : "password"}
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              placeholder='Enter your password'
              className='w-full px-4 py-3 border-gray-400 rounded-lg focus:ring-2 focus:ring-[#002853]
              focus:border-transparent outline-none transition-all duration-200 text-sm'
              required
              disabled={loading}/>

              <button
              type='button'
              onClick={() => setPassword(!showPassword)}
              className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-700 hover:text-gray-900
              transition-colors'
              disabled={loading}
              >
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className='w-5 h-5' />
                

              </button>
            </div>

          </div>

          {/* Login button */}
          <button type="submit"
          disabled={loading}
          className={`w-full py-3 px-4 rounded-lg font-medium text-white transition-all flex items-center justify-center gap-2 ${
            loading
            ? 'bg-gray-400 cusor-not-allowed'
            : 'bg-[#002853] hover:bg-[#003d6b] active:bg-[#002040] shadow-lg hover:shadow-xl'
          }`}
          >
            {loading && <FontAwesomeIcon icon={FaSpinner} className="animate-spin" />}
            {loading ? "Logging In..." : "Log in"}

          </button>

        </form>
        </div>

      </div>

    </div>
  );
  
};

export default StaffLoginModal;
