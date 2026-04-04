import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, getFileUrl } from '../../config/api';

const ordinal = (n) => {
  const s = ['th','st','nd','rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

const avgColor = (a) => {
  if (a >= 75) return 'text-green-700 bg-green-50 border-green-200';
  if (a >= 65) return 'text-blue-700 bg-blue-50 border-blue-200';
  if (a >= 55) return 'text-yellow-700 bg-yellow-50 border-yellow-200';
  if (a >= 40) return 'text-orange-700 bg-orange-50 border-orange-200';
  return 'text-red-700 bg-red-50 border-red-200';
};

const perfLabel = (a) => {
  if (a >= 75) return 'Excellent';
  if (a >= 65) return 'Very Good';
  if (a >= 55) return 'Good';
  if (a >= 40) return 'Fair';
  return 'Poor';
};

const suggestedComment = (a) => {
  if (a >= 75) return 'Excellent performance! Keep up the outstanding work.';
  if (a >= 65) return 'Very good performance. Continue to strive for excellence.';
  if (a >= 55) return 'Good performance. With more effort, you can achieve better results.';
  if (a >= 40) return 'Fair performance. Please put in more effort to improve your grades.';
  return 'Poor performance. Serious attention and extra effort are needed to improve.';
};

const ClassTeacherComments = ({ teacherMode = false, preselectedTask = null }) => {
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [standings, setStandings] = useState([]); // [{ _id, studentId, userId, average, position }]
  const [comments, setComments] = useState({});
  const [selectedSession, setSelectedSession] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const config = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };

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

  useEffect(() => {
    if (teacherMode && preselectedTask && selectedSession && selectedTerm && selectedClass) {
      loadData();
    }
  }, [selectedSession, selectedTerm, selectedClass]);

  useEffect(() => {
    if (!teacherMode) { setStandings([]); setComments({}); }
  }, [selectedClass, selectedTerm, selectedSession]);

  const fetchSessions = async () => {
    try {
      const r = await axios.get(API_ENDPOINTS.admin.sessions, config);
      setSessions(Array.isArray(r.data) ? r.data : r.data?.data || []);
    } catch {}
  };

  const fetchClasses = async () => {
    try {
      const r = await axios.get(API_ENDPOINTS.admin.classes, config);
      setClasses(Array.isArray(r.data) ? r.data : r.data?.data || []);
    } catch {}
  };

  const loadData = async () => {
    try {
      // Fetch standings (average + position) and existing comments in parallel
      const [standingsRes, commentsRes] = await Promise.all([
        axios.get(API_ENDPOINTS.exam.classStandings(selectedClass, selectedTerm, selectedSession), config),
        axios.get(API_ENDPOINTS.exam.getComments(selectedClass, selectedTerm, selectedSession), config).catch(() => ({ data: {} })),
      ]);

      setStandings(standingsRes.data?.data || []);

      const existing = {};
      const list = commentsRes.data?.data?.students || commentsRes.data?.students || [];
      list.forEach(c => { existing[c.studentId] = c.comment || ''; });
      setComments(existing);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const commentsData = standings.map(s => ({
        studentId: s._id,
        classId: selectedClass,
        sessionId: selectedSession,
        termId: selectedTerm,
        comment: comments[s._id] || '',
      }));
      await axios.post(
        teacherMode ? API_ENDPOINTS.teacher.comments : API_ENDPOINTS.exam.comments,
        { comments: commentsData, classId: selectedClass, sessionId: selectedSession, termId: selectedTerm },
        config
      );
      setMessage('Comments saved successfully');
    } catch (error) {
      setMessage('Error saving comments: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getSelectedTerms = () => sessions.find(s => s._id === selectedSession)?.terms || [];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Class Teacher Comments</h2>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Selection Form */}
      {!(teacherMode && preselectedTask) && (
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Session</label>
              <select value={selectedSession} onChange={e => setSelectedSession(e.target.value)}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md">
                <option value="">Select Session</option>
                {sessions.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Term</label>
              <select value={selectedTerm} onChange={e => setSelectedTerm(e.target.value)}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md">
                <option value="">Select Term</option>
                {getSelectedTerms().map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Class</label>
              <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md">
                <option value="">Select Class</option>
                {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-5 flex items-center gap-4">
            <button onClick={loadData}
              disabled={!selectedSession || !selectedTerm || !selectedClass}
              className="px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Load Students
            </button>
            {(!selectedSession || !selectedTerm || !selectedClass) && (
              <p className="text-sm text-gray-500">Select session, term and class first</p>
            )}
          </div>
        </div>
      )}

      {/* Student Cards */}
      {standings.length > 0 && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">Student Comments</h3>
              <p className="text-sm text-gray-500 mt-0.5">{standings.length} student{standings.length !== 1 ? 's' : ''} — sorted by performance</p>
            </div>
          </div>

          <div className="divide-y divide-gray-100">
            {standings.map((s) => {
              const name = [s.userId?.firstName, s.userId?.middleName, s.userId?.lastName].filter(Boolean).join(' ');
              const photo = s.userId?.photo ? getFileUrl(s.userId.photo) : null;
              const initials = `${s.userId?.firstName?.[0] || ''}${s.userId?.lastName?.[0] || ''}`;
              const comment = comments[s._id] || '';
              const suggested = suggestedComment(s.average);

              return (
                <div key={s._id} className="p-5 hover:bg-gray-50 transition-colors">
                  <div className="flex flex-col sm:flex-row gap-5">

                    {/* Left: student info */}
                    <div className="flex items-start gap-4 sm:w-72 flex-shrink-0">
                      {/* Photo */}
                      {photo ? (
                        <img src={photo} alt={name} className="w-14 h-14 rounded-full object-cover flex-shrink-0 ring-2 ring-gray-200" />
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 ring-2 ring-gray-200">
                          <span className="text-blue-700 font-bold text-base">{initials}</span>
                        </div>
                      )}

                      {/* Name + ID + stats */}
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900 text-sm leading-tight truncate">{name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{s.studentId}</p>

                        <div className="flex flex-wrap gap-2 mt-2">
                          {/* Average badge */}
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${avgColor(s.average)}`}>
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                            {s.average.toFixed(1)}%
                          </span>

                          {/* Position badge */}
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border bg-purple-50 text-purple-700 border-purple-200">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                            </svg>
                            {ordinal(s.position)}
                          </span>

                          {/* Performance label */}
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${avgColor(s.average)}`}>
                            {perfLabel(s.average)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: comment textarea */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-medium text-gray-600 uppercase tracking-wide">Teacher's Comment</label>
                        <button type="button"
                          onClick={() => setComments(prev => ({ ...prev, [s._id]: suggested }))}
                          className="text-xs text-blue-600 hover:text-blue-800 underline">
                          Use suggested
                        </button>
                      </div>
                      <textarea
                        value={comment}
                        onChange={e => setComments(prev => ({ ...prev, [s._id]: e.target.value }))}
                        placeholder={suggested}
                        rows={3}
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-6 py-5 border-t border-gray-100 bg-gray-50 flex justify-end">
            <button onClick={handleSave} disabled={loading}
              className="px-8 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors shadow-sm">
              {loading ? 'Saving...' : '💾 Save Comments'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassTeacherComments;