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

  const inputClass = 'w-full rounded-3xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition';

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <h2 className="text-3xl font-bold text-gray-900">Student Admission</h2>
        <p className="max-w-2xl text-sm text-gray-600">Use this form to admit new students quickly with a modern, uncluttered layout.</p>
      </div>

      {message && (
        <div className={`rounded-3xl p-4 ${message.includes('Error') ? 'bg-red-50 border-red-200 text-red-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}`}>
          {message}
        </div>
      )}

      {credentials && (
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50 shadow-sm p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold">✓</div>
              <div>
                <h3 className="text-lg font-semibold text-emerald-900">Student admitted successfully!</h3>
                <p className="text-sm text-emerald-800">Copy the login details now; they will not be shown again.</p>
              </div>
            </div>
            <button onClick={() => setCredentials(null)} className="text-sm font-semibold text-emerald-700 hover:text-emerald-900">Dismiss</button>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl bg-white border border-emerald-200 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Student ID</p>
              <p className="mt-2 font-semibold text-gray-900">{credentials.studentId}</p>
            </div>
            <div className="rounded-3xl bg-white border border-emerald-200 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Password</p>
              <p className="mt-2 font-semibold text-blue-700">{credentials.password}</p>
            </div>
            <div className="rounded-3xl bg-white border border-emerald-200 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-gray-500">Class</p>
              <p className="mt-2 font-semibold text-gray-900">{credentials.class?.name}</p>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-sky-600 to-indigo-600 px-6 py-5">
          <h3 className="text-base font-semibold text-white tracking-[0.2em]">Admit New Student</h3>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-10">
          <section className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-100 text-sky-700">A</div>
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">Student Information</p>
                <p className="text-sm text-gray-500">Essential details for admission.</p>
              </div>
            </div>

            <div className="grid gap-5 xl:grid-cols-3 lg:grid-cols-2">
              {[
                { label: 'First Name', name: 'firstName', required: true },
                { label: 'Middle Name', name: 'middleName', required: true },
                { label: 'Last Name', name: 'lastName', required: true },
                { label: 'Date of Birth', name: 'dateOfBirth', type: 'date' },
              ].map(({ label, name, required, type = 'text' }) => (
                <label key={name} className="block text-sm text-gray-700">
                  <span className="mb-2 block uppercase tracking-[0.2em] text-xs text-gray-500">{label}{required && <span className="text-red-500"> *</span>}</span>
                  <input type={type} name={name} required={required} className={inputClass} />
                </label>
              ))}
            </div>

            <div className="space-y-4">
              <CountryStateLGASelector value={geoValue} onChange={setGeoValue} namePrefix="" />
              <input type="hidden" name="countryOfOrigin" value={geoValue.country} />
              <input type="hidden" name="stateOfOrigin" value={geoValue.state} />
              <input type="hidden" name="localGovernment" value={geoValue.lga} />
            </div>

            <div className="grid gap-5 xl:grid-cols-3 lg:grid-cols-2">
              <label className="block text-sm text-gray-700">
                <span className="mb-2 block uppercase tracking-[0.2em] text-xs text-gray-500">Class to be Admitted <span className="text-red-500">*</span></span>
                <select name="currentClassId" required className={inputClass}>
                  <option value="">Select Class</option>
                  {classes.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm text-gray-700">
                <span className="mb-2 block uppercase tracking-[0.2em] text-xs text-gray-500">Admission Session</span>
                <input type="text" name="admissionSession" placeholder="e.g., 2025/2026" className={inputClass} />
              </label>
              <label className="block text-sm text-gray-700">
                <span className="mb-2 block uppercase tracking-[0.2em] text-xs text-gray-500">Admission Term</span>
                <select name="admissionTerm" className={inputClass}>
                  <option value="">Select Term</option>
                  <option value="First Term">First Term</option>
                  <option value="Second Term">Second Term</option>
                  <option value="Third Term">Third Term</option>
                </select>
              </label>
            </div>
          </section>

          <section className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-100 text-sky-700">B</div>
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">Parent / Guardian Information</p>
                <p className="text-sm text-gray-500">Contact details for the student's primary guardian.</p>
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <label className="block text-sm text-gray-700">
                <span className="mb-2 block uppercase tracking-[0.2em] text-xs text-gray-500">Parent Phone Number</span>
                <input type="tel" name="parentPhoneNumber" className={inputClass} />
              </label>
              <label className="block text-sm text-gray-700">
                <span className="mb-2 block uppercase tracking-[0.2em] text-xs text-gray-500">Parent Address</span>
                <textarea name="parentAddress" rows={2} className={`${inputClass} resize-none`} />
              </label>
            </div>
          </section>

          <section className="space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-100 text-sky-700">C</div>
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">Account & Photo</p>
                <p className="text-sm text-gray-500">Provide the student's login password and optional photo.</p>
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <label className="block text-sm text-gray-700">
                <span className="mb-2 block uppercase tracking-[0.2em] text-xs text-gray-500">Password <span className="text-red-500">*</span></span>
                <input type="password" name="password" required className={inputClass} />
              </label>
              <label className="block text-sm text-gray-700">
                <span className="mb-2 block uppercase tracking-[0.2em] text-xs text-gray-500">Student Photo</span>
                <input type="file" name="photo" accept="image/*" className="w-full rounded-3xl border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition" />
              </label>
            </div>
          </section>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pt-4 border-t border-gray-100">
            <button type="reset" className="inline-flex items-center justify-center gap-2 rounded-full border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Clear Form
            </button>
            <button type="submit" disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-7 py-3 text-sm font-semibold text-white transition hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50">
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
