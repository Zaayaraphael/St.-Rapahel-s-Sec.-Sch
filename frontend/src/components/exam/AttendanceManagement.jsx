import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';

const AttendanceManagement = () => {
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
    fetchSessions();
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClass && selectedTerm && selectedSession) {
      fetchStudents();
      fetchExistingAttendance();
    }
  }, [selectedClass, selectedTerm, selectedSession]);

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

  const fetchExistingAttendance = async () => {
    try {
      const response = await axios.get(
        API_ENDPOINTS.exam.getAttendance(selectedClass, selectedTerm, selectedSession),
        config
      );
      const existingAttendance = {};
      let commonDaysOpened = '';
      
      response.data.forEach(att => {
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

      await axios.post(API_ENDPOINTS.exam.attendance, { attendance: attendanceData }, config);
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

      {/* Selection Form */}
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
      </div>

      {/* Attendance Table */}
      {students.length > 0 && daysOpened && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="flex justify-between items-center p-6 border-b">
            <h3 className="text-lg font-semibold">Student Attendance</h3>
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">S/N</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Days Opened</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Days Present</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Days Absent</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Percentage</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {students.map((student, index) => {
                  const daysAbsent = calculateDaysAbsent(student._id);
                  const percentage = calculatePercentage(student._id);
                  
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
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {daysOpened}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="number"
                          min="0"
                          max={daysOpened}
                          value={attendance[student._id]?.daysPresent || ''}
                          onChange={(e) => handleDaysPresentChange(student._id, e.target.value)}
                          className="w-20 px-2 py-1 border border-gray-300 rounded text-center"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {daysAbsent}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-sm font-medium ${getAttendanceColor(percentage)}`}>
                          {percentage}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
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