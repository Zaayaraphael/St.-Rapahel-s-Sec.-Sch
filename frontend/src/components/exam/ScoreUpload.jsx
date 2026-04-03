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
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (teacherMode && preselectedTask) {
      // Pre-populate from task
      setSelectedSession(preselectedTask.sessionId?._id || '');
      setSelectedTerm(preselectedTask.termId?._id || '');
      setSelectedClass(preselectedTask.classId?._id || '');
      setSelectedSubject(preselectedTask.subjectId?._id || '');
    } else {
      fetchSessions();
      fetchClasses();
      fetchSubjects();
    }
  }, [teacherMode, preselectedTask]);

  useEffect(() => {
    if (selectedClass && selectedSubject && selectedTerm && selectedSession) {
      fetchStudents();
      fetchExistingScores();
    }
  }, [selectedClass, selectedSubject, selectedTerm, selectedSession]);

  const fetchSessions = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.sessions, getAuthConfig());
      setSessions(response.data);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.classes, getAuthConfig());
      setClasses(response.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchSubjects = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.subjects, getAuthConfig());
      setSubjects(response.data);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const fetchStudents = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admission.studentsByClass(selectedClass), getAuthConfig());
      setStudents(response.data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const fetchExistingScores = async () => {
    try {
      const endpoint = teacherMode 
        ? `${API_ENDPOINTS.teacher.scores}/${selectedClass}/${selectedSubject}/${selectedTerm}/${selectedSession}`
        : API_ENDPOINTS.exam.getScores(selectedClass, selectedSubject, selectedTerm, selectedSession);
      
      const response = await axios.get(endpoint, getAuthConfig());
      const existingScores = {};
      response.data.forEach(score => {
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
    const numValue = value === '' ? '' : Number(value);
    setScores(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: numValue
      }
    }));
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
    setLoading(true);
    try {
      const scoresData = students.map(student => ({
        studentId: student._id,
        subjectId: selectedSubject,
        classId: selectedClass,
        sessionId: selectedSession,
        termId: selectedTerm,
        ca1: Number(scores[student._id]?.ca1) || 0,
        ca2: Number(scores[student._id]?.ca2) || 0,
        ca3: Number(scores[student._id]?.ca3) || 0,
        exam: Number(scores[student._id]?.exam) || 0
      }));

      const endpoint = teacherMode ? API_ENDPOINTS.teacher.scores : API_ENDPOINTS.exam.scores;
      await axios.post(endpoint, { scores: scoresData }, getAuthConfig());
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
        </div>
      )}

      {/* Scores Table */}
      {students.length > 0 && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="flex justify-between items-center p-6 border-b">
            <h3 className="text-lg font-semibold">Student Scores</h3>
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Saving...' : 'Save Scores'}
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">S/N</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">CA1 (10)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">CA2 (10)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">CA3 (10)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Exam (70)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Grade</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {students.map((student, index) => {
                  const total = calculateTotal(student._id);
                  const grade = calculateGrade(total);
                  return (
                    <tr key={student._id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {index + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {student.studentId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {student.firstName} {student.lastName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={scores[student._id]?.ca1 || ''}
                          onChange={(e) => handleScoreChange(student._id, 'ca1', e.target.value)}
                          className="w-16 px-2 py-1 border border-gray-300 rounded text-center"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={scores[student._id]?.ca2 || ''}
                          onChange={(e) => handleScoreChange(student._id, 'ca2', e.target.value)}
                          className="w-16 px-2 py-1 border border-gray-300 rounded text-center"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="number"
                          min="0"
                          max="10"
                          value={scores[student._id]?.ca3 || ''}
                          onChange={(e) => handleScoreChange(student._id, 'ca3', e.target.value)}
                          className="w-16 px-2 py-1 border border-gray-300 rounded text-center"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="number"
                          min="0"
                          max="70"
                          value={scores[student._id]?.exam || ''}
                          onChange={(e) => handleScoreChange(student._id, 'exam', e.target.value)}
                          className="w-16 px-2 py-1 border border-gray-300 rounded text-center"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {total}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {grade}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScoreUpload;