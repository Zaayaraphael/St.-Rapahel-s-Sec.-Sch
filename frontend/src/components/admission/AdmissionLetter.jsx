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
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Admission Letter Generator</h2>

      {message && (
        <div className={`p-4 rounded-md ${
          message.includes('Error') 
            ? 'bg-red-100 text-red-700' 
            : 'bg-green-100 text-green-700'
        }`}>
          {message}
        </div>
      )}

      {/* Student Selection */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Student</label>
            <select
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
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
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Resumption Date <span className="text-gray-400 font-normal">(will appear bold in the letter)</span>
            </label>
            <input
              type="date"
              value={resumptionDate}
              onChange={(e) => setResumptionDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div className="flex gap-4">
            <button
              onClick={handleViewLetter}
              disabled={loading || !selectedStudent}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition"
            >
              {loading ? 'Generating...' : 'View Letter'}
            </button>
            
            <button
              onClick={handleGenerateAndDownloadLetter}
              disabled={loading || !selectedStudent}
              className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 transition"
            >
              {loading ? 'Generating...' : 'Download Letter'}
            </button>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Instructions</h3>
        <div className="space-y-2 text-gray-700">
          <p>• Select a student from the dropdown menu above</p>
          <p>• Click "View Letter" to preview the admission letter in a new tab</p>
          <p>• Click "Download Letter" to save the admission letter as a PDF file</p>
          <p>• The letter includes all required admission details and school branding</p>
          <p>• Letters are formatted for A4 printing with portrait orientation</p>
        </div>
      </div>

      {/* Information Card */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-2">Admission Letter Contents</h3>
        <div className="text-blue-800 space-y-1">
          <p>✓ School logo and official letterhead</p>
          <p>✓ Student name, ID, class, session, and term</p>
          <p>✓ Admission requirements and guidelines</p>
          <p>✓ Resumption date information</p>
          <p>✓ Principal's signature and school stamp</p>
          <p>✓ Professional A4 portrait format</p>
        </div>
      </div>
    </div>
  );
};

export default AdmissionLetter;
