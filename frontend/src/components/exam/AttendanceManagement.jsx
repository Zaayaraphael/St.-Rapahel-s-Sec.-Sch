import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, getAuthConfig } from '../../config/api';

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
      fetchSessions();
      fetchClasses();
    }
  }, [teacherMode, preselectedTask]);

  // Auto-load students in teacher mode
  useEffect(() => {
    if (teacherMode && preselectedTask && selectedSession && selectedTerm && selectedClass) {
      fetchStudents();
    }
  }, [selectedSession, selectedTerm, selectedClass]);

  // Reset in non-teacher mode
  useEffect(() => {
    if (!teacherMode) {
      setStudents([]);
      setAttendance({});
    }
  }, [selectedClass, selectedTerm, selectedSession]);

  const fetchSessions = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.sessions, config);
      setSessions(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.classes, config);
      setClasses(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchStudents = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admission.studentsByClass(selectedClass), config);
      const list = Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : [];
      setStudents(list);
      if (list.length > 0) await fetchExistingAttendance();
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const fetchExistingAttendance = async () => {
    try {
      const response = await axios.get(
        API_ENDPOINTS.exam.getAttendance(selectedClass, selectedTerm, selectedSession),
        config
      );
      const existingAttendance = {};
      let commonDaysOpened = '';
      
      const list = response.data?.data?.students || response.data?.students || [];
      list.forEach(att => {
        existingAttendance[att.studentId] = {
          daysPresent: att.daysPresent || '',
          daysOpened: att.daysOpened || ''
        };
        if (!commonDaysOpened && att.daysOpened) {
          commonDaysOpened = att.daysOpened;
        }
      });
      
      setAttendance(existingAttendance);
      setDaysOpened(commonDaysOpened);
    } catch (error) {
      console.error('Error fetching existing attendance:', error);
      setAttendance({});
    }
  };

  const handleDaysOpenedChange = (value) => {
    setDaysOpened(value);
    // Update all students' daysOpened when the global value changes
    const updatedAttendance = {};
    students.forEach(student => {
      updatedAttendance[student._id] = {
        ...attendance[student._id],
        daysOpened: Number(value) || 0
      };
    });
    setAttendance(prev => ({ ...prev, ...updatedAttendance }));
  };

  const handleDaysPresentChange = (studentId, value) => {
    setAttendance(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        daysPresent: Number(value) || 0,
        daysOpened: Number(daysOpened) || 0
      }
    }));
  };

  const calculateDaysAbsent = (studentId) => {
    const studentAttendance = attendance[studentId] || {};
    const opened = Number(studentAttendance.daysOpened) || Number(daysOpened) || 0;
    const present = Number(studentAttendance.daysPresent) || 0;
    return Math.max(0, opened - present);
  };

  const calculatePercentage = (studentId) => {
    const studentAttendance = attendance[studentId] || {};
    const opened = Number(studentAttendance.daysOpened) || Number(daysOpened) || 0;
    const present = Number(studentAttendance.daysPresent) || 0;
    if (opened === 0) return 0;
    return ((present / opened) * 100).toFixed(1);
  };

  const handleSave = async () => {
    if (!daysOpened || Number(daysOpened) <= 0) {
      setMessage('Error: Please enter valid days school opened');
      return;
    }

    setLoading(true);
    try {
      const attendanceData = students.map(student => ({
        studentId: student._id,
        classId: selectedClass,
        sessionId: selectedSession,
        termId: selectedTerm,
        daysOpened: Number(daysOpened),
        daysPresent: Number(attendance[student._id]?.daysPresent) || 0
      }));

      await axios.post(teacherMode ? API_ENDPOINTS.teacher.attendance : API_ENDPOINTS.exam.attendance, { 
        attendance: attendanceData,
        classId: selectedClass,
        sessionId: selectedSession,
        termId: selectedTerm,
        daysOpened: Number(daysOpened),
      }, config);
      setMessage('Attendance saved successfully');
    } catch (error) {
      setMessage('Error saving attendance: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getSelectedTerms = () => {
    const session = sessions.find(s => s._id === selectedSession);
    return session?.terms || [];
  };

  const getAttendanceColor = (percentage) => {
    if (percentage >= 90) return 'text-green-600 bg-green-50';
    if (percentage >= 80) return 'text-blue-600 bg-blue-50';
    if (percentage >= 70) return 'text-yellow-600 bg-yellow-50';
    if (percentage >= 60) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Attendance Management</h2>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Selection Form - Hidden in teacher mode */}
      {!(teacherMode && preselectedTask) && (
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
            <label className="block text-sm font-medium text-gray-700">Days School Opened *</label>
            <input
              type="number"
              min="1"
              value={daysOpened}
              onChange={(e) => handleDaysOpenedChange(e.target.value)}
              placeholder="e.g., 65"
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
        </div>

        {/* Load Students Button */}
        <div className="mt-5 flex items-center gap-4">
          <button
            onClick={fetchStudents}
            disabled={!selectedSession || !selectedTerm || !selectedClass}
            className="px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Load Students
          </button>
          {(!selectedSession || !selectedTerm || !selectedClass) && (
            <p className="text-sm text-gray-500">Select session, term and class to load students</p>
          )}
        </div>
      </div>
      )}

      {/* Attendance Table */}
      {students.length > 0 && daysOpened && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800">Student Attendance</h3>
            <p className="text-sm text-gray-500 mt-0.5">Days school opened: <strong>{daysOpened}</strong></p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full table-fixed border-collapse">
              <colgroup>
                <col className="w-10" />
                <col className="w-28" />
                <col />
                <col className="w-24" />
                <col className="w-24" />
                <col className="w-24" />
                <col className="w-24" />
              </colgroup>
              <thead className="bg-gray-50 border-b-2 border-gray-200">
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase">#</th>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Student ID</th>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Full Name</th>
                  <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Days<br/><span className="font-normal text-gray-400">Opened</span></th>
                  <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Days<br/><span className="font-normal text-gray-400">Present</span></th>
                  <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Days<br/><span className="font-normal text-gray-400">Absent</span></th>
                  <th className="px-3 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Attend.<br/><span className="font-normal text-gray-400">%</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {students.map((student, index) => {
                  const daysAbsent = calculateDaysAbsent(student._id);
                  const percentage = calculatePercentage(student._id);
                  return (
                    <tr key={student._id} className="hover:bg-blue-50 transition-colors">
                      <td className="px-3 py-3.5 text-sm text-gray-500">{index + 1}</td>
                      <td className="px-3 py-3.5 text-xs font-mono text-gray-700 truncate">{student.studentId}</td>
                      <td className="px-3 py-3.5 text-sm font-medium text-gray-900 truncate">
                        {student.userId?.firstName || student.firstName} {student.userId?.lastName || student.lastName}
                      </td>
                      <td className="px-3 py-3.5 text-center text-sm font-medium text-gray-700">{daysOpened}</td>
                      <td className="px-3 py-3.5 text-center">
                        <input type="number" min="0" max={daysOpened}
                          value={attendance[student._id]?.daysPresent ?? ''}
                          onChange={(e) => handleDaysPresentChange(student._id, e.target.value)}
                          className="w-16 px-1 py-1.5 border border-gray-300 rounded text-center text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent" />
                      </td>
                      <td className="px-3 py-3.5 text-center text-sm font-medium text-gray-700">{daysAbsent}</td>
                      <td className="px-3 py-3.5 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${getAttendanceColor(percentage)}`}>
                          {percentage}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-5 border-t border-gray-100 bg-gray-50 flex justify-end">
            <button onClick={handleSave} disabled={loading}
              className="px-8 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors shadow-sm">
              {loading ? 'Saving...' : '💾 Save Attendance'}
            </button>
          </div>
        </div>
      )}

      {/* Attendance Summary */}
      {students.length > 0 && daysOpened && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Attendance Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{students.length}</div>
              <div className="text-sm text-blue-800">Total Students</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{daysOpened}</div>
              <div className="text-sm text-green-800">Days Opened</div>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">
                {students.filter(s => calculatePercentage(s._id) >= 75).length}
              </div>
              <div className="text-sm text-yellow-800">Good Attendance (≥75%)</div>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-red-600">
                {students.filter(s => calculatePercentage(s._id) < 60).length}
              </div>
              <div className="text-sm text-red-800">Poor Attendance (&lt;60%)</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceManagement;