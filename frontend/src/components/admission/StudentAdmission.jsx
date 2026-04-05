import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';
import CountryStateLGASelector from '../ui/CountryStateLGASelector';

const StudentAdmission = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [credentials, setCredentials] = useState(null);
  const [geoValue, setGeoValue] = useState({ country: '', state: '', lga: '' });

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.classes, config);
      setClasses(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setLoading(true);
    setMessage('');
    setCredentials(null);

    try {
      const response = await axios.post(API_ENDPOINTS.admission.students, formData, config);
      setMessage('Student admitted successfully!');
      setCredentials(response.data.data.credentials);
      e.target.reset();
      setGeoValue({ country: '', state: '', lga: '' });
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Student Admission</h2>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Credentials Display — prominent popup after successful registration */}
      {credentials && (
        <div className="bg-green-50 border-2 border-green-400 p-6 rounded-xl shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-green-900">Student Admitted Successfully!</h3>
          </div>
          <p className="text-sm text-green-800 mb-4 font-medium">⚠️ Please copy and save these login credentials now — they will not be shown again.</p>
          <div className="bg-white border border-green-300 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-600">Student ID:</span>
              <span className="font-mono font-bold text-gray-900 text-base">{credentials.studentId}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-600">Password:</span>
              <span className="font-mono font-bold text-blue-700 text-base bg-blue-50 px-3 py-1 rounded">{credentials.password}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-600">Class:</span>
              <span className="font-medium text-gray-900">{credentials.class?.name}</span>
            </div>
          </div>
          <button onClick={() => setCredentials(null)}
            className="mt-4 text-sm text-green-700 hover:text-green-900 underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Admission Form */}
      <div className="bg-white shadow">
        <div className="bg-blue-700 px-6 py-4">
          <h3 className="text-base font-bold text-white tracking-wide">Admit New Student</h3>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-6">
          {/* Student Info */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-200">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">A</span>
              <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Student Information</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
              {[
                { label: 'First Name', name: 'firstName', required: true },
                { label: 'Middle Name', name: 'middleName', required: true },
                { label: 'Last Name', name: 'lastName', required: true },
                { label: 'Date of Birth', name: 'dateOfBirth', type: 'date' },
              ].map(({ label, name, required, type = 'text' }) => (
                <div key={name}>
                  <label className="block text-xs font-medium text-gray-600 mb-1 uppercase tracking-wide">
                    {label}{required && <span className="text-red-500 ml-0.5">*</span>}
                  </label>
                  <input type={type} name={name} required={required}
                    className="w-full max-w-sm mx-auto px-3 py-2.5 border border-gray-300 text-sm bg-white text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-gray-400 transition-colors" />
                </div>
              ))}
            </div>
            {/* Country / State / LGA */}
            <div className="mt-4">
              <CountryStateLGASelector
                value={geoValue}
                onChange={setGeoValue}
                namePrefix=""
              />
              <input type="hidden" name="countryOfOrigin" value={geoValue.country} />
              <input type="hidden" name="stateOfOrigin" value={geoValue.state} />
              <input type="hidden" name="localGovernment" value={geoValue.lga} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4 mt-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1 uppercase tracking-wide">
                  Class to be Admitted<span className="text-red-500 ml-0.5">*</span>
                </label>
                <select name="currentClassId" required
                  className="w-full px-3 py-2.5 border border-gray-300 text-sm bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-gray-400 transition-colors">
                  <option value="">Select Class</option>
                  {classes.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1 uppercase tracking-wide">Admission Session</label>
                <input type="text" name="admissionSession" placeholder="e.g., 2025/2026"
                  className="w-full max-w-sm mx-auto px-3 py-2.5 border border-gray-300 text-sm bg-white text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-gray-400 transition-colors" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1 uppercase tracking-wide">Admission Term</label>
                <select name="admissionTerm"
                  className="w-full px-3 py-2.5 border border-gray-300 text-sm bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-gray-400 transition-colors">
                  <option value="">Select Term</option>
                  <option value="First Term">First Term</option>
                  <option value="Second Term">Second Term</option>
                  <option value="Third Term">Third Term</option>
                </select>
              </div>
            </div>
          </div>

          {/* Parent Info */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-200">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">B</span>
              <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Parent / Guardian Information</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1 uppercase tracking-wide">Parent Phone Number</label>
                <input type="tel" name="parentPhoneNumber"
                  className="w-full max-w-sm mx-auto px-3 py-2.5 border border-gray-300 text-sm bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-gray-400 transition-colors" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1 uppercase tracking-wide">Parent Address</label>
                <textarea name="parentAddress" rows={2}
                  className="w-full px-3 py-2.5 border border-gray-300 text-sm bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-gray-400 transition-colors resize-none" />
              </div>
            </div>
          </div>

          {/* Account */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-4 pb-2 border-b-2 border-gray-200">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">C</span>
              <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Account & Photo</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1 uppercase tracking-wide">
                  Password<span className="text-red-500 ml-0.5">*</span>
                </label>
                <input type="password" name="password" required
                  className="w-full max-w-sm mx-auto px-3 py-2.5 border border-gray-300 text-sm bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-gray-400 transition-colors" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1 uppercase tracking-wide">Student Photo</label>
                <input type="file" name="photo" accept="image/*"
                  className="w-full text-sm text-gray-600 border border-gray-300 px-3 py-2 bg-gray-50 hover:border-blue-400 cursor-pointer transition-colors" />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-5 border-t border-gray-200">
            <button type="reset"
              className="flex items-center gap-2 px-6 py-2.5 border border-red-400 text-sm text-red-600 hover:bg-red-50 transition-colors font-medium">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Clear Form
            </button>
            <button type="submit" disabled={loading}
              className="flex items-center gap-2 px-7 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition-colors disabled:opacity-50">
              {loading ? (
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              )}
              {loading ? 'Admitting...' : 'Admit Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentAdmission;
