import { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { API_ENDPOINTS } from '../config/api';

const JobApplicationModal = ({ isOpen, onClose }) => {
  const { register, handleSubmit, formState: { errors }, reset } = useForm();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    
    try {
      const formData = new FormData();
      formData.append('applicantName', data.applicantName);
      formData.append('email', data.email);
      formData.append('phoneNumber', data.phoneNumber);
      formData.append('qualification', data.qualification);
      formData.append('positionApplyingFor', data.positionApplyingFor);
      formData.append('yearsOfExperience', data.yearsOfExperience);
      
      if (data.cv && data.cv[0]) {
        formData.append('cv', data.cv[0]);
      }

      await axios.post(API_ENDPOINTS.landing.jobApplication, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      setSuccess(true);
      reset();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit job application');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset();
    setSuccess(false);
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg p-8 max-w-2xl w-full mx-4 my-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Job Application</h2>
          <button
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            &times;
          </button>
        </div>

        {success ? (
          <div className="text-center py-8">
            <div className="text-green-600 text-5xl mb-4">✓</div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              Application Submitted Successfully!
            </h3>
            <p className="text-gray-600 mb-6">
              Thank you for your interest. We will review your application and contact you soon.
            </p>
            <button
              onClick={handleClose}
              className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 mb-2">Full Name *</label>
                <input
                  type="text"
                  {...register('applicantName', { required: 'Name is required' })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.applicantName && (
                  <p className="text-red-500 text-sm mt-1">{errors.applicantName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-gray-700 mb-2">Email *</label>
                <input
                  type="email"
                  {...register('email', { required: 'Email is required' })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-gray-700 mb-2">Phone Number *</label>
                <input
                  type="tel"
                  {...register('phoneNumber', { required: 'Phone number is required' })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.phoneNumber && (
                  <p className="text-red-500 text-sm mt-1">{errors.phoneNumber.message}</p>
                )}
              </div>

              <div>
                <label className="block text-gray-700 mb-2">Qualification *</label>
                <input
                  type="text"
                  {...register('qualification', { required: 'Qualification is required' })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., B.Ed, M.Sc"
                />
                {errors.qualification && (
                  <p className="text-red-500 text-sm mt-1">{errors.qualification.message}</p>
                )}
              </div>

              <div>
                <label className="block text-gray-700 mb-2">Position Applying For *</label>
                <input
                  type="text"
                  {...register('positionApplyingFor', { required: 'Position is required' })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Mathematics Teacher"
                />
                {errors.positionApplyingFor && (
                  <p className="text-red-500 text-sm mt-1">{errors.positionApplyingFor.message}</p>
                )}
              </div>

              <div>
                <label className="block text-gray-700 mb-2">Years of Experience *</label>
                <input
                  type="number"
                  {...register('yearsOfExperience', { 
                    required: 'Years of experience is required',
                    min: { value: 0, message: 'Must be 0 or greater' }
                  })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.yearsOfExperience && (
                  <p className="text-red-500 text-sm mt-1">{errors.yearsOfExperience.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-gray-700 mb-2">Upload CV *</label>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                {...register('cv', { required: 'CV is required' })}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-sm text-gray-500 mt-1">Accepted formats: PDF, DOC, DOCX</p>
              {errors.cv && (
                <p className="text-red-500 text-sm mt-1">{errors.cv.message}</p>
              )}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                {error}
              </div>
            )}

            <div className="flex gap-4">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-md hover:bg-gray-400 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition disabled:bg-blue-300"
              >
                {loading ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default JobApplicationModal;
