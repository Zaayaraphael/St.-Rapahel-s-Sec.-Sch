import { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { API_ENDPOINTS } from '../config/api';

const inp =
  'w-full px-4 py-3.5 border border-gray-300 text-sm bg-white text-gray-800 placeholder:text-gray-500 focus:outline-none focus:border-blue-600 transition-colors';

const Section = ({ part, title, children }) => (
  <div className="bg-white border border-gray-200 mb-6">
    <div className="px-8 pt-5 pb-4 border-b border-gray-100">
      <h3 className="text-sm font-bold text-gray-800">Part {part}. {title}</h3>
    </div>
    <div className="px-8 py-6">
      {children}
    </div>
  </div>
);

const Spinner = () => (
  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
  </svg>
);

const JobApplicationModal = ({ isOpen, onClose }) => {
  const { register, handleSubmit, reset } = useForm();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState('');

  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    try {
      const fd = new FormData();
      Object.entries(data).forEach(([k, v]) => {
        if (k === 'cv') { if (v?.[0]) fd.append('cv', v[0]); }
        else fd.append(k, v);
      });
      await axios.post(API_ENDPOINTS.landing.jobApplication, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess(true);
      reset();
      setFileName('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset();
    setSuccess(false);
    setError('');
    setFileName('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/60">
      {/* The modal fills the entire viewport, scrolls internally */}
      <div className="flex-1 overflow-y-auto">
        <div className="min-h-full flex flex-col">

          {/* Header — sticky at top */}
          <div className="bg-blue-600 px-8 py-5 text-center relative flex-shrink-0">
            <h2 className="text-base font-bold text-white uppercase tracking-wider">JOB APPLICATION FORM</h2>
            <p className="text-blue-200 text-xs mt-1">Apply for a teaching or administrative position at Raphael's Academy School</p>
            <button onClick={handleClose}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-blue-200 hover:text-white p-2 hover:bg-blue-500 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Body — fills remaining space */}
          <div className="flex-1 bg-gray-100 px-12 py-8">

            {success ? (
              <div className="bg-white flex flex-col items-center justify-center py-24 text-center px-8">
                <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Application Submitted!</h3>
                <p className="text-gray-500 text-sm mb-8">Thank you. We will review your application and contact you soon.</p>
                <button onClick={handleClose}
                  className="px-8 py-2.5 border border-gray-300 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                  Close
                </button>
              </div>
            ) : (
              <>
                {/* Part A */}
                <Section part="A" title="Personal Information">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5">
                    <input className={inp} placeholder="Applicant Full Name*"
                      {...register('applicantName', { required: true })} />
                    <input className={inp} placeholder="Home Address*"
                      {...register('homeAddress')} />
                    <input className={inp} placeholder="Position Applied For*"
                      {...register('positionApplyingFor', { required: true })} />

                    <input type="number" className={inp} placeholder="Age"
                      {...register('age')} />
                    <input type="tel" className={inp} placeholder="Phone Number*"
                      {...register('phoneNumber', { required: true })} />
                    <input className={inp} placeholder="What Other Subjects can you teach? (Separate with comma)"
                      {...register('subjects')} />

                    <select className={inp} {...register('gender')}>
                      <option value="">-Select Gender-</option>
                      <option>Male</option>
                      <option>Female</option>
                    </select>
                    <select className={inp} {...register('maritalStatus')}>
                      <option value="">-Marital Status-</option>
                      <option>Single</option>
                      <option>Married</option>
                      <option>Divorced</option>
                      <option>Widowed</option>
                    </select>
                    <input className={inp} placeholder="Other Subjects*"
                      {...register('otherSubjects')} />

                    <select className={inp} {...register('state')}>
                      <option value="">-Select State-</option>
                      {['Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno','Cross River',
                        'Delta','Ebonyi','Edo','Ekiti','Enugu','FCT','Gombe','Imo','Jigawa','Kaduna','Kano',
                        'Katsina','Kebbi','Kogi','Kwara','Lagos','Nasarawa','Niger','Ogun','Ondo','Osun',
                        'Oyo','Plateau','Rivers','Sokoto','Taraba','Yobe','Zamfara'].map(s => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    <select className={inp} {...register('qualification', { required: true })}>
                      <option value="">-Educational Qualification-</option>
                      <option>SSCE / WAEC</option>
                      <option>OND / NCE</option>
                      <option>HND / B.Sc / B.Ed</option>
                      <option>M.Sc / M.Ed / MBA</option>
                      <option>Ph.D</option>
                    </select>
                    <input className={inp} placeholder="Extracurricular Activities*"
                      {...register('extracurricular')} />

                    <select className={inp} {...register('course')}>
                      <option value="">Course*</option>
                    </select>
                  </div>
                </Section>

                {/* Part B */}
                <Section part="B" title="Last Employment Information">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                    <input className={inp} placeholder="Last School of Employment"
                      {...register('lastSchool')} />
                    <input className={inp} placeholder="Reason for leaving last employment"
                      {...register('reasonLeaving')} />
                    <input className={inp} placeholder="Proprietor Name"
                      {...register('proprietorName')} />
                    <input type="tel" className={inp} placeholder="Proprietor Phone Number"
                      {...register('proprietorPhone')} />
                  </div>
                </Section>

                {/* Part C */}
                <Section part="C" title="Your Refrees">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
                    <input className={inp} placeholder="First Refree's Name"
                      {...register('referee1Name')} />
                    <input type="tel" className={inp} placeholder="First Refree's Phone Number"
                      {...register('referee1Phone')} />
                    <input className={inp} placeholder="Second Refree's Name"
                      {...register('referee2Name')} />
                    <input type="tel" className={inp} placeholder="Second Refree's Phone Number"
                      {...register('referee2Phone')} />
                  </div>
                </Section>

                {/* Part D */}
                <Section part="D" title="Documents">
                  <label className="flex items-center gap-3 px-4 py-3 border border-gray-300 bg-white cursor-pointer hover:border-blue-400 transition-colors">
                    <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                    </svg>
                    <span className="text-sm text-gray-500 truncate flex-1">
                      {fileName || 'Upload CV / Resume — PDF, DOC, or DOCX (max 5MB)*'}
                    </span>
                    <input type="file" accept=".pdf,.doc,.docx" className="hidden"
                      {...register('cv', { required: true })}
                      onChange={(e) => setFileName(e.target.files?.[0]?.name || '')} />
                  </label>
                </Section>

                {error && (
                  <div className="mb-5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
                    {error}
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-center gap-6 py-8 mt-2">
                  <button type="button" onClick={handleClose}
                    className="flex items-center gap-2 px-12 py-4 border-2 border-gray-400 text-base font-semibold text-gray-700 hover:bg-gray-200 transition-colors min-w-[160px] justify-center">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleSubmit(onSubmit)}
                    className="flex items-center gap-2 px-12 py-4 bg-blue-600 hover:bg-blue-700 text-white text-base font-semibold transition-colors disabled:opacity-50 min-w-[160px] justify-center">
                    {loading ? <Spinner /> : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                    {loading ? 'Submitting...' : 'Submit Form'}
                  </button>
                </div>
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default JobApplicationModal;
