import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, API_BASE_URL } from '../../config/api';

const inputCls = `w-full px-4 py-3 text-sm bg-white border border-gray-200 rounded-xl
  text-gray-800 placeholder:text-gray-400
  focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500
  hover:border-gray-300 transition-all duration-150`;

const Label = ({ children, required }) => (
  <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
    {children}{required && <span className="text-red-500 ml-1">*</span>}
  </label>
);

const ExamTimetableCreator = () => {
  const [sessions, setSessions]             = useState([]);
  const [classes, setClasses]               = useState([]);
  const [subjects, setSubjects]             = useState([]);
  const [examTimetables, setExamTimetables] = useState([]);

  // filters
  const [filterSession, setFilterSession] = useState('');
  const [filterTerm, setFilterTerm]       = useState('');
  const [filterClass, setFilterClass]     = useState('');

  // form
  const [showCreateModal, setShowCreateModal]         = useState(false);
  const [formSession, setFormSession]                 = useState('');
  const [formTerm, setFormTerm]                       = useState('');
  const [formClass, setFormClass]                     = useState('');
  const [examStartDate, setExamStartDate]             = useState('');
  const [examEndDate, setExamEndDate]                 = useState('');
  const [instructions, setInstructions]               = useState('');
  const [includeInstructions, setIncludeInstructions] = useState(false);
  const [examDays, setExamDays]                       = useState([]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token  = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchSessions();
    fetchClasses();
    fetchSubjects();
    fetchExamTimetables();
  }, []);

  const fetchSessions = async () => {
    try {
      const res = await axios.get(API_ENDPOINTS.admin.sessions, config);
      setSessions(Array.isArray(res.data) ? res.data : res.data?.data || []);
    } catch (e) { console.error(e); }
  };

  const fetchClasses = async () => {
    try {
      const res = await axios.get(API_ENDPOINTS.admin.classes, config);
      setClasses(Array.isArray(res.data) ? res.data : res.data?.data || []);
    } catch (e) { console.error(e); }
  };

  const fetchSubjects = async () => {
    try {
      const res = await axios.get(API_ENDPOINTS.admin.subjects, config);
      setSubjects(Array.isArray(res.data) ? res.data : res.data?.data || []);
    } catch (e) { console.error(e); }
  };

  const fetchExamTimetables = async () => {
    try {
      const res = await axios.get(API_ENDPOINTS.exam.examTimetables, config);
      setExamTimetables(Array.isArray(res.data) ? res.data : res.data?.data || []);
    } catch (e) { console.error(e); }
  };

  const getTermsForSession = (sessionId) => {
    const session = sessions.find(s => s._id === sessionId);
    return session?.terms || [];
  };

  // ── exam day helpers ──
  const addExamDay = () =>
    setExamDays(prev => [...prev, { examDate: '', papers: [{ subjectId: '', startTime: '', endTime: '' }] }]);

  const removeExamDay = (i) =>
    setExamDays(prev => prev.filter((_, idx) => idx !== i));

  const updateExamDay = (i, field, value) =>
    setExamDays(prev => prev.map((d, idx) => idx === i ? { ...d, [field]: value } : d));

  const addPaper = (dayIdx) =>
    setExamDays(prev => prev.map((d, i) =>
      i === dayIdx ? { ...d, papers: [...d.papers, { subjectId: '', startTime: '', endTime: '' }] } : d));

  const removePaper = (dayIdx, paperIdx) =>
    setExamDays(prev => prev.map((d, i) =>
      i === dayIdx ? { ...d, papers: d.papers.filter((_, j) => j !== paperIdx) } : d));

  const updatePaper = (dayIdx, paperIdx, field, value) =>
    setExamDays(prev => prev.map((d, i) =>
      i === dayIdx
        ? { ...d, papers: d.papers.map((p, j) => j === paperIdx ? { ...p, [field]: value } : p) }
        : d));

  const calcDuration = (start, end) => {
    if (!start || !end) return '';
    const diff = new Date(`2000-01-01T${end}`) - new Date(`2000-01-01T${start}`);
    if (diff <= 0) return '';
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  const resetForm = () => {
    setFormSession(''); setFormTerm(''); setFormClass('');
    setExamStartDate(''); setExamEndDate('');
    setInstructions(''); setIncludeInstructions(false);
    setExamDays([]);
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formSession || !formTerm || !formClass || !examStartDate || !examEndDate) {
      setMessage('Error: Please fill in all required fields.');
      return;
    }
    if (examDays.length === 0) {
      setMessage('Error: Please add at least one exam day.');
      return;
    }

    const payload = {
      classId: formClass,
      sessionId: formSession,
      termId: formTerm,
      examStartDate,
      examEndDate,
      instructions,
      includeInstructions,
      examDays: examDays
        .filter(d => d.examDate)
        .map((d, i) => ({
          examDate: d.examDate,
          dayOfWeek: new Date(d.examDate).toLocaleDateString('en-US', { weekday: 'long' }),
          papers: d.papers
            .filter(p => p.subjectId && p.startTime && p.endTime)
            .map((p, j) => ({ ...p, paperOrder: j + 1 })),
        }))
        .filter(d => d.papers.length > 0),
    };

    if (payload.examDays.length === 0) {
      setMessage('Error: Each exam day must have at least one complete paper.');
      return;
    }

    setLoading(true);
    try {
      await axios.post(API_ENDPOINTS.exam.examTimetable, payload, config);
      setMessage('Exam timetable created successfully.');
      fetchExamTimetables();
      setShowCreateModal(false);
      resetForm();
    } catch (err) {
      const data = err.response?.data;
      setMessage('Error: ' + (data?.errors?.join('; ') || data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (id) => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${API_ENDPOINTS.exam.examTimetable}/${id}/pdf`,
        { ...config, responseType: 'blob' }
      );
      const t    = examTimetables.find(x => x._id === id);
      const name = `Exam_Timetable_${t?.classId?.name || 'Class'}_${t?.termId?.name || 'Term'}.pdf`;
      const url  = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a    = document.createElement('a');
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setMessage('Error downloading: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this exam timetable?')) return;
    setLoading(true);
    try {
      await axios.delete(`${API_ENDPOINTS.exam.examTimetable}/${id}`, config);
      fetchExamTimetables();
    } catch (err) {
      setMessage('Error: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const filtered = examTimetables.filter(t =>
    (!filterSession || t.sessionId?._id === filterSession) &&
    (!filterTerm    || t.termId?._id    === filterTerm)    &&
    (!filterClass   || t.classId?._id   === filterClass)
  );

  return (
    <div className="space-y-8">

      {/* message */}
      {message && (
        <div className={`flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-semibold
          ${message.startsWith('Error')
            ? 'bg-red-50 text-red-700 border border-red-200'
            : 'bg-green-50 text-green-700 border border-green-200'}`}>
          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0
            ${message.startsWith('Error') ? 'bg-red-200 text-red-800' : 'bg-green-200 text-green-800'}`}>
            {message.startsWith('Error') ? '✕' : '✓'}
          </span>
          <span className="flex-1">{message}</span>
          <button onClick={() => setMessage('')} className="text-xs underline opacity-70">Dismiss</button>
        </div>
      )}

      {/* header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div />
        <button
          onClick={() => { resetForm(); setShowCreateModal(true); }}
          className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700
            text-white text-sm font-bold rounded-xl shadow-sm transition-colors"
        >
          + Create Exam Timetable
        </button>
      </div>

      {/* filters */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm px-6 py-6">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Filter Timetables</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Label>Session</Label>
            <select value={filterSession}
              onChange={e => { setFilterSession(e.target.value); setFilterTerm(''); }}
              className={inputCls}>
              <option value="">All Sessions</option>
              {sessions.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <Label>Term</Label>
            <select value={filterTerm} onChange={e => setFilterTerm(e.target.value)} className={inputCls}>
              <option value="">All Terms</option>
              {getTermsForSession(filterSession).map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
            </select>
          </div>
          <div>
            <Label>Class</Label>
            <select value={filterClass} onChange={e => setFilterClass(e.target.value)} className={inputCls}>
              <option value="">All Classes</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* list */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 bg-gray-50/60">
          <h3 className="text-base font-extrabold text-gray-900">
            Exam Timetables
            <span className="ml-2 text-sm font-semibold text-gray-400">({filtered.length})</span>
          </h3>
        </div>

        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50">
                <tr>
                  {['Class', 'Session', 'Term', 'Exam Period', 'Days', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(t => (
                  <tr key={t._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4 text-sm font-semibold text-gray-900">{t.classId?.name}</td>
                    <td className="px-5 py-4 text-sm text-gray-700">{t.sessionId?.name}</td>
                    <td className="px-5 py-4 text-sm text-gray-700">{t.termId?.name}</td>
                    <td className="px-5 py-4 text-sm text-gray-700">
                      {t.examStartDate && new Date(t.examStartDate).toLocaleDateString()} –{' '}
                      {t.examEndDate   && new Date(t.examEndDate).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700">
                        {t.examDays?.length || 0} day{t.examDays?.length !== 1 ? 's' : ''}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button onClick={() => handleDownload(t._id)}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors">
                          Download PDF
                        </button>
                        <button onClick={() => handleDelete(t._id)}
                          className="text-xs font-semibold text-red-500 hover:text-red-700 transition-colors">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-14 text-gray-400">
            <p className="text-4xl mb-3">📆</p>
            <p className="text-sm font-medium">No exam timetables found.</p>
          </div>
        )}
      </div>

      {/* ── Create Modal ── */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-start justify-center z-50 overflow-y-auto py-8 px-4">
          <div className="bg-white rounded-3xl w-full max-w-3xl shadow-2xl">

            {/* modal header */}
            <div className="flex items-center justify-between px-8 py-6 border-b border-gray-100">
              <h3 className="text-lg font-extrabold text-gray-900">Create Exam Timetable</h3>
              <button onClick={() => { setShowCreateModal(false); resetForm(); }}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 text-xl transition-colors">
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-8 py-8 space-y-8">

              {/* step 1 */}
              <div className="space-y-4">
                <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">1 — Basic Information</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label required>Class</Label>
                    <select value={formClass} onChange={e => setFormClass(e.target.value)} required className={inputCls}>
                      <option value="">Select Class</option>
                      {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <Label required>Session</Label>
                    <select value={formSession}
                      onChange={e => { setFormSession(e.target.value); setFormTerm(''); }}
                      required className={inputCls}>
                      <option value="">Select Session</option>
                      {sessions.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <Label required>Term</Label>
                    <select value={formTerm} onChange={e => setFormTerm(e.target.value)}
                      required disabled={!formSession} className={inputCls}>
                      <option value="">{formSession ? 'Select Term' : 'Select session first'}</option>
                      {getTermsForSession(formSession).map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* step 2 */}
              <div className="space-y-4">
                <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">2 — Exam Period</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label required>Start Date</Label>
                    <input type="date" value={examStartDate}
                      onChange={e => setExamStartDate(e.target.value)} required className={inputCls} />
                  </div>
                  <div>
                    <Label required>End Date</Label>
                    <input type="date" value={examEndDate}
                      onChange={e => setExamEndDate(e.target.value)} required className={inputCls} />
                  </div>
                </div>
              </div>

              {/* step 3 */}
              <div className="space-y-3">
                <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">3 — Instructions (Optional)</p>
                <label className="flex items-center gap-3 text-sm text-gray-700 cursor-pointer">
                  <input type="checkbox" checked={includeInstructions}
                    onChange={e => setIncludeInstructions(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 text-blue-600" />
                  Include instructions on printed timetable
                </label>
                {includeInstructions && (
                  <textarea value={instructions} onChange={e => setInstructions(e.target.value)}
                    rows={3} placeholder="e.g. Students must arrive 15 minutes before exam time…"
                    className={inputCls + ' resize-none'} />
                )}
              </div>

              {/* step 4 */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-blue-600 uppercase tracking-widest">
                    4 — Exam Schedule ({examDays.length} day{examDays.length !== 1 ? 's' : ''})
                  </p>
                  <button type="button" onClick={addExamDay}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-green-600 hover:bg-green-700
                      text-white text-xs font-bold rounded-xl transition-colors">
                    + Add Exam Day
                  </button>
                </div>

                {examDays.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-gray-200 p-8 text-center text-gray-400 text-sm">
                    Click "Add Exam Day" to start building the schedule
                  </div>
                ) : (
                  <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
                    {examDays.map((day, di) => (
                      <div key={di} className="rounded-2xl border border-gray-200 overflow-hidden">
                        {/* day header */}
                        <div className="flex items-center justify-between bg-gray-50 px-5 py-3 border-b border-gray-200">
                          <div className="flex items-center gap-3 flex-wrap">
                            <span className="text-sm font-bold text-gray-700">Day {di + 1}</span>
                            <input type="date" value={day.examDate}
                              onChange={e => updateExamDay(di, 'examDate', e.target.value)}
                              className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm" />
                            {day.examDate && (
                              <span className="text-xs text-gray-500 font-medium">
                                {new Date(day.examDate).toLocaleDateString('en-US', { weekday: 'long' })}
                              </span>
                            )}
                          </div>
                          <button type="button" onClick={() => removeExamDay(di)}
                            className="text-xs font-semibold text-red-500 hover:text-red-700 transition-colors">
                            Remove
                          </button>
                        </div>

                        {/* papers */}
                        <div className="p-5 space-y-3">
                          <div className="hidden sm:grid grid-cols-12 gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider px-1">
                            <span className="col-span-5">Subject</span>
                            <span className="col-span-3">Start</span>
                            <span className="col-span-3">End</span>
                            <span className="col-span-1"></span>
                          </div>
                          {day.papers.map((paper, pi) => (
                            <div key={pi} className="grid grid-cols-12 gap-2 items-center">
                              <div className="col-span-12 sm:col-span-5">
                                <select value={paper.subjectId}
                                  onChange={e => updatePaper(di, pi, 'subjectId', e.target.value)}
                                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm
                                    focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500">
                                  <option value="">Select Subject</option>
                                  {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                                </select>
                              </div>
                              <div className="col-span-5 sm:col-span-3">
                                <input type="time" value={paper.startTime}
                                  onChange={e => updatePaper(di, pi, 'startTime', e.target.value)}
                                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm
                                    focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500" />
                              </div>
                              <div className="col-span-5 sm:col-span-3">
                                <input type="time" value={paper.endTime}
                                  onChange={e => updatePaper(di, pi, 'endTime', e.target.value)}
                                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm
                                    focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500" />
                              </div>
                              <div className="col-span-2 sm:col-span-1 flex items-center justify-center gap-1">
                                {calcDuration(paper.startTime, paper.endTime) && (
                                  <span className="text-xs text-gray-400 hidden sm:block">
                                    {calcDuration(paper.startTime, paper.endTime)}
                                  </span>
                                )}
                                {day.papers.length > 1 && (
                                  <button type="button" onClick={() => removePaper(di, pi)}
                                    className="text-red-400 hover:text-red-600 text-lg leading-none font-bold">
                                    ×
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                          <button type="button" onClick={() => addPaper(di)}
                            className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors mt-1">
                            + Add another paper
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* actions */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-100">
                <button type="submit" disabled={loading}
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold
                    rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  {loading ? 'Creating…' : 'Create Exam Timetable'}
                </button>
                <button type="button" onClick={() => { setShowCreateModal(false); resetForm(); }}
                  className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-bold
                    rounded-xl transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamTimetableCreator;
