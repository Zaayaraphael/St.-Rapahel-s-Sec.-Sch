import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';
import { printPdf } from '../../utils/printPdf';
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

const ResultSheetGenerator = () => {
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedSession, setSelectedSession] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [principalName, setPrincipalName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => { fetchSessions(); fetchClasses(); }, []);
  useEffect(() => { if (selectedClass) fetchStudents(); }, [selectedClass]);

  const fetchSessions = async () => {
    try { const r = await axios.get(API_ENDPOINTS.admin.sessions, config); setSessions(Array.isArray(r.data) ? r.data : r.data?.data || []); } catch (e) { console.error(e); }
  };
  const fetchClasses = async () => {
    try { const r = await axios.get(API_ENDPOINTS.admin.classes, config); setClasses(Array.isArray(r.data) ? r.data : r.data?.data || []); } catch (e) { console.error(e); }
  };
  const fetchStudents = async () => {
    try { const r = await axios.get(API_ENDPOINTS.admission.studentsByClass(selectedClass), config); setStudents(Array.isArray(r.data) ? r.data : r.data?.data || []); } catch (e) { console.error(e); }
  };

  const handlePrintResultSheet = async () => {
    if (!selectedSession || !selectedTerm || !selectedStudent) { setMessage('Error: Please select all required fields'); return; }
    setLoading(true);
    try {
      const student = students.find(s => s._id === selectedStudent);
      const sessionName = sessions.find(s => s._id === selectedSession)?.name || 'Session';
      const termName = getSelectedTerms().find(t => t._id === selectedTerm)?.name || 'Term';
      const filename = `Result_Sheet_${student?.studentId}_${termName}_${sessionName}.pdf`;
      await printPdf(
        () => axios.get(API_ENDPOINTS.exam.resultSheet(selectedStudent, selectedTerm, selectedSession), { ...config, params: { principalName: principalName || undefined }, responseType: 'blob' }),
        filename
      );
      setMessage('');
    } catch (error) { setMessage('Error: ' + (error.response?.data?.message || error.message)); }
    finally { setLoading(false); }
  };

  const handlePrintClassResults = async () => {
    if (!selectedSession || !selectedTerm || !selectedClass) { setMessage('Error: Please select session, term, and class'); return; }
    setLoading(true);
    try {
      for (const student of students) {
        const sessionName = sessions.find(s => s._id === selectedSession)?.name || 'Session';
        const termName = getSelectedTerms().find(t => t._id === selectedTerm)?.name || 'Term';
        const filename = `Result_Sheet_${student.studentId}_${termName}_${sessionName}.pdf`;
        await printPdf(
          () => axios.get(API_ENDPOINTS.exam.resultSheet(student._id, selectedTerm, selectedSession), { ...config, params: { principalName: principalName || undefined }, responseType: 'blob' }),
          filename
        );
      }
      setMessage(`Printed ${students.length} result sheets`);
    } catch (error) { setMessage('Error: ' + (error.response?.data?.message || error.message)); }
    finally { setLoading(false); }
  };

  const getSelectedTerms = () => sessions.find(s => s._id === selectedSession)?.terms || [];
  const isFormValid = () => selectedSession && selectedTerm && selectedStudent;
  const isClassFormValid = () => selectedSession && selectedTerm && selectedClass && students.length > 0;

  return (
    <div className="w-full flex flex-col gap-8 pb-16">
      {message && <Toast msg={message} type={message.includes('Error') ? 'error' : 'success'} />}

      <SectionCard icon="⚙️" title="Select Parameters" subtitle="Choose session, term, class and student">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { label: 'Session', value: selectedSession, onChange: setSelectedSession, options: sessions.map(s => ({ value: s._id, label: s.name })) },
            { label: 'Term', value: selectedTerm, onChange: setSelectedTerm, options: getSelectedTerms().map(t => ({ value: t._id, label: t.name })) },
            { label: 'Class', value: selectedClass, onChange: setSelectedClass, options: classes.map(c => ({ value: c._id, label: c.name })) },
            { label: 'Student', value: selectedStudent, onChange: setSelectedStudent, options: students.map(s => ({ value: s._id, label: `${s.studentId} - ${s.firstName} ${s.lastName}` })) },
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
        <div className="mt-5 flex flex-col gap-2">
          <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Principal's Name (for result sheet)</label>
          <input type="text" value={principalName} onChange={e => setPrincipalName(e.target.value)}
            placeholder="Enter principal's full name" className={inputCls} />
        </div>
      </SectionCard>

      <SectionCard icon="📄" title="Individual Result Sheet" subtitle="Print result sheet for a single student">
        <div className="flex justify-center">
          <Button size="lg" onClick={handlePrintResultSheet} disabled={loading || !isFormValid()}>
            {loading ? 'Loading...' : '🖨️ Print Result Sheet'}
          </Button>
        </div>
      </SectionCard>

      <SectionCard icon="📚" title="Bulk Class Results" subtitle="Print result sheets for all students in the selected class">
        <div className="space-y-4">
          <p className="text-sm text-gray-500 text-center">Print result sheets for all {students.length} student{students.length !== 1 ? 's' : ''} in the selected class one by one.</p>
          <div className="flex justify-center">
            <Button size="lg" onClick={handlePrintClassResults} disabled={loading || !isClassFormValid()}>
              {loading ? `Loading ${students.length} sheets...` : `🖨️ Print All Class Results (${students.length})`}
            </Button>
          </div>
        </div>
      </SectionCard>
    </div>
  );
};

export default ResultSheetGenerator;
