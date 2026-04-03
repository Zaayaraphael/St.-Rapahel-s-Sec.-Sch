import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';
import { printPdf } from '../../utils/printPdf';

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

  useEffect(() => {
    fetchSessions();
    fetchClasses();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.sessions, config);
      setSessions(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.classes, config);
      setClasses(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const handlePrintBroadsheet = async () => {
    if (!selectedSession || !selectedClass) {
      setMessage('Error: Please select session and class'); return;
    }
    if (broadsheetType === 'termly' && !selectedTerm) {
      setMessage('Error: Please select term for termly broadsheet'); return;
    }
    setLoading(true);
    try {
      const className = classes.find(c => c._id === selectedClass)?.name || 'Class';
      const sessionName = sessions.find(s => s._id === selectedSession)?.name || 'Session';
      let filename;
      let fetchFn;
      if (broadsheetType === 'termly') {
        const termName = getSelectedTerms().find(t => t._id === selectedTerm)?.name || 'Term';
        filename = `Termly_Broadsheet_${className}_${termName}_${sessionName}.pdf`;
        fetchFn = () => axios.get(
          API_ENDPOINTS.exam.termlyBroadsheet(selectedClass, selectedTerm, selectedSession),
          { ...config, responseType: 'blob' }
        );
      } else {
        filename = `Yearly_Broadsheet_${className}_${sessionName}.pdf`;
        fetchFn = () => axios.get(
          API_ENDPOINTS.exam.yearlyBroadsheet(selectedClass, selectedSession),
          { ...config, responseType: 'blob' }
        );
      }
      await printPdf(fetchFn, filename);
      setMessage('');
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally { setLoading(false); }
  };

  const getSelectedTerms = () => {
    const session = sessions.find(s => s._id === selectedSession);
    return session?.terms || [];
  };

  const isFormValid = () => {
    if (broadsheetType === 'termly') {
      return selectedSession && selectedTerm && selectedClass;
    }
    return selectedSession && selectedClass;
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Broadsheet Generator</h2>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Broadsheet Type Selection */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Select Broadsheet Type</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {broadsheetTypes.map((type) => (
            <div
              key={type.value}
              className={`p-4 border-2 rounded-lg cursor-pointer transition ${
                broadsheetType === type.value
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setBroadsheetType(type.value)}
            >
              <div className="flex items-center mb-2">
                <input
                  type="radio"
                  name="broadsheetType"
                  value={type.value}
                  checked={broadsheetType === type.value}
                  onChange={(e) => setBroadsheetType(e.target.value)}
                  className="mr-3"
                />
                <h4 className="font-medium text-gray-900">{type.label}</h4>
              </div>
              <p className="text-sm text-gray-600">{type.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Selection Form */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Select Parameters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Session *</label>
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

          {broadsheetType === 'termly' && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Term *</label>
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
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700">Class *</label>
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

      {/* Info Section */}
      {isFormValid() && (
        <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg text-sm text-blue-800">
          <p className="font-medium mb-1">Ready to generate</p>
          <p>
            {broadsheetType === 'termly' ? 'Termly' : 'Yearly'} broadsheet for{' '}
            <strong>{classes.find(c => c._id === selectedClass)?.name}</strong>
            {broadsheetType === 'termly' && <> — <strong>{getSelectedTerms().find(t => t._id === selectedTerm)?.name}</strong></>}
            {' '}— <strong>{sessions.find(s => s._id === selectedSession)?.name}</strong>.
            Click Preview or Download below.
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handlePrintBroadsheet}
            disabled={loading || !isFormValid()}
            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center gap-2"
          >
            {loading ? 'Loading...' : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                Print Broadsheet
              </>
            )}
          </button>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p><strong>Termly Broadsheet:</strong></p>
              <ul className="text-xs mt-1 space-y-1">
                <li>• Shows all subjects for selected term</li>
                <li>• Includes individual subject scores</li>
                <li>• Displays term average and position</li>
                <li>• Landscape A4 format</li>
              </ul>
            </div>
            <div>
              <p><strong>Yearly Broadsheet:</strong></p>
              <ul className="text-xs mt-1 space-y-1">
                <li>• Shows 3 term averages</li>
                <li>• Calculates annual average</li>
                <li>• Includes promotion decisions</li>
                <li>• Landscape A4 format</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BroadsheetGenerator;