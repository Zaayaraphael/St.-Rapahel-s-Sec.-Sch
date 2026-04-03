import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';

const ClassTeacherComments = () => {
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [comments, setComments] = useState({});
  const [averages, setAverages] = useState({});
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
      fetchExistingComments();
      fetchStudentAverages();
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

  const fetchExistingComments = async () => {
    try {
      const response = await axios.get(
        API_ENDPOINTS.exam.getComments(selectedClass, selectedTerm, selectedSession),
        config
      );
      const existingComments = {};
      response.data.forEach(comment => {
        existingComments[comment.studentId] = comment.comment || '';
      });
      setComments(existingComments);
    } catch (error) {
      console.error('Error fetching existing comments:', error);
      setComments({});
    }
  };

  const fetchStudentAverages = async () => {
    try {
      const studentAverages = {};
      for (const student of students) {
        try {
          const response = await axios.get(
            API_ENDPOINTS.exam.studentAverage(student._id, selectedTerm, selectedSession),
            config
          );
          studentAverages[student._id] = response.data.average || 0;
        } catch (error) {
          studentAverages[student._id] = 0;
        }
      }
      setAverages(studentAverages);
    } catch (error) {
      console.error('Error fetching student averages:', error);
    }
  };

  const handleCommentChange = (studentId, comment) => {
    setComments(prev => ({
      ...prev,
      [studentId]: comment
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const commentsData = students.map(student => ({
        studentId: student._id,
        classId: selectedClass,
        sessionId: selectedSession,
        termId: selectedTerm,
        comment: comments[student._id] || ''
      }));

      await axios.post(API_ENDPOINTS.exam.comments, { comments: commentsData }, config);
      setMessage('Comments saved successfully');
    } catch (error) {
      setMessage('Error saving comments: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getSelectedTerms = () => {
    const session = sessions.find(s => s._id === selectedSession);
    return session?.terms || [];
  };

  const getAverageColor = (average) => {
    if (average >= 75) return 'text-green-600 bg-green-50';
    if (average >= 65) return 'text-blue-600 bg-blue-50';
    if (average >= 55) return 'text-yellow-600 bg-yellow-50';
    if (average >= 40) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  const getPerformanceLevel = (average) => {
    if (average >= 75) return 'Excellent';
    if (average >= 65) return 'Very Good';
    if (average >= 55) return 'Good';
    if (average >= 40) return 'Fair';
    return 'Poor';
  };

  const getSuggestedComment = (average) => {
    if (average >= 75) return 'Excellent performance! Keep up the outstanding work.';
    if (average >= 65) return 'Very good performance. Continue to strive for excellence.';
    if (average >= 55) return 'Good performance. With more effort, you can achieve better results.';
    if (average >= 40) return 'Fair performance. Please put in more effort to improve your grades.';
    return 'Poor performance. Serious attention and extra effort are needed to improve.';
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Class Teacher Comments</h2>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Selection Form */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
        </div>
      </div>

      {/* Comments Section */}
      {students.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="flex justify-between items-center p-6 border-b">
            <h3 className="text-lg font-semibold">Student Comments</h3>
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Saving...' : 'Save Comments'}
            </button>
          </div>
          
          <div className="p-6 space-y-6">
            {students.map((student) => {
              const average = averages[student._id] || 0;
              const performanceLevel = getPerformanceLevel(average);
              const suggestedComment = getSuggestedComment(average);
              
              return (
                <div key={student._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-lg font-medium text-gray-900">
                        {student.firstName} {student.lastName}
                      </h4>
                      <p className="text-sm text-gray-600">{student.studentId}</p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${getAverageColor(average)}`}>
                      Average: {average.toFixed(1)}% ({performanceLevel})
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Class Teacher Comment
                    </label>
                    <div className="mb-2">
                      <button
                        type="button"
                        onClick={() => handleCommentChange(student._id, suggestedComment)}
                        className="text-xs text-blue-600 hover:text-blue-800 underline"
                      >
                        Use suggested comment based on performance
                      </button>
                    </div>
                    <textarea
                      value={comments[student._id] || ''}
                      onChange={(e) => handleCommentChange(student._id, e.target.value)}
                      placeholder={`Enter comment for ${student.firstName}... (Suggested: ${suggestedComment})`}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="text-xs text-gray-500">
                    <strong>Suggested comment:</strong> {suggestedComment}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassTeacherComments;