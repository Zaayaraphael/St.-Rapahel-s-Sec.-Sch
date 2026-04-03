import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';

const ExamTimetableCreator = () => {
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [examTimetables, setExamTimetables] = useState([]);

  // Filter state
  const [filterSession, setFilterSession] = useState('');
  const [filterTerm, setFilterTerm] = useState('');
  const [filterClass, setFilterClass] = useState('');

  // Form state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formSession, setFormSession] = useState('');
  const [formTerm, setFormTerm] = useState('');
  const [formClass, setFormClass] = useState('');
  const [examStartDate, setExamStartDate] = useState('');
  const [examEndDate, setExamEndDate] = useState('');
  const [instructions, setInstructions] = useState('');
  const [includeInstructions, setIncludeInstructions] = useState(false);
  const [examDays, setExamDays] = useState([]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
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
    } catch (e) { console.error('Error fetching sessions:', e); }
  };

  const fetchAllTerms = async () => {
    try {
      // Fetch terms for all sessions in parallel
      const results = await Promise.all(
        sessions.map(s =>
          axios.get(`${API_BASE_URL}/api/admin/sessions/${s._id}/terms`, config)
            .then(r => (Array.isArray(r.data) ? r.data : r.data?.data || []))
            .catch(() => [])
        )
      );
      setTerms(results.flat());
    } catch (e) { console.error('Error fetching terms:', e); }
  };

  const fetchClasses = async () => {
    try {
      const res = await axios.get(API_ENDPOINTS.admin.classes, config);
      setClasses(Array.isArray(res.data) ? res.data : res.data?.data || []);
    } catch (e) { console.error('Error fetching classes:', e); }
  };

  const fetchSubjects = async () => {
    try {
      const res = await axios.get(API_ENDPOINTS.admin.subjects, config);
      setSubjects(Array.isArray(res.data) ? res.data : res.data?.data || []);
    } catch (e) { console.error('Error fetching subjects:', e); }
  };

  const fetchExamTimetables = async () => {
    try {
      const res = await axios.get(API_ENDPOINTS.exam.examTimetables, config);
      setExamTimetables(Array.isArray(res.data) ? res.data : res.data?.data || []);
    } catch (e) { console.error('Error fetching exam timetables:', e); }
  };

  // Terms filtered by a given sessionId
  const getTermsForSession = (sessionId) => {
    const session = sessions.find(s => s._id === sessionId);
    return session?.terms || [];
  };

  // ── Exam day helpers ──
  const addExamDay = () => {
    setExamDays(prev => [...prev, {
      examDate: '',
      papers: [{ subjectId: '', startTime: '', endTime: '' }]
    }]);
  };

  const removeExamDay = (i) => setExamDays(prev => prev.filter((_, idx) => idx !== i));

  const updateExamDay = (i, field, value) => {
    setExamDays(prev => prev.map((d, idx) => idx === i ? { ...d, [field]: value } : d));
  };

  const addPaper = (dayIdx) => {
    setExamDays(prev => prev.map((d, i) =>
      i === dayIdx ? { ...d, papers: [...d.papers, { subjectId: '', startTime: '', endTime: '' }] } : d
    ));
  };

  const removePaper = (dayIdx, paperIdx) => {
    setExamDays(prev => prev.map((d, i) =>
      i === dayIdx ? { ...d, papers: d.papers.filter((_, j) => j !== paperIdx) } : d
    ));
  };

  const updatePaper = (dayIdx, paperIdx, field, value) => {
    setExamDays(prev => prev.map((d, i) =>
      i === dayIdx
        ? { ...d, papers: d.papers.map((p, j) => j === paperIdx ? { ...p, [field]: value } : p) }
        : d
    ));
  };

  const calcDuration = (start, end) => {
    if (!start || !end) return '';
    const s = new Date(`2000-01-01T${start}`);
    const e = new Date(`2000-01-01T${end}`);
    const diff = e - s;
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
      setMessage('Error: Please fill in all required fields (class, session, term, dates).');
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
      setMessage('Error: Each exam day must have at least one complete paper (subject + start time + end time).');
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
      const errMsg = data?.errors?.join('; ') || data?.message || err.message;
      setMessage('Error: ' + errMsg);
      console.error('Exam timetable payload:', payload);
      console.error('Server error:', data);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (id) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_ENDPOINTS.exam.examTimetable}/${id}/pdf`, { ...config, responseType: 'blob' });
      const t = examTimetables.find(x => x._id === id);
      const name = `Exam_Timetable_${t?.classId?.name || 'Class'}_${t?.termId?.name || 'Term'}_${t?.sessionId?.name || 'Session'}.pdf`;
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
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
      setMessage('Error deleting: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const filtered = examTimetables.filter(t =>
    (!filterSession || t.sessionId?._id === filterSession) &&
    (!filterTerm || t.termId?._id === filterTerm) &&
    (!filterClass || t.classId?._id === filterClass)
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Exam Timetable Creator</h2>
        <button onClick={() => { resetForm(); setShowCreateModal(true); }}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
          + Create Exam Timetable
        </button>
      </div>

      {message && (
        <div className={`p-4 rounded-md ${message.startsWith('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
          <button onClick={() => setMessage('')} className="ml-4 text-sm underline">Dismiss</button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="text-sm font-semibold text-gray-600 mb-3 uppercase tracking-wide">Filter</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select value={filterSession} onChange={e => { setFilterSession(e.target.value); setFilterTerm(''); }}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm">
            <option value="">All Sessions</option>
            {sessions.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
          <select value={filterTerm} onChange={e => setFilterTerm(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm">
            <option value="">All Terms</option>
            {getTermsForSession(filterSession).map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
          </select>
          <select value={filterClass} onChange={e => setFilterClass(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm">
            <option value="">All Classes</option>
            {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      {/* List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Existing Exam Timetables ({filtered.length})</h3>
        </div>
        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {['Class', 'Session', 'Term', 'Exam Period', 'Days', 'Actions'].map(h => (
                    <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filtered.map(t => (
                  <tr key={t._id}>
                    <td className="px-6 py-4 text-sm text-gray-900">{t.classId?.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{t.sessionId?.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{t.termId?.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {t.examStartDate && new Date(t.examStartDate).toLocaleDateString()} –{' '}
                      {t.examEndDate && new Date(t.examEndDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{t.examDays?.length || 0}</td>
                    <td className="px-6 py-4 text-sm space-x-3">
                      <button onClick={() => handleDownload(t._id)} className="text-blue-600 hover:text-blue-900">Download PDF</button>
                      <button onClick={() => handleDelete(t._id)} className="text-red-600 hover:text-red-900">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="p-6 text-center text-gray-500">No exam timetables found.</p>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 overflow-y-auto py-6">
          <div className="bg-white rounded-lg w-full max-w-4xl mx-4">
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold">Create Exam Timetable</h3>
              <button onClick={() => { setShowCreateModal(false); resetForm(); }}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none">&times;</button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Step 1: Basic info */}
              <div>
                <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">1. Basic Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Class *</label>
                    <select value={formClass} onChange={e => setFormClass(e.target.value)} required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm">
                      <option value="">Select Class</option>
                      {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Session *</label>
                    <select value={formSession} onChange={e => { setFormSession(e.target.value); setFormTerm(''); }} required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm">
                      <option value="">Select Session</option>
                      {sessions.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Term *</label>
                    <select value={formTerm} onChange={e => setFormTerm(e.target.value)} required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                      disabled={!formSession}>
                      <option value="">{formSession ? 'Select Term' : 'Select session first'}</option>
                      {getTermsForSession(formSession).map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Step 2: Dates */}
              <div>
                <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">2. Exam Period</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
                    <input type="date" value={examStartDate} onChange={e => setExamStartDate(e.target.value)} required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Date *</label>
                    <input type="date" value={examEndDate} onChange={e => setExamEndDate(e.target.value)} required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm" />
                  </div>
                </div>
              </div>

              {/* Step 3: Instructions */}
              <div>
                <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">3. Instructions (Optional)</h4>
                <label className="flex items-center gap-2 mb-2 text-sm">
                  <input type="checkbox" checked={includeInstructions} onChange={e => setIncludeInstructions(e.target.checked)} />
                  Include instructions on printed timetable
                </label>
                {includeInstructions && (
                  <textarea value={instructions} onChange={e => setInstructions(e.target.value)}
                    rows={3} placeholder="e.g. Students must arrive 15 minutes before exam time..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm" />
                )}
              </div>

              {/* Step 4: Exam Days */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                    4. Exam Schedule ({examDays.length} day{examDays.length !== 1 ? 's' : ''})
                  </h4>
                  <button type="button" onClick={addExamDay}
                    className="px-3 py-1.5 bg-green-600 text-white text-sm rounded hover:bg-green-700">
                    + Add Exam Day
                  </button>
                </div>

                {examDays.length === 0 && (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center text-gray-400 text-sm">
                    Click "Add Exam Day" to start building the schedule
                  </div>
                )}

                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
                  {examDays.map((day, di) => (
                    <div key={di} className="border border-gray-200 rounded-lg overflow-hidden">
                      {/* Day header */}
                      <div className="flex items-center justify-between bg-gray-50 px-4 py-2 border-b border-gray-200">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold text-gray-700">Day {di + 1}</span>
                          <input type="date" value={day.examDate}
                            onChange={e => updateExamDay(di, 'examDate', e.target.value)}
                            className="px-2 py-1 border border-gray-300 rounded text-sm" />
                          {day.examDate && (
                            <span className="text-xs text-gray-500">
                              {new Date(day.examDate).toLocaleDateString('en-US', { weekday: 'long' })}
                            </span>
                          )}
                        </div>
                        <button type="button" onClick={() => removeExamDay(di)}
                          className="text-red-500 hover:text-red-700 text-sm">Remove Day</button>
                      </div>

                      {/* Papers */}
                      <div className="p-4 space-y-3">
                        <div className="grid grid-cols-12 gap-2 text-xs font-medium text-gray-500 uppercase px-1">
                          <span className="col-span-4">Subject</span>
                          <span className="col-span-3">Start Time</span>
                          <span className="col-span-3">End Time</span>
                          <span className="col-span-1">Duration</span>
                          <span className="col-span-1"></span>
                        </div>

                        {day.papers.map((paper, pi) => (
                          <div key={pi} className="grid grid-cols-12 gap-2 items-center">
                            <div className="col-span-4">
                              <select value={paper.subjectId}
                                onChange={e => updatePaper(di, pi, 'subjectId', e.target.value)}
                                className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm">
                                <option value="">Select Subject</option>
                                {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                              </select>
                            </div>
                            <div className="col-span-3">
                              <input type="time" value={paper.startTime}
                                onChange={e => updatePaper(di, pi, 'startTime', e.target.value)}
                                className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm" />
                            </div>
                            <div className="col-span-3">
                              <input type="time" value={paper.endTime}
                                onChange={e => updatePaper(di, pi, 'endTime', e.target.value)}
                                className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm" />
                            </div>
                            <div className="col-span-1 text-xs text-gray-500 text-center">
                              {calcDuration(paper.startTime, paper.endTime)}
                            </div>
                            <div className="col-span-1 flex justify-center">
                              {day.papers.length > 1 && (
                                <button type="button" onClick={() => removePaper(di, pi)}
                                  className="text-red-400 hover:text-red-600 text-lg leading-none">&times;</button>
                              )}
                            </div>
                          </div>
                        ))}

                        <button type="button" onClick={() => addPaper(di)}
                          className="text-sm text-blue-600 hover:text-blue-800 mt-1">
                          + Add another paper
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2 border-t border-gray-200">
                <button type="submit" disabled={loading}
                  className="flex-1 py-2.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 font-medium">
                  {loading ? 'Creating...' : 'Create Exam Timetable'}
                </button>
                <button type="button" onClick={() => { setShowCreateModal(false); resetForm(); }}
                  className="flex-1 py-2.5 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 font-medium">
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
