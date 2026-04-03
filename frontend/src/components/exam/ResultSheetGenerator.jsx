import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';

const ResultSheetGenerator = () => {
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedSession, setSelectedSession] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchSessions();
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      fetchStudents();
    }
  }, [selectedClass]);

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

  const fetchStudents = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admission.studentsByClass(selectedClass), config);
      setStudents(response.data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleGenerateResultSheet = async () => {
    if (!selectedSession || !selectedTerm || !selectedStudent) {
      setMessage('Error: Please select all required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(
        API_ENDPOINTS.exam.resultSheet(selectedStudent, selectedTerm, selectedSession),
        {
          ...config,
          responseType: 'blob'
        }
      );

      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      const student = students.find(s => s._id === selectedStudent);
      const sessionName = sessions.find(s => s._id === selectedSession)?.name || 'Session';
      const termName = getSelectedTerms().find(t => t._id === selectedTerm)?.name || 'Term';
      
      link.setAttribute('download', `Result_Sheet_${student?.studentId}_${termName}_${sessionName}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setMessage('Result Sheet generated and downloaded successfully');
    } catch (error) {
      setMessage('Error generating Result Sheet: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handlePreviewResultSheet = async () => {
    if (!selectedSession || !selectedTerm || !selectedStudent) {
      setMessage('Error: Please select all required fields');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get(
        API_ENDPOINTS.exam.resultSheet(selectedStudent, selectedTerm, selectedSession),
        {
          ...config,
          params: { preview: true },
          responseType: 'blob'
        }
      );

      // Open PDF in new tab for preview
      const url = window.URL.createObjectURL(new Blob([response.data]));
      window.open(url, '_blank');
      window.URL.revokeObjectURL(url);

      setMessage('Result Sheet preview opened in new tab');
    } catch (error) {
      setMessage('Error previewing Result Sheet: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateClassResults = async () => {
    if (!selectedSession || !selectedTerm || !selectedClass) {
      setMessage('Error: Please select session, term, and class');
      return;
    }

    setLoading(true);
    try {
      // Generate result sheets for all students in the class
      const promises = students.map(student => 
        axios.get(
          API_ENDPOINTS.exam.resultSheet(student._id, selectedTerm, selectedSession),
          {
            ...config,
            responseType: 'blob'
          }
        )
      );

      const responses = await Promise.all(promises);
      
      // Download each result sheet
      responses.forEach((response, index) => {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        
        const student = students[index];
        const sessionName = sessions.find(s => s._id === selectedSession)?.name || 'Session';
        const termName = getSelectedTerms().find(t => t._id === selectedTerm)?.name || 'Term';
        
        link.setAttribute('download', `Result_Sheet_${student.studentId}_${termName}_${sessionName}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      });

      setMessage(`Generated and downloaded ${students.length} result sheets successfully`);
    } catch (error) {
      setMessage('Error generating class results: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getSelectedTerms = () => {
    const session = sessions.find(s => s._id === selectedSession);
    return session?.terms || [];
  };

  const isFormValid = () => {
    return selectedSession && selectedTerm && selectedStudent;
  };

  const isClassFormValid = () => {
    return selectedSession && selectedTerm && selectedClass && students.length > 0;
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Result Sheet Generator</h2>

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
            <label className="block text-sm font-medium text-gray-700">Student</label>
            <select
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Select Student</option>
              {students.map((student) => (
                <option key={student._id} value={student._id}>
                  {student.studentId} - {student.firstName} {student.lastName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Individual Result Actions */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Individual Result Sheet</h3>
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handlePreviewResultSheet}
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
                Preview Result Sheet
              </>
            )}
          </button>

          <button
            onClick={handleGenerateResultSheet}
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
                Download Result Sheet
              </>
            )}
          </button>
        </div>
      </div>

      {/* Bulk Class Results */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Bulk Class Results</h3>
        <p className="text-sm text-gray-600 mb-4">
          Generate result sheets for all students in the selected class. This will download individual PDF files for each student.
        </p>
        <button
          onClick={handleGenerateClassResults}
          disabled={loading || !isClassFormValid()}
          className="w-full sm:w-auto px-6 py-3 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:bg-gray-400 flex items-center justify-center"
        >
          {loading ? (
            <span>Generating {students.length} Result Sheets...</span>
          ) : (
            <>
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Generate All Class Results ({students.length} students)
            </>
          )}
        </button>
      </div>

      {/* Result Sheet Features */}
      <div className="bg-blue-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Result Sheet Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <h4 className="font-medium mb-2">Student Information</h4>
            <ul className="space-y-1">
              <li>• Student photo and personal details</li>
              <li>• Admission number and class</li>
              <li>• Session and term information</li>
              <li>• Attendance summary with percentage</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-2">Academic Analysis</h4>
            <ul className="space-y-1">
              <li>• Complete subjects analysis table</li>
              <li>• CA1, CA2, CA3, Exam scores and totals</li>
              <li>• Grades, class averages, and positions</li>
              <li>• Teacher's remarks for each subject</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-2">Behavioral Assessment</h4>
            <ul className="space-y-1">
              <li>• Affective domain ratings (10 traits)</li>
              <li>• Psychomotor skills assessment</li>
              <li>• 0-5 rating scale for each trait</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-2">Comments & Decision</h4>
            <ul className="space-y-1">
              <li>• Form teacher's personalized comments</li>
              <li>• Auto-generated principal's comments</li>
              <li>• Promotion decision (PASS/FAIL)</li>
              <li>• Next term information and fees</li>
            </ul>
          </div>
        </div>
        <div className="mt-4 text-xs text-blue-700">
          <p><strong>Format:</strong> Portrait A4 single page with school branding and watermark</p>
          <p><strong>Footer:</strong> "Developed by Raphael Zaaya"</p>
        </div>
      </div>
    </div>
  );
};

export default ResultSheetGenerator;