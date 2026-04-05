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
      fetchSessions(); fetchClasses();
    }
  }, [teacherMode, preselectedTask]);

  useEffect(() => {
    if (teacherMode && preselectedTask && selectedSession && selectedTerm && selectedClass) fetchStudents();
  }, [selectedSession, selectedTerm, selectedClass]);

  useEffect(() => {
    if (!teacherMode) { setStudents([]); setRatings({}); }
  }, [selectedClass, selectedTerm, selectedSession]);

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

  const fetchStudents = async () => {
    try {
      const r = await axios.get(API_ENDPOINTS.admission.studentsByClass(selectedClass), getAuthConfig());
      const list = Array.isArray(r.data) ? r.data : Array.isArray(r.data?.data) ? r.data.data : [];
      setStudents(list);
      if (list.length > 0) await fetchExistingRatings();
    } catch (e) { console.error(e); }
  };

  const fetchExistingRatings = async () => {
    try {
      const endpoint = teacherMode
        ? `${API_ENDPOINTS.teacher.ratings}/${selectedClass}/${selectedTerm}/${selectedSession}`
        : API_ENDPOINTS.exam.getRatings(selectedClass, selectedTerm, selectedSession);
      const r = await axios.get(endpoint, getAuthConfig());
      const existingRatings = {};
      const list = r.data?.data?.students || r.data?.students || [];
      list.forEach(rating => {
        existingRatings[rating.studentId] = {
          honesty: rating.honesty || 0, neatness: rating.neatness || 0, punctuality: rating.punctuality || 0,
          reliability: rating.reliability || 0, cooperation: rating.cooperation || 0, games: rating.games || 0,
          creativity: rating.creativity || 0, handwriting: rating.handwriting || 0,
          verbalFluency: rating.verbalFluency || 0, perceptualAbility: rating.perceptualAbility || 0
        };
      });
      setRatings(existingRatings);
    } catch (e) { console.error(e); setRatings({}); }
  };

  const handleRatingChange = (studentId, trait, value) => {
    const numValue = Math.max(0, Math.min(5, parseInt(value, 10) || 0));
    setRatings(prev => ({ ...prev, [studentId]: { ...(prev[studentId] || {}), [trait]: numValue } }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const ratingsData = students.map(student => ({
        studentId: student._id, classId: selectedClass, sessionId: selectedSession, termId: selectedTerm,
        ...ratings[student._id]
      }));
      const endpoint = teacherMode ? API_ENDPOINTS.teacher.ratings : API_ENDPOINTS.exam.ratings;
      await axios.post(endpoint, { ratings: ratingsData, classId: selectedClass, sessionId: selectedSession, termId: selectedTerm }, getAuthConfig());
      setMessage('Ratings saved successfully');
    } catch (error) {
      setMessage('Error saving ratings: ' + (error.response?.data?.message || error.message));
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
            <button onClick={fetchStudents} disabled={!selectedSession || !selectedTerm || !selectedClass}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-sm font-bold rounded-xl shadow-sm transition-all disabled:opacity-50">
              Load Students
            </button>
          </div>
        </SectionCard>
      )}

      <div className="flex items-center gap-3 px-5 py-4 rounded-2xl bg-blue-50 border border-blue-100 text-sm text-blue-800">
        <span className="font-bold">Rating Scale:</span>
        5 — Excellent · 4 — Very Good · 3 — Good · 2 — Fair · 1 — Poor · 0 — Not Assessed
      </div>

      {students.length > 0 && (
        <SectionCard icon="⭐" title="Student Ratings" subtitle="Rate each trait from 0 to 5">
          <div className="overflow-x-auto rounded-2xl border border-gray-100">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Student</th>
                  {ratingTraits.map(trait => (
                    <th key={trait.key} className="px-2 py-4 text-center text-xs font-bold text-gray-500 uppercase leading-tight">{trait.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {students.map(student => (
                  <tr key={student._id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-3 py-3.5">
                      <div className="font-semibold text-sm text-gray-800">
                        {student.userId?.firstName || student.firstName} {student.userId?.middleName ? student.userId.middleName + ' ' : ''}{student.userId?.lastName || student.lastName}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">{student.studentId}</div>
                    </td>
                    {ratingTraits.map(trait => (
                      <td key={trait.key} className="px-2 py-3.5 text-center">
                        <select value={ratings[student._id]?.[trait.key] ?? 0}
                          onChange={e => handleRatingChange(student._id, trait.key, e.target.value)}
                          className="w-14 px-1 py-1.5 border border-gray-200 rounded-lg text-center text-sm bg-white text-gray-900 focus:ring-2 focus:ring-blue-500/25 focus:outline-none">
                          {[0,1,2,3,4,5].map(v => <option key={v} value={v}>{v}</option>)}
                        </select>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-center mt-8">
            <Button size="lg" onClick={handleSave} disabled={loading}>
              {loading ? 'Saving...' : '💾 Save Ratings'}
            </Button>
          </div>
        </SectionCard>
      )}
    </div>
  );
};

export default RatingManagement;
