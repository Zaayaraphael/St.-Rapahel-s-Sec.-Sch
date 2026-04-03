import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';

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
      setSessions(response.data);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.classes, config);
      setClasses(response.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const handleGenerateBroadsheet = async () => {
    if (!selectedSession || !selectedClass) {
      setMessage('Error: Please select session and class');
      return;
    }

    if (broadsheetType === 'termly' && !selectedTerm) {
      setMessage('Error: Please select term for termly broadsheet');
      return;
    }

    setLoading(true);
    try {
      let response;
      let filename;
      
      if (broadsheetType === 'termly') {
        response = await axios.get(
          API_ENDPOINTS.exam.termlyBroadsheet(selectedClass, selectedTerm, selectedSession),
          {
            ...config,
            responseType: 'blob'
          }
        );
        
        const className = classes.find(c => c._id === selectedClass)?.name || 'Class';
        const sessionName = sessions.find(s => s._id === selectedSession)?.name || 'Session';
        const termName = getSelectedTerms().find(t => t._id === selectedTerm)?.name || 'Term';
        filename = `Termly_Broadsheet_${className}_${termName}_${sessionName}.pdf`;
      } else {
        response = await axios.get(
          API_ENDPOINTS.exam.yearlyBroadsheet(selectedClass, selectedSession),
          {
            ...config,
            responseType: 'blob'
          }
        );
        
        const className = classes.find(c => c._id === selectedClass)?.name || 'Class';
        const sessionName = sessions.find(s => s._id === selectedSession)?.name || 'Session';
        filename = `Yearly_Broadsheet_${className}_${sessionName}.pdf`;
      }

      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setMessage('Broadsheet generated and downloaded successfully');
    } catch (error) {
      setMessage('Error generating broadsheet: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handlePreviewBroadsheet = async () => {
    if (!selectedSession || !selectedClass) {
      setMessage('Error: Please select session and class');
      return;
    }

    if (broadsheetType === 'termly' && !selectedTerm) {
      setMessage('Error: Please select term for termly broadsheet');
      return;
    }

    setLoading(true);
    try {
      let response;
      
      if (broadsheetType === 'termly') {
        response = await axios.get(
          API_ENDPOINTS.exam.termlyBroadsheet(selectedClass, selectedTerm, selectedSession),
          {
            ...config,
            params: { preview: true },
            responseType: 'blob'
          }
        );
      } else {
        response = await axios.get(
          API_ENDPOINTS.exam.yearlyBroadsheet(selectedClass, selectedSession),
          {
            ...config,
            params: { preview: true },
            responseType: 'blob'
          }
        );
      }

      // Open PDF in new tab for preview
      const url = window.URL.createObjectURL(new Blob([response.data]));
      window.open(url, '_blank');
      window.URL.revokeObjectURL(url);

      setMessage('Broadsheet preview opened in new tab');
    } catch (error) {
      setMessage('Error previewing broadsheet: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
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

      {/* Preview Section */}
      {isFormValid() && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Broadsheet Preview</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="text-center mb-4">
              <h4 className="text-xl font-bold">ST. RAPHAEL'S SECONDARY SCHOOL, USHONGO</h4>
              <p className="text-gray-600">
                {broadsheetType === 'termly' ? 'Termly Broadsheet' : 'Yearly Broadsheet'}
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm mb-4">
              <div>
                <span className="font-medium">Session:</span> {sessions.find(s => s._id === selectedSession)?.name}
              </div>
              {broadsheetType === 'termly' && (
                <div>
                  <span className="font-medium">Term:</span> {getSelectedTerms().find(t => t._id === selectedTerm)?.name}
                </div>
              )}
              <div>
                <span className="font-medium">Class:</span> {classes.find(c => c._id === selectedClass)?.name}
              </div>
            </div>

            <div className="border border-gray-300 rounded overflow-x-auto">
              <table className="min-w-full text-xs">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-2 py-2 text-left border-r">S/N</th>
                    <th className="px-2 py-2 text-left border-r">ID Number</th>
                    <th className="px-2 py-2 text-left border-r">Names</th>
                    {broadsheetType === 'termly' ? (
                      <>
                        <th className="px-2 py-2 text-center border-r">English</th>
                        <th className="px-2 py-2 text-center border-r">Mathematics</th>
                        <th className="px-2 py-2 text-center border-r">Physics</th>
                        <th className="px-2 py-2 text-center border-r">Average</th>
                        <th className="px-2 py-2 text-center">Position</th>
                      </>
                    ) : (
                      <>
                        <th className="px-2 py-2 text-center border-r">1st Term</th>
                        <th className="px-2 py-2 text-center border-r">2nd Term</th>
                        <th className="px-2 py-2 text-center border-r">3rd Term</th>
                        <th className="px-2 py-2 text-center border-r">Annual Avg</th>
                        <th className="px-2 py-2 text-center border-r">Grade</th>
                        <th className="px-2 py-2 text-center">Decision</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 3].map((num) => (
                    <tr key={num} className="border-t">
                      <td className="px-2 py-2 border-r">{num}</td>
                      <td className="px-2 py-2 border-r">AAA/2025/{num.toString().padStart(3, '0')}</td>
                      <td className="px-2 py-2 border-r">Student Name {num}</td>
                      {broadsheetType === 'termly' ? (
                        <>
                          <td className="px-2 py-2 border-r text-center">{75 + num}</td>
                          <td className="px-2 py-2 border-r text-center">{70 + num}</td>
                          <td className="px-2 py-2 border-r text-center">{68 + num}</td>
                          <td className="px-2 py-2 border-r text-center">{71 + num}</td>
                          <td className="px-2 py-2 text-center">{num}</td>
                        </>
                      ) : (
                        <>
                          <td className="px-2 py-2 border-r text-center">{75 + num}</td>
                          <td className="px-2 py-2 border-r text-center">{70 + num}</td>
                          <td className="px-2 py-2 border-r text-center">{68 + num}</td>
                          <td className="px-2 py-2 border-r text-center">{71 + num}</td>
                          <td className="px-2 py-2 border-r text-center">B2</td>
                          <td className="px-2 py-2 text-center">PROMOTED</td>
                        </>
                      )}
                    </tr>
                  ))}
                  <tr className="text-gray-400 text-xs">
                    <td colSpan={broadsheetType === 'termly' ? 8 : 9} className="px-2 py-2 text-center">
                      ... (All students in class will be listed)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handlePreviewBroadsheet}
            disabled={loading || !isFormValid()}
            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 flex items-center justify-center"
          >
            {loading ? (
              <span>Processing...</span>
            ) : (
              <>
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                Preview Broadsheet
              </>
            )}
          </button>

          <button
            onClick={handleGenerateBroadsheet}
            disabled={loading || !isFormValid()}
            className="flex-1 px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 flex items-center justify-center"
          >
            {loading ? (
              <span>Generating...</span>
            ) : (
              <>
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Download Broadsheet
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