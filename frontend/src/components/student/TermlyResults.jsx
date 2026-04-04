import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, getAuthConfig, getFileUrl } from '../../config/api';
import { openOrDownloadPdf } from '../../utils/printPdf';

const TermlyResults = () => {
  const [results, setResults] = useState(null);
  const [accessStatus, setAccessStatus] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [terms, setTerms] = useState([]);
  const [selectedSession, setSelectedSession] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAccessStatus();
    fetchSessionsAndTerms();
  }, []);

  const fetchAccessStatus = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.student.accessStatus, getAuthConfig());
      
      if (response.data.success) {
        setAccessStatus(response.data.data);
        
        // If access is enabled and we have active session/term, fetch results
        if (response.data.data.termlyAccess && response.data.data.activeSession && response.data.data.activeTerm) {
          // We'll need to get session and term IDs - for now use the names
          setSelectedSession(response.data.data.activeSession);
          setSelectedTerm(response.data.data.activeTerm);
        }
      }
    } catch (error) {
      console.error('Error fetching access status:', error);
      setError('Failed to check result access status');
    } finally {
      setLoading(false);
    }
  };

  const fetchSessionsAndTerms = async () => {
    try {
      // This would typically come from an admin endpoint, but for now we'll use mock data
      // In a real implementation, you'd fetch available sessions and terms
      setSessions([
        { _id: '1', name: '2024/2025' },
        { _id: '2', name: '2025/2026' }
      ]);
      setTerms([
        { _id: '1', name: 'First Term' },
        { _id: '2', name: 'Second Term' },
        { _id: '3', name: 'Third Term' }
      ]);
    } catch (error) {
      console.error('Error fetching sessions and terms:', error);
    }
  };

  const fetchResults = async (sessionId, termId) => {
    if (!sessionId || !termId) return;

    try {
      setLoading(true);
      setError('');
      
      const response = await axios.get(
        API_ENDPOINTS.student.termlyResults(sessionId, termId),
        getAuthConfig()
      );
      
      if (response.data.success) {
        setResults(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching results:', error);
      if (error.response?.status === 404) {
        setError('No results found for the selected session and term');
      } else {
        setError('Failed to load results');
      }
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSessionChange = (e) => {
    const sessionId = e.target.value;
    setSelectedSession(sessionId);
    if (sessionId && selectedTerm) {
      fetchResults(sessionId, selectedTerm);
    }
  };

  const handleTermChange = (e) => {
    const termId = e.target.value;
    setSelectedTerm(termId);
    if (selectedSession && termId) {
      fetchResults(selectedSession, termId);
    }
  };

  const handleDownloadResult = async () => {
    if (!results || !accessStatus?.termlyAccess) return;

    try {
      const response = await axios.get(
        API_ENDPOINTS.student.termlyResults(selectedSession, selectedTerm),
        {
          ...getAuthConfig(),
          responseType: 'blob'
        }
      );

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `termly-result-${results.student.studentId}-${results.session}-${results.term}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading result:', error);
      alert('Failed to download result');
    }
  };

  const handlePrintResult = async () => {
    if (!results || !accessStatus?.termlyAccess) return;

    try {
      const response = await axios.get(
        API_ENDPOINTS.student.termlyResults(selectedSession, selectedTerm),
        {
          ...getAuthConfig(),
          responseType: 'blob'
        }
      );

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const filename = `termly-result-${results.student.studentId}-${results.session}-${results.term}.pdf`;
      openOrDownloadPdf(blob, filename);
    } catch (error) {
      console.error('Error printing result:', error);
      alert('Failed to print result');
    }
  };

  const getGradeColor = (grade) => {
    const gradeColors = {
      'A1': 'text-green-600 bg-green-50',
      'B2': 'text-blue-600 bg-blue-50',
      'B3': 'text-blue-600 bg-blue-50',
      'C4': 'text-yellow-600 bg-yellow-50',
      'C5': 'text-yellow-600 bg-yellow-50',
      'C6': 'text-orange-600 bg-orange-50',
      'D7': 'text-red-600 bg-red-50',
      'E8': 'text-red-600 bg-red-50',
      'F9': 'text-red-800 bg-red-100'
    };
    return gradeColors[grade] || 'text-gray-600 bg-gray-50';
  };

  if (loading && !results) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Termly Results</h2>
        {results && accessStatus?.termlyAccess && (
          <div className="flex space-x-2">
            <button
              onClick={handleDownloadResult}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
            >
              Download PDF
            </button>
            <button
              onClick={handlePrintResult}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
            >
              Print
            </button>
          </div>
        )}
      </div>

      {/* Session and Term Selection */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Select Session and Term</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="session" className="block text-sm font-medium text-gray-700 mb-1">
              Session
            </label>
            <select
              id="session"
              value={selectedSession}
              onChange={handleSessionChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select Session</option>
              {sessions.map((session) => (
                <option key={session._id} value={session._id}>
                  {session.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="term" className="block text-sm font-medium text-gray-700 mb-1">
              Term
            </label>
            <select
              id="term"
              value={selectedTerm}
              onChange={handleTermChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select Term</option>
              {terms.map((term) => (
                <option key={term._id} value={term._id}>
                  {term.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Access Control Message */}
      {accessStatus && !accessStatus.termlyAccess && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Result Printing Disabled
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>
                  Result printing is currently disabled by the school administration. 
                  You can view your results but cannot download or print them at this time.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="text-red-800">{error}</div>
        </div>
      )}

      {/* Results Display */}
      {results && (
        <div className="space-y-6">
          {/* Student Info Header */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center space-x-4 mb-4">
              {results.student.photo && (
                <img
                  src={getFileUrl(results.student.photo)}
                  alt={`${results.student.firstName} ${results.student.lastName}`}
                  className="w-16 h-16 rounded-full object-cover"
                />
              )}
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {results.student.firstName} {results.student.middleName} {results.student.lastName}
                </h3>
                <p className="text-blue-600 font-medium">{results.student.studentId}</p>
                <p className="text-gray-600">{results.student.class} • {results.session} • {results.term}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="bg-blue-50 rounded-lg p-3">
                <p className="text-sm text-blue-600 font-medium">Student Average</p>
                <p className="text-2xl font-bold text-blue-900">{results.studentAverage?.toFixed(1)}%</p>
              </div>
              <div className="bg-green-50 rounded-lg p-3">
                <p className="text-sm text-green-600 font-medium">Decision</p>
                <p className={`text-lg font-bold ${results.decision === 'PASS' ? 'text-green-900' : 'text-red-900'}`}>
                  {results.decision}
                </p>
              </div>
              <div className="bg-purple-50 rounded-lg p-3">
                <p className="text-sm text-purple-600 font-medium">Attendance</p>
                <p className="text-lg font-bold text-purple-900">{results.attendance?.percentage?.toFixed(1)}%</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-sm text-gray-600 font-medium">Days Present</p>
                <p className="text-lg font-bold text-gray-900">
                  {results.attendance?.daysPresent}/{results.attendance?.daysOpened}
                </p>
              </div>
            </div>
          </div>

          {/* Subjects Analysis */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Subjects Analysis</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                    <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">CA1</th>
                    <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">CA2</th>
                    <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">CA3</th>
                    <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Exam</th>
                    <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                    <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Grade</th>
                    <th className="px-3 py-3 text-center text-xs font-medium text-blue-600 uppercase tracking-wider bg-blue-50">Highest</th>
                    <th className="px-3 py-3 text-center text-xs font-medium text-red-600 uppercase tracking-wider bg-red-50">Lowest</th>
                    <th className="px-3 py-3 text-center text-xs font-medium text-purple-600 uppercase tracking-wider bg-purple-50">Avg</th>
                    <th className="px-3 py-3 text-center text-xs font-medium text-green-600 uppercase tracking-wider bg-green-50">Position</th>
                    <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Remark</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {results.scores?.map((score, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                        {score.subject}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-700 text-center">{score.ca1}</td>
                      <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-700 text-center">{score.ca2}</td>
                      <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-700 text-center">{score.ca3}</td>
                      <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-700 text-center">{score.exam}</td>
                      <td className="px-3 py-3 whitespace-nowrap text-sm font-bold text-gray-900 text-center">{score.total}</td>
                      <td className="px-3 py-3 whitespace-nowrap text-center">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getGradeColor(score.grade)}`}>
                          {score.grade}
                        </span>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-sm font-medium text-blue-700 text-center bg-blue-50">
                        {score.classHighest ?? '-'}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-sm font-medium text-red-700 text-center bg-red-50">
                        {score.classLowest ?? '-'}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-sm font-medium text-purple-700 text-center bg-purple-50">
                        {score.classAverage ?? '-'}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-center bg-green-50">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-800 text-xs font-bold">
                          {score.positionInClass ?? '-'}
                        </span>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-700 text-center">{score.remark}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Legend */}
            <div className="px-6 py-3 bg-gray-50 border-t border-gray-200 flex flex-wrap gap-4 text-xs text-gray-600">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-blue-100 inline-block"></span> Highest in Class</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-100 inline-block"></span> Lowest in Class</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-purple-100 inline-block"></span> Class Average</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-green-100 inline-block"></span> Position in Class</span>
            </div>
          </div>

          {/* Ratings */}
          {results.ratings && (
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Behavioral Ratings</h3>
                <p className="text-sm text-gray-600">Scale: 0-5 (5 being excellent)</p>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {Object.entries(results.ratings).map(([trait, rating]) => (
                    <div key={trait} className="text-center">
                      <p className="text-sm font-medium text-gray-700 capitalize">
                        {trait.replace(/([A-Z])/g, ' $1').trim()}
                      </p>
                      <div className="mt-1">
                        <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                          rating >= 4 ? 'bg-green-100 text-green-800' :
                          rating >= 3 ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {rating}/5
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Comments */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Comments</h3>
            </div>
            <div className="p-6 space-y-4">
              {results.classTeacherComment && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Class Teacher's Comment:</h4>
                  <p className="text-gray-900 bg-gray-50 p-3 rounded-md">{results.classTeacherComment}</p>
                </div>
              )}
              {results.principalComment && (
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Principal's Comment:</h4>
                  <p className="text-gray-900 bg-blue-50 p-3 rounded-md">{results.principalComment}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* No Results Message */}
      {!results && !loading && !error && selectedSession && selectedTerm && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <div className="text-gray-600 text-lg">No results available</div>
          <p className="text-gray-500 mt-2">
            Results for the selected session and term have not been published yet.
          </p>
        </div>
      )}
    </div>
  );
};

export default TermlyResults;