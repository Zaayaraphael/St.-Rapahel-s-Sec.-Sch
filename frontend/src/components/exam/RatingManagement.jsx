import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, getAuthConfig } from '../../config/api';

const RatingManagement = ({ teacherMode = false, preselectedTask = null }) => {
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [ratings, setRatings] = useState({});
  const [selectedSession, setSelectedSession] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const ratingTraits = [
    { key: 'honesty', label: 'Honesty' },
    { key: 'neatness', label: 'Neatness' },
    { key: 'punctuality', label: 'Punctuality' },
    { key: 'reliability', label: 'Reliability' },
    { key: 'cooperation', label: 'Cooperation' },
    { key: 'games', label: 'Games' },
    { key: 'creativity', label: 'Creativity' },
    { key: 'handwriting', label: 'Handwriting' },
    { key: 'verbalFluency', label: 'Verbal Fluency' },
    { key: 'perceptualAbility', label: 'Perceptual Ability' }
  ];

  useEffect(() => {
    if (teacherMode && preselectedTask) {
      // Pre-populate from task
      setSelectedSession(preselectedTask.sessionId?._id || '');
      setSelectedTerm(preselectedTask.termId?._id || '');
      setSelectedClass(preselectedTask.classId?._id || '');
    } else {
      fetchSessions();
      fetchClasses();
    }
  }, [teacherMode, preselectedTask]);

  useEffect(() => {
    if (selectedClass && selectedTerm && selectedSession) {
      fetchStudents();
      fetchExistingRatings();
    }
  }, [selectedClass, selectedTerm, selectedSession]);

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

  const fetchStudents = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admission.studentsByClass(selectedClass), getAuthConfig());
      setStudents(response.data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const fetchExistingRatings = async () => {
    try {
      const endpoint = teacherMode 
        ? `${API_ENDPOINTS.teacher.ratings}/${selectedClass}/${selectedTerm}/${selectedSession}`
        : API_ENDPOINTS.exam.getRatings(selectedClass, selectedTerm, selectedSession);
      
      const response = await axios.get(endpoint, getAuthConfig());
      const existingRatings = {};
      response.data.forEach(rating => {
        existingRatings[rating.studentId] = {
          honesty: rating.honesty || 0,
          neatness: rating.neatness || 0,
          punctuality: rating.punctuality || 0,
          reliability: rating.reliability || 0,
          cooperation: rating.cooperation || 0,
          games: rating.games || 0,
          creativity: rating.creativity || 0,
          handwriting: rating.handwriting || 0,
          verbalFluency: rating.verbalFluency || 0,
          perceptualAbility: rating.perceptualAbility || 0
        };
      });
      setRatings(existingRatings);
    } catch (error) {
      console.error('Error fetching existing ratings:', error);
      setRatings({});
    }
  };

  const handleRatingChange = (studentId, trait, value) => {
    const numValue = Math.max(0, Math.min(5, Number(value)));
    setRatings(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [trait]: numValue
      }
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const ratingsData = students.map(student => ({
        studentId: student._id,
        classId: selectedClass,
        sessionId: selectedSession,
        termId: selectedTerm,
        ...ratings[student._id]
      }));

      const endpoint = teacherMode ? API_ENDPOINTS.teacher.ratings : API_ENDPOINTS.exam.ratings;
      await axios.post(endpoint, { ratings: ratingsData }, getAuthConfig());
      setMessage('Ratings saved successfully');
    } catch (error) {
      setMessage('Error saving ratings: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getSelectedTerms = () => {
    const session = sessions.find(s => s._id === selectedSession);
    return session?.terms || [];
  };

  const getRatingColor = (value) => {
    if (value >= 4) return 'text-green-600';
    if (value >= 3) return 'text-yellow-600';
    if (value >= 2) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Rating Management</h2>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Selection Form - Hidden in teacher mode with preselected task */}
      {!(teacherMode && preselectedTask) && (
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
      )}

      {/* Rating Scale Info */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h3 className="text-sm font-medium text-blue-900 mb-2">Rating Scale:</h3>
        <div className="text-sm text-blue-800">
          <span className="font-medium">5 - Excellent</span> | 
          <span className="font-medium"> 4 - Very Good</span> | 
          <span className="font-medium"> 3 - Good</span> | 
          <span className="font-medium"> 2 - Fair</span> | 
          <span className="font-medium"> 1 - Poor</span> | 
          <span className="font-medium"> 0 - Not Assessed</span>
        </div>
      </div>

      {/* Ratings Table */}
      {students.length > 0 && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="flex justify-between items-center p-6 border-b">
            <h3 className="text-lg font-semibold">Student Ratings</h3>
            <button
              onClick={handleSave}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
            >
              {loading ? 'Saving...' : 'Save Ratings'}
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase sticky left-0 bg-gray-50">
                    Student
                  </th>
                  {ratingTraits.map((trait) => (
                    <th key={trait.key} className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                      {trait.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {students.map((student) => (
                  <tr key={student._id}>
                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900 sticky left-0 bg-white">
                      <div>
                        <div>{student.firstName} {student.lastName}</div>
                        <div className="text-xs text-gray-500">{student.studentId}</div>
                      </div>
                    </td>
                    {ratingTraits.map((trait) => (
                      <td key={trait.key} className="px-3 py-4 whitespace-nowrap text-center">
                        <select
                          value={ratings[student._id]?.[trait.key] || 0}
                          onChange={(e) => handleRatingChange(student._id, trait.key, e.target.value)}
                          className={`w-16 px-2 py-1 border border-gray-300 rounded text-center ${getRatingColor(ratings[student._id]?.[trait.key] || 0)}`}
                        >
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                          <option value={2}>2</option>
                          <option value={3}>3</option>
                          <option value={4}>4</option>
                          <option value={5}>5</option>
                        </select>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default RatingManagement;