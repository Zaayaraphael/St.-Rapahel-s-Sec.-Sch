import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, getFileUrl } from '../../config/api';
import Button from '../ui/Button';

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

const ClassTeacherComments = ({ teacherMode = false, preselectedTask = null }) => {
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [standings, setStandings] = useState([]);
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
      fetchSessions(); fetchClasses();
    }
  }, [teacherMode, preselectedTask]);

  useEffect(() => {
    if (teacherMode && preselectedTask && selectedSession && selectedTerm && selectedClass) loadData();
  }, [selectedSession, selectedTerm, selectedClass]);

  useEffect(() => {
    if (!teacherMode) { setStandings([]); setComments({}); }
  }, [selectedClass, selectedTerm, selectedSession]);

  const fetchSessions = async () => {
    try { const r = await axios.get(API_ENDPOINTS.admin.sessions, config); setSessions(Array.isArray(r.data) ? r.data : r.data?.data || []); } catch {}
  };
  const fetchClasses = async () => {
    try { const r = await axios.get(API_ENDPOINTS.admin.classes, config); setClasses(Array.isArray(r.data) ? r.data : r.data?.data || []); } catch {}
  };

  const loadData = async () => {
    try {
      const [standingsRes, commentsRes] = await Promise.all([
        axios.get(API_ENDPOINTS.exam.classStandings(selectedClass, selectedTerm, selectedSession), config),
        axios.get(API_ENDPOINTS.exam.getComments(selectedClass, selectedTerm, selectedSession), config).catch(() => ({ data: {} })),
      ]);
      setStandings(standingsRes.data?.data || []);
      const existing = {};
      const list = commentsRes.data?.data?.students || commentsRes.data?.students || [];
      list.forEach(c => { existing[c.studentId] = c.comment || ''; });
      setComments(existing);
    } catch (error) { console.error('Error loading data:', error); }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const commentsData = standings.map(s => ({
        studentId: s._id, classId: selectedClass, sessionId: selectedSession, termId: selectedTerm, comment: comments[s._id] || '',
      }));
      await axios.post(
        teacherMode ? API_ENDPOINTS.teacher.comments : API_ENDPOINTS.exam.comments,
        { comments: commentsData, classId: selectedClass, sessionId: selectedSession, termId: selectedTerm },
        config
      );
      setMessage('Comments saved successfully');
    } catch (error) {
      setMessage('Error saving comments: ' + (error.response?.data?.message || error.message));
    } finally { setLoading(false); }
  };

  const getSelectedTerms = () => sessions.find(s => s._id === selectedSession)?.terms || [];

  return (
    <div className="w-full flex flex-col gap-8 pb-16">
      {message && <Toast msg={message} type={message.includes('Error') ? 'error' : 'success'} />}

      {!(teacherMode && preselectedTask) && (
        <SectionCard icon="📅" title="Select Parameters" subtitle="Choose session, term and class">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              { label: 'Session', value: selectedSession, onChange: setSelectedSession, options: sessions.map(s => ({ value: s._id, label: s.name })) },
              { label: 'Term', value: selectedTerm, onChange: setSelectedTerm, options: getSelectedTerms().map(t => ({ value: t._id, label: t.name })) },
              { label: 'Class', value: selectedClass, onChange: setSelectedClass, options: classes.map(c => ({ value: c._id, label: c.name })) },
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
            <button onClick={loadData} disabled={!selectedSession || !selectedTerm || !selectedClass}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-sm font-bold rounded-xl shadow-sm transition-all disabled:opacity-50">
              Load Students
            </button>
          </div>
        </SectionCard>
      )}

      {standings.length > 0 && (
        <SectionCard icon="💬" title="Student Comments" subtitle={`${standings.length} student${standings.length !== 1 ? 's' : ''} — sorted by performance`}>
          <div className="space-y-5">
            {standings.map((s) => {
              const name = [s.userId?.firstName, s.userId?.middleName, s.userId?.lastName].filter(Boolean).join(' ');
              const photo = s.userId?.photo ? getFileUrl(s.userId.photo) : null;
              const initials = `${s.userId?.firstName?.[0] || ''}${s.userId?.lastName?.[0] || ''}`;
              const comment = comments[s._id] || '';
              const suggested = suggestedComment(s.average);

              return (
                <div key={s._id} className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className="flex flex-col sm:flex-row gap-5">
                    <div className="flex items-start gap-4 sm:w-72 flex-shrink-0">
                      {photo ? (
                        <img src={photo} alt={name} className="w-14 h-14 rounded-full object-cover flex-shrink-0 ring-2 ring-gray-200" />
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 ring-2 ring-gray-200">
                          <span className="text-blue-700 font-bold text-base">{initials}</span>
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-bold text-gray-900 text-sm leading-tight truncate">{name}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{s.studentId}</p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${avgColor(s.average)}`}>
                            {s.average.toFixed(1)}%
                          </span>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border bg-purple-50 text-purple-700 border-purple-200">
                            {ordinal(s.position)}
                          </span>
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${avgColor(s.average)}`}>
                            {perfLabel(s.average)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Teacher's Comment</label>
                        <button type="button" onClick={() => setComments(prev => ({ ...prev, [s._id]: suggested }))}
                          className="text-xs text-blue-600 hover:text-blue-800 underline font-semibold">
                          Use suggested
                        </button>
                      </div>
                      <textarea value={comment} onChange={e => setComments(prev => ({ ...prev, [s._id]: e.target.value }))}
                        placeholder={suggested} rows={3}
                        className={`${inputCls} resize-none`} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex justify-center mt-8">
            <Button size="lg" onClick={handleSave} disabled={loading}>
              {loading ? 'Saving...' : '💾 Save Comments'}
            </Button>
          </div>
        </SectionCard>
      )}
    </div>
  );
};

export default ClassTeacherComments;
