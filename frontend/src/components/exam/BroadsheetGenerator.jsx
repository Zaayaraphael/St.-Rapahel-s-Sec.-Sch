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

const BroadsheetGenerator = () => {
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedSession, setSelectedSession] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [broadsheetType, setBroadsheetType] = useState('termly');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  const broadsheetTypes = [
    { value: 'termly', label: 'Termly Broadsheet', description: 'Class-wide performance for a single term' },
    { value: 'yearly', label: 'Yearly Broadsheet', description: 'Annual performance with promotion decisions' }
  ];

  useEffect(() => { fetchSessions(); fetchClasses(); }, []);

  const fetchSessions = async () => {
    try {
      const r = await axios.get(API_ENDPOINTS.admin.sessions, config);
      setSessions(Array.isArray(r.data) ? r.data : Array.isArray(r.data?.data) ? r.data.data : []);
    } catch (e) { console.error(e); }
  };
  const fetchClasses = async () => {
    try {
      const r = await axios.get(API_ENDPOINTS.admin.classes, config);
      setClasses(Array.isArray(r.data) ? r.data : Array.isArray(r.data?.data) ? r.data.data : []);
    } catch (e) { console.error(e); }
  };

  const handlePrintBroadsheet = async () => {
    if (!selectedSession || !selectedClass) { setMessage('Error: Please select session and class'); return; }
    if (broadsheetType === 'termly' && !selectedTerm) { setMessage('Error: Please select term for termly broadsheet'); return; }
    setLoading(true);
    try {
      const className = classes.find(c => c._id === selectedClass)?.name || 'Class';
      const sessionName = sessions.find(s => s._id === selectedSession)?.name || 'Session';
      let filename, fetchFn;
      if (broadsheetType === 'termly') {
        const termName = getSelectedTerms().find(t => t._id === selectedTerm)?.name || 'Term';
        filename = `Termly_Broadsheet_${className}_${termName}_${sessionName}.pdf`;
        fetchFn = () => axios.get(API_ENDPOINTS.exam.termlyBroadsheet(selectedClass, selectedTerm, selectedSession), { ...config, responseType: 'blob' });
      } else {
        filename = `Yearly_Broadsheet_${className}_${sessionName}.pdf`;
        fetchFn = () => axios.get(API_ENDPOINTS.exam.yearlyBroadsheet(selectedClass, selectedSession), { ...config, responseType: 'blob' });
      }
      await printPdf(fetchFn, filename);
      setMessage('');
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally { setLoading(false); }
  };

  const getSelectedTerms = () => sessions.find(s => s._id === selectedSession)?.terms || [];

  const isFormValid = () => broadsheetType === 'termly' ? (selectedSession && selectedTerm && selectedClass) : (selectedSession && selectedClass);

  return (
    <div className="w-full flex flex-col gap-8 pb-16">
      {message && <Toast msg={message} type={message.includes('Error') ? 'error' : 'success'} />}

      <SectionCard icon="📊" title="Select Broadsheet Type" subtitle="Choose between termly or yearly broadsheet">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {broadsheetTypes.map(type => (
            <div key={type.value} onClick={() => setBroadsheetType(type.value)}
              className={`p-5 border-2 rounded-2xl cursor-pointer transition-all ${broadsheetType === type.value ? 'border-blue-500 bg-blue-50' : 'border-gray-100 hover:border-gray-200 bg-gray-50'}`}>
              <div className="flex items-center gap-3 mb-2">
                <input type="radio" name="broadsheetType" value={type.value} checked={broadsheetType === type.value}
                  onChange={e => setBroadsheetType(e.target.value)} className="accent-blue-600" />
                <h4 className="font-bold text-gray-900 text-sm">{type.label}</h4>
              </div>
              <p className="text-xs text-gray-500 ml-6">{type.description}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard icon="⚙️" title="Select Parameters" subtitle="Choose session, term and class">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Session <span className="text-red-500">*</span></label>
            <select value={selectedSession} onChange={e => setSelectedSession(e.target.value)} className={inputCls}>
              <option value="">Select Session</option>
              {sessions.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </div>
          {broadsheetType === 'termly' && (
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Term <span className="text-red-500">*</span></label>
              <select value={selectedTerm} onChange={e => setSelectedTerm(e.target.value)} className={inputCls}>
                <option value="">Select Term</option>
                {getSelectedTerms().map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
            </div>
          )}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Class <span className="text-red-500">*</span></label>
            <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className={inputCls}>
              <option value="">Select Class</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        {isFormValid() && (
          <div className="mt-5 p-4 bg-blue-50 border border-blue-100 rounded-2xl text-sm text-blue-800">
            <p className="font-bold mb-1">Ready to generate</p>
            <p>
              {broadsheetType === 'termly' ? 'Termly' : 'Yearly'} broadsheet for{' '}
              <strong>{classes.find(c => c._id === selectedClass)?.name}</strong>
              {broadsheetType === 'termly' && <> — <strong>{getSelectedTerms().find(t => t._id === selectedTerm)?.name}</strong></>}
              {' '}— <strong>{sessions.find(s => s._id === selectedSession)?.name}</strong>
            </p>
          </div>
        )}
      </SectionCard>

      <SectionCard icon="🖨️" title="Generate Broadsheet" subtitle="Print or download the broadsheet as PDF">
        <div className="space-y-5">
          <div className="flex justify-center">
            <Button size="lg" onClick={handlePrintBroadsheet} disabled={loading || !isFormValid()}>
              {loading ? 'Loading...' : '🖨️ Print Broadsheet'}
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs text-gray-500">
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <p className="font-bold text-gray-700 mb-2">Termly Broadsheet</p>
              <ul className="space-y-1">
                <li>• Shows all subjects for selected term</li>
                <li>• Includes individual subject scores</li>
                <li>• Displays term average and position</li>
                <li>• Landscape A4 format</li>
              </ul>
            </div>
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <p className="font-bold text-gray-700 mb-2">Yearly Broadsheet</p>
              <ul className="space-y-1">
                <li>• Shows 3 term averages</li>
                <li>• Calculates annual average</li>
                <li>• Includes promotion decisions</li>
                <li>• Landscape A4 format</li>
              </ul>
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
};

export default BroadsheetGenerator;
