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
      setSelectedSession(preselectedTask.sessionId?._id || '');
      setSelectedTerm(preselectedTask.termId?._id || '');
      setSelectedClass(preselectedTask.classId?._id || '');
    } else {
      fetchSessions();
      fetchClasses();
    }
  }, [teacherMode, preselectedTask]);

  // Auto-load students in teacher mode once all IDs are set
  useEffect(() => {
    if (teacherMode && preselectedTask && selectedSession && selectedTerm && selectedClass) {
      fetchStudents();
    }
  }, [selectedSession, selectedTerm, selectedClass]);

  // Reset students when selections change (non-teacher mode)
  useEffect(() => {
    if (!teacherMode) {
      setStudents([]);
      setRatings({});
    }
  }, [selectedClass, selectedTerm, selectedSession]);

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

  const fetchStudents = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admission.studentsByClass(selectedClass), getAuthConfig());
      const list = Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : [];
      setStudents(list);
      if (list.length > 0) await fetchExistingRatings();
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
      const list = response.data?.data?.students || response.data?.students || [];
      list.forEach(rating => {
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
    const numValue = Math.max(0, Math.min(5, parseInt(value, 10) || 0));
    setRatings(prev => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || {}),
        [trait]: numValue,
      },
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
      await axios.post(endpoint, { 
        ratings: ratingsData,
        classId: selectedClass,
        sessionId: selectedSession,
        termId: selectedTerm,
      }, getAuthConfig());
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
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800">Student Ratings</h3>
            <p className="text-sm text-gray-500 mt-0.5">Rate each trait from 0 (Not Assessed) to 5 (Excellent)</p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full table-fixed border-collapse">
              <colgroup>
                <col className="w-40" />
                {ratingTraits.map((t) => <col key={t.key} className="w-20" />)}
              </colgroup>
              <thead className="bg-gray-50 border-b-2 border-gray-200">
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Student</th>
                  {ratingTraits.map((trait) => (
                    <th key={trait.key} className="px-2 py-3 text-center text-xs font-semibold text-gray-500 uppercase leading-tight">
                      {trait.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {students.map((student) => (
                  <tr key={student._id} className="hover:bg-blue-50 transition-colors">
                    <td className="px-3 py-3.5">
                      <div className="font-medium text-sm text-gray-900 truncate">{student.userId?.firstName || student.firstName} {student.userId?.middleName ? student.userId.middleName + ' ' : ''}{student.userId?.lastName || student.lastName}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{student.studentId}</div>
                    </td>
                    {ratingTraits.map((trait) => (
                      <td key={trait.key} className="px-2 py-3.5 text-center">
                        <select
                          value={ratings[student._id]?.[trait.key] ?? 0}
                          onChange={(e) => handleRatingChange(student._id, trait.key, e.target.value)}
                          className="w-16 px-1 py-1.5 border border-gray-300 rounded text-center text-sm bg-white text-gray-900 focus:ring-2 focus:ring-blue-400 focus:outline-none"
                        >
                          {[0,1,2,3,4,5].map(v => (
                            <option key={v} value={v}>{v}</option>
                          ))}
                        </select>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-5 border-t border-gray-100 bg-gray-50 flex justify-end">
            <button onClick={handleSave} disabled={loading}
              className="px-8 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors shadow-sm">
              {loading ? 'Saving...' : '💾 Save Ratings'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RatingManagement;