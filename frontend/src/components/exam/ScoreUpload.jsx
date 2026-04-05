import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, getAuthConfig } from '../../config/api';
import Button from '../ui/Button';

const SectionCard = ({ icon, title, subtitle, children }) => (
  <div className="w-full bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
    <div className="flex flex-col items-center text-center px-6 pt-8 pb-6 border-b border-gray-100 bg-gray-50/60">
      <span className="text-4xl mb-3 leading-none">{icon}</span>
      <h3 className="text-lg font-extrabold text-gray-900 tracking-tight">{title}</h3>
      {subtitle && <p className="text-xs text-gray-500 mt-1.5 max-w-sm leading-relaxed">{subtitle}</p>}
    </div>
    <div className="px-6 sm:px-10 py-8 sm:py-10">{children}</div>
  </div>
);

const Toast = ({ msg, type }) => {
  if (!msg) return null;
  const ok = type !== 'error';
  return (
    <div className={`flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-semibold ${ok ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 ${ok ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>{ok ? '✓' : '✕'}</span>
      {msg}
    </div>
  );
};

const inputCls = `w-full max-w-sm mx-auto px-4 py-3 text-sm bg-white border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 hover:border-gray-300 transition-all duration-150`;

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
      setSelectedSession(preselectedTask.sessionId?._id || '');
      setSelectedTerm(preselectedTask.termId?._id || '');
      setSelectedClass(preselectedTask.classId?._id || '');
      setSelectedSubject(preselectedTask.subjectId?._id || '');
    } else {
      fetchSessions(); fetchClasses(); fetchSubjects();
    }
  }, [teacherMode, preselectedTask]);

  useEffect(() => {
    if (teacherMode && preselectedTask && selectedSession && selectedTerm && selectedClass && selectedSubject) {
      fetchStudents();
    }
  }, [selectedSession, selectedTerm, selectedClass, selectedSubject]);

  useEffect(() => {
    if (!teacherMode) { setStudents([]); setStudentsLoaded(false); setScores({}); }
  }, [selectedSession, selectedTerm, selectedClass, selectedSubject]);

  const fetchSessions = async () => {
    try {
      const r = await axios.get(API_ENDPOINTS.admin.sessions, getAuthConfig());
      setSessions(Array.isArray(r.data) ? r.data : Array.isArray(r.data?.data) ? r.data.data : []);
    } catch (e) { console.error(e); }
  };
  const fetchClasses = async () => {
    try {
      const r = await axios.get(API_ENDPOINTS.admin.classes, getAuthConfig());
      setClasses(Array.isArray(r.data) ? r.data : Array.isArray(r.data?.data) ? r.data.data : []);
    } catch (e) { console.error(e); }
  };
  const fetchSubjects = async () => {
    try {
      const r = await axios.get(API_ENDPOINTS.admin.subjects, getAuthConfig());
      setSubjects(Array.isArray(r.data) ? r.data : Array.isArray(r.data?.data) ? r.data.data : []);
    } catch (e) { console.error(e); }
  };

  const fetchStudents = async () => {
    setLoadingStudents(true);
    setMessage('');
    try {
      const r = await axios.get(API_ENDPOINTS.admission.studentsByClass(selectedClass), getAuthConfig());
      const list = Array.isArray(r.data) ? r.data : Array.isArray(r.data?.data) ? r.data.data : [];
      setStudents(list);
      setStudentsLoaded(true);
      if (list.length === 0) setMessage('No students found in this class.');
      await fetchExistingScores();
    } catch (error) {
      setMessage('Error loading students: ' + (error.response?.data?.message || error.message));
    } finally { setLoadingStudents(false); }
  };

  const fetchExistingScores = async () => {
    try {
      const endpoint = teacherMode
        ? `${API_ENDPOINTS.teacher.scores}/${selectedClass}/${selectedSubject}/${selectedTerm}/${selectedSession}`
        : API_ENDPOINTS.exam.getScores(selectedClass, selectedSubject, selectedTerm, selectedSession);
      const r = await axios.get(endpoint, getAuthConfig());
      const list = r.data?.data?.students || r.data?.students || [];
      const existingScores = {};
      list.forEach(score => {
        existingScores[score.studentId] = { ca1: score.ca1 || '', ca2: score.ca2 || '', ca3: score.ca3 || '', exam: score.exam || '' };
      });
      setScores(existingScores);
    } catch (e) { console.error(e); setScores({}); }
  };

  const handleScoreChange = (studentId, field, value) => {
    if (value === '') { setScores(prev => ({ ...prev, [studentId]: { ...prev[studentId], [field]: '' } })); return; }
    const numValue = Number(value);
    const max = (field === 'exam') ? 70 : 10;
    if (numValue < 0) return;
    if (numValue > max) { setMessage(`Error: ${field.toUpperCase()} cannot exceed ${max}`); return; }
    setMessage('');
    setScores(prev => ({ ...prev, [studentId]: { ...prev[studentId], [field]: numValue } }));
  };

  const calculateTotal = (studentId) => {
    const s = scores[studentId] || {};
    return (Number(s.ca1) || 0) + (Number(s.ca2) || 0) + (Number(s.ca3) || 0) + (Number(s.exam) || 0);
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
    for (const student of students) {
      const s = scores[student._id] || {};
      const name = `${student.userId?.firstName || student.firstName} ${student.userId?.lastName || student.lastName}`;
      if ((Number(s.ca1) || 0) > 10) { setMessage(`Error: CA1 for ${name} exceeds 10`); return; }
      if ((Number(s.ca2) || 0) > 10) { setMessage(`Error: CA2 for ${name} exceeds 10`); return; }
      if ((Number(s.ca3) || 0) > 10) { setMessage(`Error: CA3 for ${name} exceeds 10`); return; }
      if ((Number(s.exam) || 0) > 70) { setMessage(`Error: Exam for ${name} exceeds 70`); return; }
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
      await axios.post(endpoint, { scores: scoresData, subjectId: selectedSubject, classId: selectedClass, sessionId: selectedSession, termId: selectedTerm }, getAuthConfig());
      setMessage('Scores saved successfully');
    } catch (error) {
      setMessage('Error saving scores: ' + (error.response?.data?.message || error.message));
    } finally { setLoading(false); }
  };

  const getSelectedTerms = () => sessions.find(s => s._id === selectedSession)?.terms || [];

  return (
    <div className="w-full flex flex-col gap-8 pb-16">
      {message && <Toast msg={message} type={message.includes('Error') ? 'error' : 'success'} />}

      {!(teacherMode && preselectedTask) && (
        <SectionCard icon="⚙️" title="Select Parameters" subtitle="Choose session, term, class and subject">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { label: 'Session', value: selectedSession, onChange: setSelectedSession, options: sessions.map(s => ({ value: s._id, label: s.name })) },
              { label: 'Term', value: selectedTerm, onChange: setSelectedTerm, options: getSelectedTerms().map(t => ({ value: t._id, label: t.name })) },
              { label: 'Class', value: selectedClass, onChange: setSelectedClass, options: classes.map(c => ({ value: c._id, label: c.name })) },
              { label: 'Subject', value: selectedSubject, onChange: setSelectedSubject, options: subjects.map(s => ({ value: s._id, label: s.name })) },
            ].map(({ label, value, onChange, options }) => (
              <div key={label} className="flex flex-col gap-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{label}</label>
                <select value={value} onChange={e => onChange(e.target.value)} className={inputCls}>
                  <option value="">Select {label}</option>
                  {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-center gap-4">
            <button onClick={fetchStudents}
              disabled={!selectedSession || !selectedTerm || !selectedClass || !selectedSubject || loadingStudents}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-sm font-bold rounded-xl shadow-sm transition-all disabled:opacity-50">
              {loadingStudents ? 'Loading...' : 'Load Students'}
            </button>
            {(!selectedSession || !selectedTerm || !selectedClass || !selectedSubject) && (
              <p className="text-xs text-gray-400">Select all fields above to load students</p>
            )}
          </div>
        </SectionCard>
      )}

      {students.length > 0 && (
        <SectionCard icon="📊" title="Student Scores" subtitle="CA1, CA2, CA3 max 10 each · Exam max 70">
          <div className="overflow-x-auto rounded-2xl border border-gray-100">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">#</th>
                  <th className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">ID</th>
                  <th className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Name</th>
                  <th className="px-3 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-widest">CA1<br/><span className="font-normal text-gray-400">/10</span></th>
                  <th className="px-3 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-widest">CA2<br/><span className="font-normal text-gray-400">/10</span></th>
                  <th className="px-3 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-widest">CA3<br/><span className="font-normal text-gray-400">/10</span></th>
                  <th className="px-3 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-widest">Exam<br/><span className="font-normal text-gray-400">/70</span></th>
                  <th className="px-3 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-widest">Total</th>
                  <th className="px-3 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-widest">Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {students.map((student, index) => {
                  const total = calculateTotal(student._id);
                  const grade = calculateGrade(total);
                  return (
                    <tr key={student._id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-3 py-3.5 text-sm text-gray-500">{index + 1}</td>
                      <td className="px-3 py-3.5 text-xs font-mono text-gray-700">{student.studentId}</td>
                      <td className="px-3 py-3.5 text-sm font-semibold text-gray-800">
                        {student.userId?.firstName || student.firstName} {student.userId?.middleName || ''} {student.userId?.lastName || student.lastName}
                      </td>
                      {['ca1', 'ca2', 'ca3'].map(field => (
                        <td key={field} className="px-3 py-3.5 text-center">
                          <input type="number" min="0" max="10" value={scores[student._id]?.[field] ?? ''}
                            onChange={(e) => handleScoreChange(student._id, field, e.target.value)}
                            className="w-14 px-1 py-1.5 border border-gray-200 rounded-lg text-center text-sm focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 focus:outline-none" />
                        </td>
                      ))}
                      <td className="px-3 py-3.5 text-center">
                        <input type="number" min="0" max="70" value={scores[student._id]?.exam ?? ''}
                          onChange={(e) => handleScoreChange(student._id, 'exam', e.target.value)}
                          className="w-14 px-1 py-1.5 border border-gray-200 rounded-lg text-center text-sm focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 focus:outline-none" />
                      </td>
                      <td className="px-3 py-3.5 text-center text-sm font-bold text-gray-900">{total}</td>
                      <td className="px-3 py-3.5 text-center">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${total >= 75 ? 'bg-green-100 text-green-700' : total >= 50 ? 'bg-blue-100 text-blue-700' : total >= 40 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                          {grade}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex justify-center mt-8">
            <Button size="lg" onClick={handleSave} disabled={loading}>
              {loading ? 'Saving...' : '💾 Save Scores'}
            </Button>
          </div>
        </SectionCard>
      )}
    </div>
  );
};

export default ScoreUpload;
