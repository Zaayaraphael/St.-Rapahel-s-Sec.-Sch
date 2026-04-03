import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, getAuthConfig } from '../../config/api';

const AttendanceRecord = () => {
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [terms, setTerms] = useState([]);
  const [selectedSession, setSelectedSession] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSessionsAndTerms();
  }, []);

  const fetchSessionsAndTerms = async () => {
    try {
      // This would typically come from an admin endpoint, but for now we'll use mock data
      // In a real implementation, you'd fetch available sessions and terms
      setSessions([
        { _id: '1', name: '2024/2025' },
        { _id: '2', name: '2025/2026' }
      ]);
      setTerms([
        { _id: '1', name: 'First Term' },
        { _id: '2', name: 'Second Term' },
        { _id: '3', name: 'Third Term' }
      ]);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching sessions and terms:', error);
      setLoading(false);
    }
  };

  const fetchAttendanceRecord = async (sessionId, termId) => {
    if (!sessionId || !termId) return;

    try {
      setLoading(true);
      setError('');
      
      const response = await axios.get(
        API_ENDPOINTS.student.attendance(sessionId, termId),
        getAuthConfig()
      );
      
      if (response.data.success) {
        // Store as array for consistency with multiple records view
        setAttendanceRecords([response.data.data]);
      }
    } catch (error) {
      console.error('Error fetching attendance record:', error);
      if (error.response?.status === 404) {
        setError('No attendance record found for the selected session and term');
      } else {
        setError('Failed to load attendance record');
      }
      setAttendanceRecords([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSessionChange = (e) => {
    const sessionId = e.target.value;
    setSelectedSession(sessionId);
    if (sessionId && selectedTerm) {
      fetchAttendanceRecord(sessionId, selectedTerm);
    }
  };

  const handleTermChange = (e) => {
    const termId = e.target.value;
    setSelectedTerm(termId);
    if (selectedSession && termId) {
      fetchAttendanceRecord(selectedSession, termId);
    }
  };

  const getAttendanceColor = (percentage) => {
    if (percentage >= 90) return 'text-green-600 bg-green-50';
    if (percentage >= 80) return 'text-blue-600 bg-blue-50';
    if (percentage >= 70) return 'text-yellow-600 bg-yellow-50';
    if (percentage >= 60) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  const getAttendanceStatus = (percentage) => {
    if (percentage >= 90) return 'Excellent';
    if (percentage >= 80) return 'Good';
    if (percentage >= 70) return 'Fair';
    if (percentage >= 60) return 'Poor';
    return 'Very Poor';
  };

  if (loading && attendanceRecords.length === 0) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Attendance Record</h2>
        <div className="text-sm text-gray-500">
          Read-only information
        </div>
      </div>

      {/* Session and Term Selection */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Select Session and Term</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="session" className="block text-sm font-medium text-gray-700 mb-1">
              Session
            </label>
            <select
              id="session"
              value={selectedSession}
              onChange={handleSessionChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select Session</option>
              {sessions.map((session) => (
                <option key={session._id} value={session._id}>
                  {session.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="term" className="block text-sm font-medium text-gray-700 mb-1">
              Term
            </label>
            <select
              id="term"
              value={selectedTerm}
              onChange={handleTermChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select Term</option>
              {terms.map((term) => (
                <option key={term._id} value={term._id}>
                  {term.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="text-red-800">{error}</div>
        </div>
      )}

      {/* Attendance Record Display */}
      {attendanceRecords.length > 0 && (
        <div className="space-y-6">
          {attendanceRecords.map((record, index) => (
            <div key={index} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-medium text-gray-900">
                    Attendance Summary
                  </h3>
                  <div className="text-sm text-gray-600">
                    {record.session} - {record.term}
                  </div>
                </div>
              </div>

              <div className="p-6">
                {/* Student Info */}
                <div className="mb-6 pb-4 border-b border-gray-200">
                  <h4 className="text-md font-medium text-gray-900 mb-2">Student Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-600">Name:</span>
                      <p className="text-gray-900">
                        {record.student.firstName} {record.student.middleName} {record.student.lastName}
                      </p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Student ID:</span>
                      <p className="text-gray-900">{record.student.studentId}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Session/Term:</span>
                      <p className="text-gray-900">{record.session} - {record.term}</p>
                    </div>
                  </div>
                </div>

                {/* Attendance Statistics */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm font-medium text-blue-600">Days Opened</p>
                    <p className="text-2xl font-bold text-blue-900">{record.daysOpened}</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <p className="text-sm font-medium text-green-600">Days Present</p>
                    <p className="text-2xl font-bold text-green-900">{record.daysPresent}</p>
                  </div>
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <p className="text-sm font-medium text-red-600">Days Absent</p>
                    <p className="text-2xl font-bold text-red-900">{record.daysAbsent}</p>
                  </div>
                  <div className={`text-center p-4 rounded-lg ${getAttendanceColor(record.percentage)}`}>
                    <p className="text-sm font-medium">Attendance %</p>
                    <p className="text-2xl font-bold">{record.percentage?.toFixed(1)}%</p>
                  </div>
                </div>

                {/* Attendance Status */}
                <div className="mb-6">
                  <h4 className="text-md font-medium text-gray-900 mb-3">Attendance Status</h4>
                  <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${getAttendanceColor(record.percentage)}`}>
                    <span className="mr-2">●</span>
                    {getAttendanceStatus(record.percentage)}
                  </div>
                </div>

                {/* Visual Progress Bar */}
                <div className="mb-6">
                  <h4 className="text-md font-medium text-gray-900 mb-3">Attendance Progress</h4>
                  <div className="w-full bg-gray-200 rounded-full h-4">
                    <div
                      className={`h-4 rounded-full transition-all duration-500 ${
                        record.percentage >= 90 ? 'bg-green-500' :
                        record.percentage >= 80 ? 'bg-blue-500' :
                        record.percentage >= 70 ? 'bg-yellow-500' :
                        record.percentage >= 60 ? 'bg-orange-500' :
                        'bg-red-500'
                      }`}
                      style={{ width: `${Math.min(record.percentage, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-600 mt-1">
                    <span>0%</span>
                    <span>{record.percentage?.toFixed(1)}%</span>
                    <span>100%</span>
                  </div>
                </div>

                {/* Attendance Breakdown */}
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-3">Detailed Breakdown</h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Total School Days:</span>
                          <span className="font-medium">{record.daysOpened} days</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Days Attended:</span>
                          <span className="font-medium text-green-600">{record.daysPresent} days</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Days Missed:</span>
                          <span className="font-medium text-red-600">{record.daysAbsent} days</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Attendance Rate:</span>
                          <span className="font-medium">{record.percentage?.toFixed(2)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Absence Rate:</span>
                          <span className="font-medium">{(100 - record.percentage)?.toFixed(2)}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Status:</span>
                          <span className={`font-medium ${
                            record.percentage >= 80 ? 'text-green-600' : 
                            record.percentage >= 70 ? 'text-yellow-600' : 
                            'text-red-600'
                          }`}>
                            {getAttendanceStatus(record.percentage)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No Records Message */}
      {!loading && attendanceRecords.length === 0 && !error && selectedSession && selectedTerm && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <div className="text-gray-600 text-lg">No attendance record available</div>
          <p className="text-gray-500 mt-2">
            Attendance has not been recorded for the selected session and term yet.
          </p>
        </div>
      )}

      {/* Attendance Guidelines */}
      <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              Attendance Guidelines
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <ul className="list-disc list-inside space-y-1">
                <li><strong>Excellent (90%+):</strong> Outstanding attendance record</li>
                <li><strong>Good (80-89%):</strong> Good attendance with minimal absences</li>
                <li><strong>Fair (70-79%):</strong> Acceptable but needs improvement</li>
                <li><strong>Poor (60-69%):</strong> Concerning attendance pattern</li>
                <li><strong>Very Poor (&lt;60%):</strong> Requires immediate attention</li>
              </ul>
              <p className="mt-2">
                Regular attendance is crucial for academic success. If you have concerns about your attendance, 
                please speak with your class teacher or the school administration.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceRecord;