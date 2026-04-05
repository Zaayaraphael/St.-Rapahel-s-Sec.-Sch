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

const CASheetGenerator = () => {
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [selectedSession, setSelectedSession] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => { fetchSessions(); fetchClasses(); fetchSubjects(); }, []);

  const fetchSessions = async () => {
    try { const r = await axios.get(API_ENDPOINTS.admin.sessions, config); setSessions(Array.isArray(r.data) ? r.data : Array.isArray(r.data?.data) ? r.data.data : []); } catch (e) { console.error(e); }
  };
  const fetchClasses = async () => {
    try { const r = await axios.get(API_ENDPOINTS.admin.classes, config); setClasses(Array.isArray(r.data) ? r.data : Array.isArray(r.data?.data) ? r.data.data : []); } catch (e) { console.error(e); }
  };
  const fetchSubjects = async () => {
    try { const r = await axios.get(API_ENDPOINTS.admin.subjects, config); setSubjects(Array.isArray(r.data) ? r.data : Array.isArray(r.data?.data) ? r.data.data : []); } catch (e) { console.error(e); }
  };

  const fetchStudents = async () => {
    if (!selectedClass) return;
    setLoadingStudents(true);
    try {
      const r = await axios.get(API_ENDPOINTS.admission.studentsByClass(selectedClass), config);
      setStudents(Array.isArray(r.data) ? r.data : Array.isArray(r.data?.data) ? r.data.data : []);
    } catch (e) { console.error(e); } finally { setLoadingStudents(false); }
  };

  useEffect(() => { if (selectedClass) fetchStudents(); else setStudents([]); }, [selectedClass]);

  const handlePrintCASheet = async () => {
    if (!selectedSession || !selectedTerm || !selectedClass || !selectedSubject) { setMessage('Error: Please select all required fields'); return; }
    setLoading(true);
    try {
      const className = classes.find(c => c._id === selectedClass)?.name || 'Class';
      const subjectName = subjects.find(s => s._id === selectedSubject)?.name || 'Subject';
      const sessionName = sessions.find(s => s._id === selectedSession)?.name || 'Session';
      const termName = getSelectedTerms().find(t => t._id === selectedTerm)?.name || 'Term';
      const filename = `CA_Sheet_${className}_${subjectName}_${termName}_${sessionName}.pdf`;
      await printPdf(
        () => axios.get(API_ENDPOINTS.exam.caSheet(selectedClass, selectedTerm, selectedSession), { ...config, params: { subjectId: selectedSubject }, responseType: 'blob' }),
        filename
      );
      setMessage('');
    } catch (error) { setMessage('Error: ' + (error.response?.data?.message || error.message)); }
    finally { setLoading(false); }
  };

  const getSelectedTerms = () => sessions.find(s => s._id === selectedSession)?.terms || [];
  const isFormValid = () => selectedSession && selectedTerm && selectedClass && selectedSubject;

  return (
    <div className="w-full flex flex-col gap-8 pb-16">
      {message && <Toast msg={message} type={message.includes('Error') ? 'error' : 'success'} />}

      <SectionCard icon="⚙️" title="Select Parameters" subtitle="Choose session, term, class and subject">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { label: 'Session', value: selectedSession, onChange: setSelectedSession, options: sessions.map(s => ({ value: s._id, label: s.name })) },
            { label: 'Term', value: selectedTerm, onChange: setSelectedTerm, options: getSelectedTerms().map(t => ({ value: t._id, label: t.name })) },
            { label: 'Class', value: selectedClass, onChange: setSelectedClass, options: classes.map(c => ({ value: c._id, label: c.name })) },
            { label: 'Subject', value: selectedSubject, onChange: setSelectedSubject, options: subjects.map(s => ({ value: s._id, label: s.name })) },
          ].map(({ label, value, onChange, options }) => (
            <div key={label} className="flex flex-col gap-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{label} <span className="text-red-500">*</span></label>
              <select value={value} onChange={e => onChange(e.target.value)} className={inputCls}>
                <option value="">Select {label}</option>
                {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          ))}
        </div>
      </SectionCard>

      {isFormValid() && (
        <SectionCard icon="👁️" title="CA Sheet Preview" subtitle="Preview of the continuous assessment sheet">
          <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
            <div className="text-center mb-4">
              <h4 className="text-base font-extrabold text-gray-900">Continuous Assessment Sheet</h4>
              <div className="flex flex-wrap justify-center gap-4 mt-2 text-xs text-gray-600">
                <span><strong>Session:</strong> {sessions.find(s => s._id === selectedSession)?.name}</span>
                <span><strong>Term:</strong> {getSelectedTerms().find(t => t._id === selectedTerm)?.name}</span>
                <span><strong>Class:</strong> {classes.find(c => c._id === selectedClass)?.name}</span>
                <span><strong>Subject:</strong> {subjects.find(s => s._id === selectedSubject)?.name}</span>
              </div>
            </div>
            <div className="overflow-x-auto rounded-xl border border-gray-200">
              <table className="w-full text-xs">
                <thead className="bg-gray-100 border-b border-gray-200">
                  <tr>
                    {['S/N', 'ID Number', 'Names', 'CA1 (10)', 'CA2 (10)', 'CA3 (10)', 'Exams (70)'].map(h => (
                      <th key={h} className="px-3 py-2.5 text-left font-bold text-gray-600 uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loadingStudents ? (
                    <tr><td colSpan="7" className="px-3 py-4 text-center text-gray-400">Loading students...</td></tr>
                  ) : students.length > 0 ? students.map((student, index) => (
                    <tr key={student._id} className="hover:bg-gray-50">
                      <td className="px-3 py-2">{index + 1}</td>
                      <td className="px-3 py-2 font-mono">{student.studentId}</td>
                      <td className="px-3 py-2">{student.userId?.firstName || student.firstName} {student.userId?.middleName || ''} {student.userId?.lastName || student.lastName}</td>
                      <td className="px-3 py-2 text-center text-gray-400">____</td>
                      <td className="px-3 py-2 text-center text-gray-400">____</td>
                      <td className="px-3 py-2 text-center text-gray-400">____</td>
                      <td className="px-3 py-2 text-center text-gray-400">____</td>
                    </tr>
                  )) : (
                    <tr><td colSpan="7" className="px-3 py-4 text-center text-gray-400">No students found in this class</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </SectionCard>
      )}

      <SectionCard icon="🖨️" title="Print CA Sheet" subtitle="Generate and print the CA sheet as PDF">
        <div className="space-y-4">
          <div className="flex justify-center">
            <Button size="lg" onClick={handlePrintCASheet} disabled={loading || !isFormValid()}>
              {loading ? 'Loading...' : '🖨️ Print CA Sheet'}
            </Button>
          </div>
          <p className="text-xs text-gray-500 text-center">
            The CA Sheet will be generated as a PDF in portrait A4 format with school branding. Includes columns for S/N, ID Number, Names, CA1 (10), CA2 (10), CA3 (10), and Exams (70).
          </p>
        </div>
      </SectionCard>
    </div>
  );
};

export default CASheetGenerator;
