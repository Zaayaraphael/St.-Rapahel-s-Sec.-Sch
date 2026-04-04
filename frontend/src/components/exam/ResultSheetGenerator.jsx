import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';
import { printPdf } from '../../utils/printPdf';

const ResultSheetGenerator = () => {
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedSession, setSelectedSession] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [principalName, setPrincipalName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => { fetchSessions(); fetchClasses(); }, []);
  useEffect(() => { if (selectedClass) fetchStudents(); }, [selectedClass]);

  const fetchSessions = async () => {
    try {
      const r = await axios.get(API_ENDPOINTS.admin.sessions, config);
      setSessions(Array.isArray(r.data) ? r.data : r.data?.data || []);
    } catch (e) { console.error(e); }
  };
  const fetchClasses = async () => {
    try {
      const r = await axios.get(API_ENDPOINTS.admin.classes, config);
      setClasses(Array.isArray(r.data) ? r.data : r.data?.data || []);
    } catch (e) { console.error(e); }
  };
  const fetchStudents = async () => {
    try {
      const r = await axios.get(API_ENDPOINTS.admission.studentsByClass(selectedClass), config);
      setStudents(Array.isArray(r.data) ? r.data : r.data?.data || []);
    } catch (e) { console.error(e); }
  };

  const handlePrintResultSheet = async () => {
    if (!selectedSession || !selectedTerm || !selectedStudent) {
      setMessage('Error: Please select all required fields'); return;
    }
    setLoading(true);
    try {
      const student = students.find(s => s._id === selectedStudent);
      const sessionName = sessions.find(s => s._id === selectedSession)?.name || 'Session';
      const termName = getSelectedTerms().find(t => t._id === selectedTerm)?.name || 'Term';
      const filename = `Result_Sheet_${student?.studentId}_${termName}_${sessionName}.pdf`;
      await printPdf(
        () => axios.get(API_ENDPOINTS.exam.resultSheet(selectedStudent, selectedTerm, selectedSession), {
          ...config, params: { principalName: principalName || undefined }, responseType: 'blob'
        }),
        filename
      );
      setMessage('');
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally { setLoading(false); }
  };

  const handlePrintClassResults = async () => {
    if (!selectedSession || !selectedTerm || !selectedClass) {
      setMessage('Error: Please select session, term, and class'); return;
    }
    setLoading(true);
    try {
      for (const student of students) {
        const sessionName = sessions.find(s => s._id === selectedSession)?.name || 'Session';
        const termName = getSelectedTerms().find(t => t._id === selectedTerm)?.name || 'Term';
        const filename = `Result_Sheet_${student.studentId}_${termName}_${sessionName}.pdf`;
        await printPdf(
          () => axios.get(API_ENDPOINTS.exam.resultSheet(student._id, selectedTerm, selectedSession), {
            ...config, params: { principalName: principalName || undefined }, responseType: 'blob'
          }),
          filename
        );
      }
      setMessage(`Printed ${students.length} result sheets`);
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally { setLoading(false); }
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
    <div className="space-y-6 justify-center">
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

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700">Principal's Name (for result sheet)</label>
          <input
            type="text"
            value={principalName}
            onChange={(e) => setPrincipalName(e.target.value)}
            placeholder="Enter principal's full name"
            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
      </div>

      {/* Individual Result Actions */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Individual Result Sheet</h3>
        <button
          onClick={handlePrintResultSheet}
          disabled={loading || !isFormValid()}
          className="w-full px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 flex
           items-center justify-center gap-2"
        >
          {loading ? 'Loading...' : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              Print Result Sheet
            </>
          )}
        </button>
      </div>

      {/* Bulk Class Results */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Bulk Class Results</h3>
        <p className="text-sm text-gray-600 mb-4">
          Print result sheets for all students in the selected class one by one.
        </p>
        <button
          onClick={handlePrintClassResults}
          disabled={loading || !isClassFormValid()}
          className="w-full sm:w-auto px-6 py-3 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
        >
          {loading ? `Loading ${students.length} sheets...` : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              Print All Class Results ({students.length} students)
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default ResultSheetGenerator;