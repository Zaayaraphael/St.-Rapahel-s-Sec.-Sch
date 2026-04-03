import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';

const CASheetGenerator = () => {
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedSession, setSelectedSession] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchSessions();
    fetchClasses();
    fetchSubjects();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.sessions, config);
      setSessions(response.data);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.classes, config);
      setClasses(response.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchSubjects = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.subjects, config);
      setSubjects(response.data);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const handleGenerateCASheet = async () => {
    if (!selectedSession || !selectedTerm || !selectedClass || !selectedSubject) {
      setMessage('Error: Please select all required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(
        API_ENDPOINTS.exam.caSheet(selectedClass, selectedTerm, selectedSession),
        {
          ...config,
          params: { subjectId: selectedSubject },
          responseType: 'blob'
        }
      );

      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      const className = classes.find(c => c._id === selectedClass)?.name || 'Class';
      const subjectName = subjects.find(s => s._id === selectedSubject)?.name || 'Subject';
      const sessionName = sessions.find(s => s._id === selectedSession)?.name || 'Session';
      const termName = getSelectedTerms().find(t => t._id === selectedTerm)?.name || 'Term';
      
      link.setAttribute('download', `CA_Sheet_${className}_${subjectName}_${termName}_${sessionName}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setMessage('CA Sheet generated and downloaded successfully');
    } catch (error) {
      setMessage('Error generating CA Sheet: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handlePreviewCASheet = async () => {
    if (!selectedSession || !selectedTerm || !selectedClass || !selectedSubject) {
      setMessage('Error: Please select all required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(
        API_ENDPOINTS.exam.caSheet(selectedClass, selectedTerm, selectedSession),
        {
          ...config,
          params: { subjectId: selectedSubject, preview: true },
          responseType: 'blob'
        }
      );

      // Open PDF in new tab for preview
      const url = window.URL.createObjectURL(new Blob([response.data]));
      window.open(url, '_blank');
      window.URL.revokeObjectURL(url);

      setMessage('CA Sheet preview opened in new tab');
    } catch (error) {
      setMessage('Error previewing CA Sheet: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getSelectedTerms = () => {
    const session = sessions.find(s => s._id === selectedSession);
    return session?.terms || [];
  };

  const isFormValid = () => {
    return selectedSession && selectedTerm && selectedClass && selectedSubject;
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">CA Sheet Generator</h2>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Selection Form */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Select Parameters</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Session *</label>
            <select
              value={selectedSession}
              onChange={(e) => setSelectedSession(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Select Session</option>
              {sessions.map((session) => (
                <option key={session._id} value={session._id}>{session.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Term *</label>
            <select
              value={selectedTerm}
              onChange={(e) => setSelectedTerm(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Select Term</option>
              {getSelectedTerms().map((term) => (
                <option key={term._id} value={term._id}>{term.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Class *</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Select Class</option>
              {classes.map((cls) => (
                <option key={cls._id} value={cls._id}>{cls.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Subject *</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Select Subject</option>
              {subjects.map((subject) => (
                <option key={subject._id} value={subject._id}>{subject.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Preview Section */}
      {isFormValid() && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">CA Sheet Preview</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="text-center mb-4">
              <h4 className="text-xl font-bold">ST. RAPHAEL'S SECONDARY SCHOOL, USHONGO</h4>
              <p className="text-gray-600">Continuous Assessment Sheet</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
              <div>
                <span className="font-medium">Session:</span> {sessions.find(s => s._id === selectedSession)?.name}
              </div>
              <div>
                <span className="font-medium">Term:</span> {getSelectedTerms().find(t => t._id === selectedTerm)?.name}
              </div>
              <div>
                <span className="font-medium">Class:</span> {classes.find(c => c._id === selectedClass)?.name}
              </div>
              <div>
                <span className="font-medium">Subject:</span> {subjects.find(s => s._id === selectedSubject)?.name}
              </div>
            </div>

            <div className="border border-gray-300 rounded">
              <table className="min-w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase border-r">S/N</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase border-r">ID Number</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase border-r">Names</th>
                    <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase border-r">CA1 (10)</th>
                    <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase border-r">CA2 (10)</th>
                    <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase border-r">CA3 (10)</th>
                    <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase">Exams (70)</th>
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 3, 4, 5].map((num) => (
                    <tr key={num} className="border-t">
                      <td className="px-4 py-2 border-r">{num}</td>
                      <td className="px-4 py-2 border-r">AAA/2025/{num.toString().padStart(3, '0')}</td>
                      <td className="px-4 py-2 border-r">Student Name {num}</td>
                      <td className="px-4 py-2 border-r text-center">____</td>
                      <td className="px-4 py-2 border-r text-center">____</td>
                      <td className="px-4 py-2 border-r text-center">____</td>
                      <td className="px-4 py-2 text-center">____</td>
                    </tr>
                  ))}
                  <tr className="text-gray-400 text-sm">
                    <td colSpan="7" className="px-4 py-2 text-center">... (All students in class will be listed)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handlePreviewCASheet}
            disabled={loading || !isFormValid()}
            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center"
          >
            {loading ? (
              <span>Processing...</span>
            ) : (
              <>
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                Preview CA Sheet
              </>
            )}
          </button>

          <button
            onClick={handleGenerateCASheet}
            disabled={loading || !isFormValid()}
            className="flex-1 px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 flex items-center justify-center"
          >
            {loading ? (
              <span>Generating...</span>
            ) : (
              <>
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download CA Sheet
              </>
            )}
          </button>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          <p><strong>Note:</strong> The CA Sheet will be generated as a PDF document in portrait A4 format with school branding and watermark.</p>
          <p>The sheet includes columns for S/N, ID Number, Names, CA1 (10), CA2 (10), CA3 (10), and Exams (70).</p>
        </div>
      </div>
    </div>
  );
};

export default CASheetGenerator;