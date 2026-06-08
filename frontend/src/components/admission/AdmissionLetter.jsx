import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';
import { openOrDownloadPdf } from '../../utils/printPdf';

const AdmissionLetter = () => {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [resumptionDate, setResumptionDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admission.students, config);
      setStudents(response.data.data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const buildUrl = (studentId) => {
    const base = API_ENDPOINTS.admission.letter(studentId);
    return resumptionDate ? `${base}?resumptionDate=${encodeURIComponent(resumptionDate)}` : base;
  };

  const handleGenerateAndDownloadLetter = async () => {
    if (!selectedStudent) { setMessage('Please select a student'); return; }

    setLoading(true);
    setMessage('');

    try {
      const response = await axios.get(buildUrl(selectedStudent), { ...config, responseType: 'blob' });

      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      
      // Get filename from response headers or create default
      const contentDisposition = response.headers['content-disposition'];
      let filename = 'admission-letter.pdf';
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }
      
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      setMessage('Admission letter downloaded successfully!');
    } catch (error) {
      setMessage('Error generating letter: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleViewLetter = async () => {
    if (!selectedStudent) { setMessage('Please select a student'); return; }

    setLoading(true);
    setMessage('');

    try {
      const response = await axios.get(buildUrl(selectedStudent), { ...config, responseType: 'blob' });

      // Create blob URL and open in new tab / download on mobile
      const blob = new Blob([response.data], { type: 'application/pdf' });
      openOrDownloadPdf(blob, `admission-letter-${selectedStudent}.pdf`);
      
      setMessage('Admission letter opened!');
    } catch (error) {
      setMessage('Error generating letter: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <h2 className="text-3xl font-bold text-gray-900">Admission Letter Generator</h2>
        <p className="max-w-2xl text-sm text-gray-600">Generate, view, and download personalized admission letters for students.</p>
      </div>

      {message && (
        <div className={`rounded-2xl p-5 border ${
          message.includes('Error') 
            ? 'bg-red-50 border-red-200 text-red-700' 
            : 'bg-emerald-50 border-emerald-200 text-emerald-700'
        }`}>
          {message}
        </div>
      )}

      {/* Student Selection Form */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-8 py-7 border-b border-gray-200">
          <h3 className="text-lg font-bold text-gray-900">Letter Configuration</h3>
          <p className="text-sm text-gray-600 mt-2">Select a student and set the resumption date</p>
        </div>

        <div className="px-8 py-8 space-y-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-3">Select Student *</label>
            <select
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition"
            >
              <option value="">-- Select a Student --</option>
              {students.map((student) => (
                <option key={student._id} value={student._id}>
                  {student.studentId} - {student.userId?.firstName} {student.userId?.middleName} {student.userId?.lastName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-3">Resumption Date <span className="text-gray-400 font-normal text-xs">(will appear in the letter)</span></label>
            <input
              type="date"
              value={resumptionDate}
              onChange={(e) => setResumptionDate(e.target.value)}
              className="w-full rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition"
            />
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              onClick={handleViewLetter}
              disabled={loading || !selectedStudent}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              {loading ? 'Generating...' : 'View Letter'}
            </button>
            
            <button
              onClick={handleGenerateAndDownloadLetter}
              disabled={loading || !selectedStudent}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-emerald-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 16v-4m0 0V8m0 4h4m-4 0H8" />
              </svg>
              {loading ? 'Downloading...' : 'Download Letter'}
            </button>
          </div>
        </div>
      </div>

      {/* Instructions Card */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 px-8 py-7 border-b border-gray-200">
          <h3 className="text-lg font-bold text-gray-900">How It Works</h3>
        </div>
        <div className="px-8 py-8 space-y-4 text-gray-700">
          <div className="flex gap-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 font-bold">1</div>
            <p className="text-sm">Select a student from the dropdown menu</p>
          </div>
          <div className="flex gap-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 font-bold">2</div>
            <p className="text-sm">Optionally set the resumption date</p>
          </div>
          <div className="flex gap-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 font-bold">3</div>
            <p className="text-sm">Click "View Letter" to preview in a new tab or "Download Letter" to save as PDF</p>
          </div>
          <div className="flex gap-4">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 font-bold">4</div>
            <p className="text-sm">Letters are automatically formatted for A4 printing</p>
          </div>
        </div>
      </div>

      {/* Letter Contents Info */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-100 to-teal-100 px-8 py-7 border-b border-emerald-200">
          <h3 className="text-lg font-bold text-emerald-900">Letter Contents</h3>
          <p className="text-sm text-emerald-700 mt-1">Your letter will include:</p>
        </div>
        <div className="px-8 py-8 grid gap-3 sm:grid-cols-2">
          <div className="flex gap-3 text-sm">
            <span className="text-emerald-600 font-bold">✓</span>
            <span className="text-gray-700">School logo and official letterhead</span>
          </div>
          <div className="flex gap-3 text-sm">
            <span className="text-emerald-600 font-bold">✓</span>
            <span className="text-gray-700">Student name, ID, and class</span>
          </div>
          <div className="flex gap-3 text-sm">
            <span className="text-emerald-600 font-bold">✓</span>
            <span className="text-gray-700">Session and term information</span>
          </div>
          <div className="flex gap-3 text-sm">
            <span className="text-emerald-600 font-bold">✓</span>
            <span className="text-gray-700">Resumption date details</span>
          </div>
          <div className="flex gap-3 text-sm">
            <span className="text-emerald-600 font-bold">✓</span>
            <span className="text-gray-700">Admission requirements</span>
          </div>
          <div className="flex gap-3 text-sm">
            <span className="text-emerald-600 font-bold">✓</span>
            <span className="text-gray-700">Professional formatting</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdmissionLetter;
