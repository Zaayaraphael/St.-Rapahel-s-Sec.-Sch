import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, getAuthConfig, getFileUrl } from '../../config/api';

const YearlyResults = () => {
  const [results, setResults] = useState(null);
  const [accessStatus, setAccessStatus] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAccessStatus();
    fetchSessions();
  }, []);

  const fetchAccessStatus = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.student.accessStatus, getAuthConfig());
      
      if (response.data.success) {
        setAccessStatus(response.data.data);
        
        // If access is enabled and we have active session, set it as selected
        if (response.data.data.yearlyAccess && response.data.data.activeSession) {
          setSelectedSession(response.data.data.activeSession);
        }
      }
    } catch (error) {
      console.error('Error fetching access status:', error);
      setError('Failed to check result access status');
    } finally {
      setLoading(false);
    }
  };

  const fetchSessions = async () => {
    try {
      // This would typically come from an admin endpoint, but for now we'll use mock data
      // In a real implementation, you'd fetch available sessions
      setSessions([
        { _id: '1', name: '2024/2025' },
        { _id: '2', name: '2025/2026' }
      ]);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const fetchResults = async (sessionId) => {
    if (!sessionId) return;

    try {
      setLoading(true);
      setError('');
      
      const response = await axios.get(
        API_ENDPOINTS.student.yearlyResults(sessionId),
        getAuthConfig()
      );
      
      if (response.data.success) {
        setResults(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching results:', error);
      if (error.response?.status === 404) {
        setError('No yearly results found for the selected session');
      } else {
        setError('Failed to load yearly results');
      }
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSessionChange = (e) => {
    const sessionId = e.target.value;
    setSelectedSession(sessionId);
    if (sessionId) {
      fetchResults(sessionId);
    }
  };

  const handleDownloadResult = async () => {
    if (!results || !accessStatus?.yearlyAccess) return;

    try {
      const response = await axios.get(
        API_ENDPOINTS.student.yearlyResults(selectedSession),
        {
          ...getAuthConfig(),
          responseType: 'blob'
        }
      );

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `yearly-result-${results.student.studentId}-${results.session}.pdf`;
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
    if (!results || !accessStatus?.yearlyAccess) return;

    try {
      const response = await axios.get(
        API_ENDPOINTS.student.yearlyResults(selectedSession),
        {
          ...getAuthConfig(),
          responseType: 'blob'
        }
      );

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const printWindow = window.open(url);
      printWindow.onload = () => {
        printWindow.print();
      };
    } catch (error) {
      console.error('Error printing result:', error);
      alert('Failed to print result');
    }
  };

  const getPromotionColor = (decision) => {
    return decision?.includes('PROMOTED') 
      ? 'text-green-600 bg-green-50' 
      : 'text-red-600 bg-red-50';
  };

  const getAverageColor = (average) => {
    if (average >= 75) return 'text-green-600 bg-green-50';
    if (average >= 65) return 'text-blue-600 bg-blue-50';
    if (average >= 55) return 'text-yellow-600 bg-yellow-50';
    if (average >= 40) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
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
        <h2 className="text-2xl font-bold text-gray-900">Yearly Results</h2>
        {results && accessStatus?.yearlyAccess && (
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

      {/* Session Selection */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Select Session</h3>
        <div className="max-w-md">
          <label htmlFor="session" className="block text-sm font-medium text-gray-700 mb-1">
            Academic Session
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
      </div>

      {/* Access Control Message */}
      {accessStatus && !accessStatus.yearlyAccess && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">
                Yearly Result Printing Disabled
              </h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>
                  Yearly result printing is currently disabled by the school administration. 
                  You can view your yearly results but cannot download or print them at this time.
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
                <p className="text-gray-600">{results.student.class} • {results.session}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              <div className={`rounded-lg p-4 ${getAverageColor(results.annualAverage)}`}>
                <p className="text-sm font-medium">Annual Average</p>
                <p className="text-3xl font-bold">{results.annualAverage?.toFixed(2)}%</p>
              </div>
              <div className={`rounded-lg p-4 ${getPromotionColor(results.promotionDecision)}`}>
                <p className="text-sm font-medium">Promotion Decision</p>
                <p className="text-lg font-bold">{results.promotionDecision}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm font-medium text-gray-600">Academic Session</p>
                <p className="text-xl font-bold text-gray-900">{results.session}</p>
              </div>
            </div>
          </div>

          {/* Term Averages */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Term Performance Summary</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {results.termAverages?.map((termData, index) => (
                  <div key={index} className="text-center">
                    <div className={`rounded-lg p-6 ${getAverageColor(termData.average)}`}>
                      <h4 className="text-lg font-semibold mb-2">{termData.term}</h4>
                      <p className="text-3xl font-bold">{termData.average?.toFixed(2)}%</p>
                      <p className="text-sm mt-2 opacity-75">Term Average</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Performance Chart Visualization */}
              <div className="mt-8">
                <h4 className="text-md font-medium text-gray-900 mb-4">Performance Trend</h4>
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-end justify-between h-32 space-x-4">
                    {results.termAverages?.map((termData, index) => (
                      <div key={index} className="flex-1 flex flex-col items-center">
                        <div 
                          className="w-full bg-blue-500 rounded-t-md transition-all duration-500"
                          style={{ 
                            height: `${(termData.average / 100) * 100}%`,
                            minHeight: '4px'
                          }}
                        ></div>
                        <div className="mt-2 text-center">
                          <p className="text-xs font-medium text-gray-700">{termData.term}</p>
                          <p className="text-sm font-bold text-blue-600">{termData.average?.toFixed(1)}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Performance Analysis */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Performance Analysis</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-3">Academic Performance</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Highest Term Average:</span>
                      <span className="font-medium">
                        {Math.max(...(results.termAverages?.map(t => t.average) || [0])).toFixed(2)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Lowest Term Average:</span>
                      <span className="font-medium">
                        {Math.min(...(results.termAverages?.map(t => t.average) || [0])).toFixed(2)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Annual Average:</span>
                      <span className="font-bold text-blue-600">{results.annualAverage?.toFixed(2)}%</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-md font-medium text-gray-900 mb-3">Promotion Status</h4>
                  <div className={`p-4 rounded-lg ${getPromotionColor(results.promotionDecision)}`}>
                    <p className="font-bold text-lg">{results.promotionDecision}</p>
                    <p className="text-sm mt-1">
                      {results.promotionDecision?.includes('PROMOTED') 
                        ? 'Congratulations! You have been promoted to the next class.'
                        : 'You need to repeat this class. Please work harder next session.'
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Grade Scale Reference */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="text-md font-medium text-gray-900 mb-3">Grade Scale Reference</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                  <div className="text-center">
                    <span className="inline-block px-2 py-1 bg-green-100 text-green-800 rounded">75-100%</span>
                    <p className="mt-1">Excellent</p>
                  </div>
                  <div className="text-center">
                    <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 rounded">65-74%</span>
                    <p className="mt-1">Very Good</p>
                  </div>
                  <div className="text-center">
                    <span className="inline-block px-2 py-1 bg-yellow-100 text-yellow-800 rounded">55-64%</span>
                    <p className="mt-1">Good</p>
                  </div>
                  <div className="text-center">
                    <span className="inline-block px-2 py-1 bg-orange-100 text-orange-800 rounded">40-54%</span>
                    <p className="mt-1">Fair</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* No Results Message */}
      {!results && !loading && !error && selectedSession && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <div className="text-gray-600 text-lg">No yearly results available</div>
          <p className="text-gray-500 mt-2">
            Yearly results for the selected session have not been compiled yet.
          </p>
        </div>
      )}
    </div>
  );
};

export default YearlyResults;