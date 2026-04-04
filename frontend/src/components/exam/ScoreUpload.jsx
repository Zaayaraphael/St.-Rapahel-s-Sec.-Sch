import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, getAuthConfig } from '../../config/api';

const ScoreUpload = ({ teacherMode = false, preselectedTask = null }) => {
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [scores, setScores] = useState({});
  const [selectedSession, setSelectedSession] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [studentsLoaded, setStudentsLoaded] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (teacherMode && preselectedTask) {
      const session = preselectedTask.sessionId?._id || '';
      const term = preselectedTask.termId?._id || '';
      const cls = preselectedTask.classId?._id || '';
      const subj = preselectedTask.subjectId?._id || '';
      setSelectedSession(session);
      setSelectedTerm(term);
      setSelectedClass(cls);
      setSelectedSubject(subj);
    } else {
      fetchSessions();
      fetchClasses();
      fetchSubjects();
    }
  }, [teacherMode, preselectedTask]);

  // Auto-load students in teacher mode once all IDs are set
  useEffect(() => {
    if (teacherMode && preselectedTask && selectedSession && selectedTerm && selectedClass && selectedSubject) {
      fetchStudents();
    }
  }, [selectedSession, selectedTerm, selectedClass, selectedSubject]);

  // Reset students when selections change (non-teacher mode)
  useEffect(() => {
    if (!teacherMode) {
      setStudents([]);
      setStudentsLoaded(false);
      setScores({});
    }
  }, [selectedSession, selectedTerm, selectedClass, selectedSubject]);
  const fetchSessions = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.sessions, getAuthConfig());
      setSessions(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.classes, getAuthConfig());
      setClasses(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchSubjects = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.subjects, getAuthConfig());
      setSubjects(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const fetchStudents = async () => {
    setLoadingStudents(true);
    setMessage('');
    try {
      const response = await axios.get(API_ENDPOINTS.admission.studentsByClass(selectedClass), getAuthConfig());
      const list = Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : [];
      setStudents(list);
      setStudentsLoaded(true);
      if (list.length === 0) setMessage('No students found in this class.');
      await fetchExistingScores();
    } catch (error) {
      console.error('Error fetching students:', error);
      setMessage('Error loading students: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoadingStudents(false);
    }
  };

  const fetchExistingScores = async () => {
    try {
      const endpoint = teacherMode
        ? `${API_ENDPOINTS.teacher.scores}/${selectedClass}/${selectedSubject}/${selectedTerm}/${selectedSession}`
        : API_ENDPOINTS.exam.getScores(selectedClass, selectedSubject, selectedTerm, selectedSession);

      const response = await axios.get(endpoint, getAuthConfig());
      // Backend returns { success, data: { students: [...] } }
      const list = response.data?.data?.students || response.data?.students || [];
      const existingScores = {};
      list.forEach(score => {
        existingScores[score.studentId] = {
          ca1: score.ca1 || '',
          ca2: score.ca2 || '',
          ca3: score.ca3 || '',
          exam: score.exam || ''
        };
      });
      setScores(existingScores);
    } catch (error) {
      console.error('Error fetching existing scores:', error);
      setScores({});
    }
  };

  const handleScoreChange = (studentId, field, value) => {
    if (value === '') {
      setScores(prev => ({ ...prev, [studentId]: { ...prev[studentId], [field]: '' } }));
      return;
    }
    const numValue = Number(value);
    const max = (field === 'exam') ? 70 : 10;
    if (numValue < 0) return;
    if (numValue > max) {
      setMessage(`Error: ${field.toUpperCase()} cannot exceed ${max}`);
      return;
    }
    setMessage('');
    setScores(prev => ({ ...prev, [studentId]: { ...prev[studentId], [field]: numValue } }));
  };

  const calculateTotal = (studentId) => {
    const studentScores = scores[studentId] || {};
    const ca1 = Number(studentScores.ca1) || 0;
    const ca2 = Number(studentScores.ca2) || 0;
    const ca3 = Number(studentScores.ca3) || 0;
    const exam = Number(studentScores.exam) || 0;
    return ca1 + ca2 + ca3 + exam;
  };

  const calculateGrade = (total) => {
    if (total >= 75) return 'A1';
    if (total >= 70) return 'B2';
    if (total >= 65) return 'B3';
    if (total >= 60) return 'C4';
    if (total >= 55) return 'C5';
    if (total >= 50) return 'C6';
    if (total >= 45) return 'D7';
    if (total >= 40) return 'E8';
    return 'F9';
  };

  const handleSave = async () => {
    // Validate all scores before sending
    for (const student of students) {
      const s = scores[student._id] || {};
      const ca1 = Number(s.ca1) || 0;
      const ca2 = Number(s.ca2) || 0;
      const ca3 = Number(s.ca3) || 0;
      const exam = Number(s.exam) || 0;
      const name = `${student.userId?.firstName || student.firstName} ${student.userId?.lastName || student.lastName}`;
      if (ca1 > 10) { setMessage(`Error: CA1 for ${name} exceeds 10`); return; }
      if (ca2 > 10) { setMessage(`Error: CA2 for ${name} exceeds 10`); return; }
      if (ca3 > 10) { setMessage(`Error: CA3 for ${name} exceeds 10`); return; }
      if (exam > 70) { setMessage(`Error: Exam for ${name} exceeds 70`); return; }
    }
    setLoading(true);
    try {
      const scoresData = students.map(student => ({
        studentId: student._id,
        ca1: Number(scores[student._id]?.ca1) || 0,
        ca2: Number(scores[student._id]?.ca2) || 0,
        ca3: Number(scores[student._id]?.ca3) || 0,
        exam: Number(scores[student._id]?.exam) || 0
      }));

      const endpoint = teacherMode ? API_ENDPOINTS.teacher.scores : API_ENDPOINTS.exam.scores;
      await axios.post(endpoint, {
        scores: scoresData,
        subjectId: selectedSubject,
        classId: selectedClass,
        sessionId: selectedSession,
        termId: selectedTerm,
      }, getAuthConfig());
      setMessage('Scores saved successfully');
    } catch (error) {
      setMessage('Error saving scores: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getSelectedTerms = () => {
    const session = sessions.find(s => s._id === selectedSession);
    return session?.terms || [];
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Score Upload</h2>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Selection Form - Hidden in teacher mode with preselected task */}
      {!(teacherMode && preselectedTask) && (
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Session</label>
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
              <label className="block text-sm font-medium text-gray-700">Term</label>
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
              <label className="block text-sm font-medium text-gray-700">Class</label>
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
              <label className="block text-sm font-medium text-gray-700">Subject</label>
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

          {/* Load Students Button */}
          <div className="mt-5 flex items-center gap-4">
            <button
              onClick={fetchStudents}
              disabled={!selectedSession || !selectedTerm || !selectedClass || !selectedSubject || loadingStudents}
              className="px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              {loadingStudents ? (
                <>
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Loading Students...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Load Students
                </>
              )}
            </button>
            {!selectedSession || !selectedTerm || !selectedClass || !selectedSubject ? (
              <p className="text-sm text-gray-500">Please select all fields above to load students</p>
            ) : null}
          </div>
        </div>
      )}

      {/* Scores Table */}
      {students.length > 0 && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800">Student Scores</h3>
            <p className="text-sm text-gray-500 mt-0.5">CA1, CA2, CA3 max 10 each · Exam max 70</p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full table-fixed border-collapse">
              <colgroup>
                <col className="w-10" />
                <col className="w-28" />
                <col />
                <col className="w-20" />
                <col className="w-20" />
                <col className="w-20" />
                <col className="w-20" />
                <col className="w-16" />
                <col className="w-16" />
              </colgroup>
              <thead className="bg-gray-50 border-b-2 border-gray-200">
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase">#</th>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Student ID</th>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Full Name</th>
                  <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase">CA1<br/><span className="font-normal text-gray-400">/10</span></th>
                  <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase">CA2<br/><span className="font-normal text-gray-400">/10</span></th>
                  <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase">CA3<br/><span className="font-normal text-gray-400">/10</span></th>
                  <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Exam<br/><span className="font-normal text-gray-400">/70</span></th>
                  <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Total</th>
                  <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {students.map((student, index) => {
                  const total = calculateTotal(student._id);
                  const grade = calculateGrade(total);
                  return (
                    <tr key={student._id} className="hover:bg-blue-50 transition-colors">
                      <td className="px-3 py-3.5 text-sm text-gray-500">{index + 1}</td>
                      <td className="px-3 py-3.5 text-xs font-mono text-gray-700 truncate">{student.studentId}</td>
                      <td className="px-3 py-3.5 text-sm font-medium text-gray-900 truncate">
                        {student.userId?.firstName || student.firstName} {student.userId?.middleName || ''} {student.userId?.lastName || student.lastName}
                      </td>
                      <td className="px-3 py-3.5 text-center">
                        <input type="number" min="0" max="10"
                          value={scores[student._id]?.ca1 ?? ''}
                          onChange={(e) => handleScoreChange(student._id, 'ca1', e.target.value)}
                          className="w-14 px-1 py-1.5 border border-gray-300 rounded text-center text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent" />
                      </td>
                      <td className="px-3 py-3.5 text-center">
                        <input type="number" min="0" max="10"
                          value={scores[student._id]?.ca2 ?? ''}
                          onChange={(e) => handleScoreChange(student._id, 'ca2', e.target.value)}
                          className="w-14 px-1 py-1.5 border border-gray-300 rounded text-center text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent" />
                      </td>
                      <td className="px-3 py-3.5 text-center">
                        <input type="number" min="0" max="10"
                          value={scores[student._id]?.ca3 ?? ''}
                          onChange={(e) => handleScoreChange(student._id, 'ca3', e.target.value)}
                          className="w-14 px-1 py-1.5 border border-gray-300 rounded text-center text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent" />
                      </td>
                      <td className="px-3 py-3.5 text-center">
                        <input type="number" min="0" max="70"
                          value={scores[student._id]?.exam ?? ''}
                          onChange={(e) => handleScoreChange(student._id, 'exam', e.target.value)}
                          className="w-14 px-1 py-1.5 border border-gray-300 rounded text-center text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent" />
                      </td>
                      <td className="px-3 py-3.5 text-center text-sm font-bold text-gray-900">{total}</td>
                      <td className="px-3 py-3.5 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${
                          total >= 75 ? 'bg-green-100 text-green-700' :
                          total >= 50 ? 'bg-blue-100 text-blue-700' :
                          total >= 40 ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>{grade}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Save button at the bottom */}
          <div className="px-6 py-5 border-t border-gray-100 bg-gray-50 flex justify-end">
            <button onClick={handleSave} disabled={loading}
              className="px-8 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors shadow-sm">
              {loading ? 'Saving...' : '💾 Save Scores'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScoreUpload;