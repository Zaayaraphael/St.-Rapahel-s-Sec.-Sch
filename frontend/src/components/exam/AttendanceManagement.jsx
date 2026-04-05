import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';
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

const AttendanceManagement = ({ teacherMode = false, preselectedTask = null }) => {
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [daysOpened, setDaysOpened] = useState('');
  const [selectedSession, setSelectedSession] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    if (teacherMode && preselectedTask) {
      setSelectedSession(preselectedTask.sessionId?._id || '');
      setSelectedTerm(preselectedTask.termId?._id || '');
      setSelectedClass(preselectedTask.classId?._id || '');
    } else {
      fetchSessions(); fetchClasses();
    }
  }, [teacherMode, preselectedTask]);

  useEffect(() => {
    if (teacherMode && preselectedTask && selectedSession && selectedTerm && selectedClass) {
      fetchStudents();
    }
  }, [selectedSession, selectedTerm, selectedClass]);

  useEffect(() => {
    if (!teacherMode) { setStudents([]); setAttendance({}); }
  }, [selectedClass, selectedTerm, selectedSession]);

  const fetchSessions = async () => {
    try {
      const r = await axios.get(API_ENDPOINTS.admin.sessions, config);
      setSessions(Array.isArray(r.data) ? r.data : Array.isArray(r.data?.data) ? r.data.data : []);
    } catch (e) { console.error(e); }
  };
  const fetchClasses = async () => {
    try {
      const r = await axios.get(API_ENDPOINTS.admin.classes, config);
      setClasses(Array.isArray(r.data) ? r.data : Array.isArray(r.data?.data) ? r.data.data : []);
    } catch (e) { console.error(e); }
  };

  const fetchStudents = async () => {
    try {
      const r = await axios.get(API_ENDPOINTS.admission.studentsByClass(selectedClass), config);
      const list = Array.isArray(r.data) ? r.data : Array.isArray(r.data?.data) ? r.data.data : [];
      setStudents(list);
      if (list.length > 0) await fetchExistingAttendance();
    } catch (e) { console.error(e); }
  };

  const fetchExistingAttendance = async () => {
    try {
      const r = await axios.get(API_ENDPOINTS.exam.getAttendance(selectedClass, selectedTerm, selectedSession), config);
      const existingAttendance = {};
      let commonDaysOpened = '';
      const list = r.data?.data?.students || r.data?.students || [];
      list.forEach(att => {
        existingAttendance[att.studentId] = { daysPresent: att.daysPresent || '', daysOpened: att.daysOpened || '' };
        if (!commonDaysOpened && att.daysOpened) commonDaysOpened = att.daysOpened;
      });
      setAttendance(existingAttendance);
      setDaysOpened(commonDaysOpened);
    } catch (e) { console.error(e); setAttendance({}); }
  };

  const handleDaysOpenedChange = (value) => {
    setDaysOpened(value);
    const updatedAttendance = {};
    students.forEach(student => {
      updatedAttendance[student._id] = { ...attendance[student._id], daysOpened: Number(value) || 0 };
    });
    setAttendance(prev => ({ ...prev, ...updatedAttendance }));
  };

  const handleDaysPresentChange = (studentId, value) => {
    setAttendance(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], daysPresent: Number(value) || 0, daysOpened: Number(daysOpened) || 0 }
    }));
  };

  const calculateDaysAbsent = (studentId) => {
    const a = attendance[studentId] || {};
    return Math.max(0, (Number(a.daysOpened) || Number(daysOpened) || 0) - (Number(a.daysPresent) || 0));
  };

  const calculatePercentage = (studentId) => {
    const a = attendance[studentId] || {};
    const opened = Number(a.daysOpened) || Number(daysOpened) || 0;
    const present = Number(a.daysPresent) || 0;
    if (opened === 0) return 0;
    return ((present / opened) * 100).toFixed(1);
  };

  const handleSave = async () => {
    if (!daysOpened || Number(daysOpened) <= 0) { setMessage('Error: Please enter valid days school opened'); return; }
    setLoading(true);
    try {
      const attendanceData = students.map(student => ({
        studentId: student._id, classId: selectedClass, sessionId: selectedSession, termId: selectedTerm,
        daysOpened: Number(daysOpened), daysPresent: Number(attendance[student._id]?.daysPresent) || 0
      }));
      await axios.post(teacherMode ? API_ENDPOINTS.teacher.attendance : API_ENDPOINTS.exam.attendance, {
        attendance: attendanceData, classId: selectedClass, sessionId: selectedSession, termId: selectedTerm, daysOpened: Number(daysOpened),
      }, config);
      setMessage('Attendance saved successfully');
    } catch (error) {
      setMessage('Error saving attendance: ' + (error.response?.data?.message || error.message));
    } finally { setLoading(false); }
  };

  const getSelectedTerms = () => sessions.find(s => s._id === selectedSession)?.terms || [];

  const getAttendanceColor = (percentage) => {
    if (percentage >= 90) return 'bg-green-100 text-green-700';
    if (percentage >= 80) return 'bg-blue-100 text-blue-700';
    if (percentage >= 70) return 'bg-yellow-100 text-yellow-700';
    if (percentage >= 60) return 'bg-orange-100 text-orange-700';
    return 'bg-red-100 text-red-700';
  };

  return (
    <div className="w-full flex flex-col gap-8 pb-16">
      {message && <Toast msg={message} type={message.includes('Error') ? 'error' : 'success'} />}

      {!(teacherMode && preselectedTask) && (
        <SectionCard icon="📅" title="Select Parameters" subtitle="Choose session, term, class and days opened">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Session</label>
              <select value={selectedSession} onChange={e => setSelectedSession(e.target.value)} className={inputCls}>
                <option value="">Select Session</option>
                {sessions.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Term</label>
              <select value={selectedTerm} onChange={e => setSelectedTerm(e.target.value)} className={inputCls}>
                <option value="">Select Term</option>
                {getSelectedTerms().map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Class</label>
              <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className={inputCls}>
                <option value="">Select Class</option>
                {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Days School Opened <span className="text-red-500">*</span></label>
              <input type="number" min="1" value={daysOpened} onChange={e => handleDaysOpenedChange(e.target.value)} placeholder="e.g., 65" className={inputCls} />
            </div>
          </div>
          <div className="mt-6 flex items-center gap-4">
            <Button size="lg" onClick={fetchStudents} disabled={!selectedSession || !selectedTerm || !selectedClass}>
              Load Students
            </Button>
            {(!selectedSession || !selectedTerm || !selectedClass) && (
              <p className="text-xs text-gray-400">Select session, term and class first</p>
            )}
          </div>
        </SectionCard>
      )}

      {students.length > 0 && daysOpened && (
        <SectionCard icon="📊" title="Student Attendance" subtitle={`Days school opened: ${daysOpened}`}>
          <div className="overflow-x-auto rounded-2xl border border-gray-100">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">#</th>
                  <th className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">ID</th>
                  <th className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Name</th>
                  <th className="px-3 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-widest">Opened</th>
                  <th className="px-3 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-widest">Present</th>
                  <th className="px-3 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-widest">Absent</th>
                  <th className="px-3 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-widest">%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {students.map((student, index) => {
                  const daysAbsent = calculateDaysAbsent(student._id);
                  const percentage = calculatePercentage(student._id);
                  return (
                    <tr key={student._id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-3 py-3.5 text-sm text-gray-500">{index + 1}</td>
                      <td className="px-3 py-3.5 text-xs font-mono text-gray-700">{student.studentId}</td>
                      <td className="px-3 py-3.5 text-sm font-semibold text-gray-800">
                        {student.userId?.firstName || student.firstName} {student.userId?.lastName || student.lastName}
                      </td>
                      <td className="px-3 py-3.5 text-center text-sm font-semibold text-gray-700">{daysOpened}</td>
                      <td className="px-3 py-3.5 text-center">
                        <input type="number" min="0" max={daysOpened} value={attendance[student._id]?.daysPresent ?? ''}
                          onChange={e => handleDaysPresentChange(student._id, e.target.value)}
                          className="w-16 px-1 py-1.5 border border-gray-200 rounded-lg text-center text-sm focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 focus:outline-none" />
                      </td>
                      <td className="px-3 py-3.5 text-center text-sm font-semibold text-gray-700">{daysAbsent}</td>
                      <td className="px-3 py-3.5 text-center">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${getAttendanceColor(percentage)}`}>
                          {percentage}%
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
              {loading ? 'Saving...' : '💾 Save Attendance'}
            </Button>
          </div>
        </SectionCard>
      )}

      {students.length > 0 && daysOpened && (
        <SectionCard icon="📈" title="Attendance Summary" subtitle="Overview of class attendance">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {[
              { label: 'Total Students', value: students.length, color: 'text-blue-600', bg: 'bg-blue-50' },
              { label: 'Days Opened', value: daysOpened, color: 'text-green-600', bg: 'bg-green-50' },
              { label: 'Good Attendance (≥75%)', value: students.filter(s => calculatePercentage(s._id) >= 75).length, color: 'text-yellow-600', bg: 'bg-yellow-50' },
              { label: 'Poor Attendance (<60%)', value: students.filter(s => calculatePercentage(s._id) < 60).length, color: 'text-red-600', bg: 'bg-red-50' },
            ].map(({ label, value, color, bg }) => (
              <div key={label} className={`flex flex-col items-center text-center p-5 ${bg} rounded-2xl border border-gray-100`}>
                <p className={`text-3xl font-extrabold ${color}`}>{value}</p>
                <p className="text-xs text-gray-600 font-semibold mt-1">{label}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </div>
  );
};

export default AttendanceManagement;
