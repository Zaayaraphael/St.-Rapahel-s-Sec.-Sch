import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { API_ENDPOINTS } from '../config/api';
import CountryStateLGASelector from './ui/CountryStateLGASelector';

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

const Err = ({ msg }) => msg ? <p className="mt-1 text-xs text-red-600">{msg}</p> : null;

const JobApplicationModal = ({ isOpen, onClose }) => {
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState('');
  const [certName, setCertName] = useState('');
  const [geoValue, setGeoValue] = useState({ country: '', state: '', lga: '' });
  const cvRef = useRef(null);
  const certRef = useRef(null);

  const handleGeoChange = (val) => {
    setGeoValue(val);
    setValue('nationality', val.country);
    setValue('state', val.state);
    setValue('localGovernment', val.lga);
  };

  const onSubmit = async (data) => {
    // Validate CV is selected
    if (!cvRef.current?.files?.[0]) {
      setError('Please upload your CV / Resume before submitting.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const fd = new FormData();
      // Append text fields
      Object.entries(data).forEach(([k, v]) => {
        if (!['cv', 'certificate', 'nationality', 'state', 'localGovernment'].includes(k)) {
          if (v !== undefined && v !== null && v !== '') fd.append(k, v);
        }
      });
      // Append geo fields
      if (geoValue.country) fd.append('nationality', geoValue.country);
      if (geoValue.state) fd.append('state', geoValue.state);
      if (geoValue.lga) fd.append('localGovernment', geoValue.lga);
      // Append files directly from refs
      fd.append('cv', cvRef.current.files[0]);
      if (certRef.current?.files?.[0]) fd.append('certificate', certRef.current.files[0]);
      await axios.post(API_ENDPOINTS.landing.jobApplication, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSuccess(true);
      reset();
      setFileName('');
      setCertName('');
      setGeoValue({ country: '', state: '', lga: '' });
      if (cvRef.current) cvRef.current.value = '';
      if (certRef.current) certRef.current.value = '';
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors?.length) {
        setError(data.errors.map(e => e.message).join(' • '));
      } else {
        setError(data?.message || 'Failed to submit application');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset();
    setSuccess(false);
    setError('');
    setFileName('');
    setCertName('');
    setGeoValue({ country: '', state: '', lga: '' });
    if (cvRef.current) cvRef.current.value = '';
    if (certRef.current) certRef.current.value = '';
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
                <p className="text-gray-500 text-sm mb-8">Thank you for applying at Raphael's Academy School. The principal will contact you via email or text message for the next step of the application if your application meets the requirements.</p>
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
                    <div>
                      <input className={`${inp} ${errors.applicantName ? 'border-red-400' : ''}`} placeholder="Applicant Full Name*"
                        {...register('applicantName', { required: 'Full name is required' })} />
                      <Err msg={errors.applicantName?.message} />
                    </div>
                    <div>
                      <input type="email" className={`${inp} ${errors.email ? 'border-red-400' : ''}`} placeholder="Email Address*"
                        {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' } })} />
                      <Err msg={errors.email?.message} />
                    </div>
                    <div>
                      <input className={inp} placeholder="Home Address"
                        {...register('homeAddress')} />
                    </div>

                    <div>
                      <input className={`${inp} ${errors.positionApplyingFor ? 'border-red-400' : ''}`} placeholder="Position Applied For*"
                        {...register('positionApplyingFor', { required: 'Position is required' })} />
                      <Err msg={errors.positionApplyingFor?.message} />
                    </div>
                    <div>
                      <input type="number" className={`${inp} ${errors.yearsOfExperience ? 'border-red-400' : ''}`} placeholder="Years of Experience*" min="0"
                        {...register('yearsOfExperience', { required: 'Years of experience is required', min: { value: 0, message: 'Cannot be negative' } })} />
                      <Err msg={errors.yearsOfExperience?.message} />
                    </div>
                    <div>
                      <input type="number" className={inp} placeholder="Age"
                        {...register('age')} />
                    </div>

                    <div>
                      <input type="tel" className={`${inp} ${errors.phoneNumber ? 'border-red-400' : ''}`} placeholder="Phone Number*"
                        {...register('phoneNumber', { required: 'Phone number is required' })} />
                      <Err msg={errors.phoneNumber?.message} />
                    </div>
                    <div>
                      <select className={inp} {...register('gender')}>
                        <option value="">-Select Gender-</option>
                        <option>Male</option>
                        <option>Female</option>
                      </select>
                    </div>
                    <div>
                      <select className={inp} {...register('maritalStatus')}>
                        <option value="">-Marital Status-</option>
                        <option>Single</option>
                        <option>Married</option>
                        <option>Divorced</option>
                        <option>Widowed</option>
                      </select>
                    </div>

                    <div>
                      <select className={`${inp} ${errors.qualification ? 'border-red-400' : ''}`} {...register('qualification', { required: 'Qualification is required' })}>
                        <option value="">-Educational Qualification-</option>
                        <option>SSCE / WAEC</option>
                        <option>OND / NCE</option>
                        <option>HND / B.Sc / B.Ed</option>
                        <option>M.Sc / M.Ed / MBA</option>
                        <option>Ph.D</option>
                      </select>
                      <Err msg={errors.qualification?.message} />
                    </div>
                    <div>
                      <input className={inp} placeholder="Course of Study (e.g. B.Ed Mathematics)"
                        {...register('course')} />
                    </div>
                    <div>
                      <input className={inp} placeholder="Subjects Taught (separate with comma)"
                        {...register('subjects')} />
                    </div>

                    <div>
                      <input className={inp} placeholder="Extracurricular Activities"
                        {...register('extracurricular')} />
                    </div>
                  </div>
                  {/* Country / State / LGA */}
                  <div className="mt-5">
                    <CountryStateLGASelector
                      value={geoValue}
                      onChange={handleGeoChange}
                      namePrefix=""
                    />
                    {/* Register fields so they appear in react-hook-form data */}
                    <input type="hidden" {...register('nationality')} />
                    <input type="hidden" {...register('state')} />
                    <input type="hidden" {...register('localGovernment')} />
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
                  <div className="space-y-4">
                    <label className="flex items-center gap-3 px-4 py-3 border border-gray-300 bg-white cursor-pointer hover:border-blue-400 transition-colors">
                      <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                      </svg>
                      <span className="text-sm text-gray-500 truncate flex-1">
                        {fileName || 'Upload CV / Resume — PDF, DOC, or DOCX (max 5MB)*'}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className="hidden"
                        ref={cvRef}
                        onChange={(e) => setFileName(e.target.files?.[0]?.name || '')}
                      />
                    </label>
                    <Err msg={errors.cv?.message} />

                    <label className="flex items-center gap-3 px-4 py-3 border border-gray-300 bg-white cursor-pointer hover:border-blue-400 transition-colors">
                      <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span className="text-sm text-gray-500 truncate flex-1">
                        {certName || 'Upload Certificate(s) — PDF only (max 5MB, optional)'}
                      </span>
                      <input
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        ref={certRef}
                        onChange={(e) => setCertName(e.target.files?.[0]?.name || '')}
                      />
                    </label>
                  </div>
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
