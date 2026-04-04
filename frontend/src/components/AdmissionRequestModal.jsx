import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import axios from 'axios';
import { API_ENDPOINTS } from '../config/api';
import DatePicker from './ui/DatePicker';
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

const AdmissionRequestModal = ({ isOpen, onClose }) => {
  const { register, handleSubmit, control, reset, setValue } = useForm();
  const [success, setSuccess] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [geoValue, setGeoValue] = useState({ country: '', state: '', lga: '' });

  const handleGeoChange = (val) => {
    setGeoValue(val);
    setValue('countryOfOrigin', val.country);
    setValue('stateOfOrigin', val.state);
    setValue('localGovernment', val.lga);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.post(API_ENDPOINTS.landing.admissionRequest, data);
      setReferenceNumber(response.data.referenceNumber);
      setSuccess(true);
      reset();
      setGeoValue({ country: '', state: '', lga: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit admission request');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    reset();
    setSuccess(false);
    setError('');
    setReferenceNumber('');
    setGeoValue({ country: '', state: '', lga: '' });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/60">
      <div className="flex-1 overflow-y-auto">
        <div className="min-h-full flex flex-col">

          {/* Header */}
          <div className="bg-blue-600 px-8 py-5 text-center relative flex-shrink-0">
            <h2 className="text-base font-bold text-white uppercase tracking-wider">ADMISSION REQUEST FORM</h2>
            <p className="text-blue-200 text-xs mt-1">Complete all sections to apply for admission at Raphael's Academy School</p>
            <button onClick={handleClose}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-blue-200 hover:text-white p-2 hover:bg-blue-500 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 bg-gray-100 px-8 py-7">

            {success ? (
              <div className="bg-white flex flex-col items-center justify-center py-24 text-center px-8">
                <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-7 h-7 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Request Submitted!</h3>
                <p className="text-gray-500 text-sm mb-2">Your reference number is:</p>
                <div className="bg-blue-50 border border-blue-200 text-blue-800 font-mono font-bold text-lg px-8 py-3 mb-6">
                  {referenceNumber}
                </div>
                <p className="text-xs text-gray-400 mb-8">Keep this number for future correspondence.</p>
                <button onClick={handleClose}
                  className="px-8 py-2.5 border border-gray-300 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                  Close
                </button>
              </div>
            ) : (
              <>
                {/* Part A — Student */}
                <Section part="A" title="Student Information">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                    <input className={inp} placeholder="Student Full Name*"
                      {...register('studentName', { required: true })} />
                    <Controller name="dateOfBirth" control={control} rules={{ required: true }}
                      render={({ field }) => (
                        <DatePicker value={field.value} onChange={field.onChange}
                          placeholder="Date of Birth*" maxDate={new Date()} />
                      )} />
                    <select className={inp} {...register('gender')}>
                      <option value="">-Select Gender-</option>
                      <option>Male</option>
                      <option>Female</option>
                    </select>

                    <select className={inp} {...register('classApplyingFor', { required: true })}>
                      <option value="">-Class Applying For-</option>
                      <option>JSS 1</option><option>JSS 2</option><option>JSS 3</option>
                      <option>SS 1</option><option>SS 2</option><option>SS 3</option>
                    </select>
                    <input className={`${inp} sm:col-span-2`} placeholder="Previous School*"
                      {...register('previousSchool', { required: true })} />
                  </div>
                </Section>

                {/* Part B — Parent */}
                <Section part="B" title="Parent / Guardian Information">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
                    <input className={`${inp} sm:col-span-2`} placeholder="Parent / Guardian Full Name*"
                      {...register('parentName', { required: true })} />
                    <select className={inp} {...register('relationship')}>
                      <option value="">-Relationship to Student-</option>
                      <option>Father</option>
                      <option>Mother</option>
                      <option>Guardian</option>
                      <option>Other</option>
                    </select>

                    <input type="tel" className={inp} placeholder="Phone Number*"
                      {...register('parentPhone', { required: true })} />
                    <input type="email" className={inp} placeholder="Email Address*"
                      {...register('parentEmail', {
                        required: true,
                        pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i }
                      })} />
                    <input className={inp} placeholder="Home Address"
                      {...register('homeAddress')} />
                  </div>
                  {/* Country of Origin / State / LGA */}
                  <div className="mt-5">
                    <CountryStateLGASelector
                      value={geoValue}
                      onChange={handleGeoChange}
                      namePrefix=""
                    />
                    <input type="hidden" {...register('countryOfOrigin')} />
                    <input type="hidden" {...register('stateOfOrigin')} />
                    <input type="hidden" {...register('localGovernment')} />
                  </div>
                </Section>

                {error && (
                  <div className="mb-5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">
                    {error}
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-center gap-5 py-4">
                  <button type="button" onClick={handleClose}
                    className="flex items-center gap-2 px-8 py-3 border border-gray-400 text-sm text-gray-700 hover:bg-gray-200 transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleSubmit(onSubmit)}
                    className="flex items-center gap-2 px-8 py-3 bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition-colors disabled:opacity-50">
                    {loading ? <Spinner /> : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                    {loading ? 'Submitting...' : 'Submit Request'}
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

export default AdmissionRequestModal;
