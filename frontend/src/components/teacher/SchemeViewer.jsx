import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, getAuthConfig } from '../../config/api';

const SchemeViewer = () => {
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedScheme, setSelectedScheme] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'view'

  useEffect(() => {
    fetchSchemes();
  }, []);

  const fetchSchemes = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_ENDPOINTS.teacher.schemes, getAuthConfig());
      
      if (response.data.success) {
        setSchemes(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching schemes:', error);
      setError('Failed to load schemes of work');
    } finally {
      setLoading(false);
    }
  };

  const handleViewScheme = (scheme) => {
    setSelectedScheme(scheme);
    setViewMode('view');
  };

  const handleDownloadPDF = async (schemeId) => {
    try {
      const response = await axios.get(
        `${API_ENDPOINTS.teacher.schemes}/${schemeId}/pdf`,
        {
          ...getAuthConfig(),
          responseType: 'blob'
        }
      );

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `scheme-of-work-${schemeId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Failed to download PDF');
    }
  };

  const handlePrint = async (schemeId) => {
    try {
      const response = await axios.get(
        `${API_ENDPOINTS.teacher.schemes}/${schemeId}/pdf`,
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
      console.error('Error printing:', error);
      alert('Failed to print scheme of work');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-lg">Loading schemes of work...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="text-red-800">{error}</div>
        <button
          onClick={fetchSchemes}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition"
        >
          Retry
        </button>
      </div>
    );
  }

  if (viewMode === 'view' && selectedScheme) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            Scheme of Work - {selectedScheme.subjectId?.name}
          </h2>
          <div className="flex space-x-2">
            <button
              onClick={() => handleDownloadPDF(selectedScheme._id)}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
            >
              Download PDF
            </button>
            <button
              onClick={() => handlePrint(selectedScheme._id)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
            >
              Print
            </button>
            <button
              onClick={() => setViewMode('list')}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition"
            >
              ← Back to List
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          {/* Scheme Header */}
          <div className="mb-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-600">Subject:</span>
              <p className="text-gray-900">{selectedScheme.subjectId?.name}</p>
            </div>
            <div>
              <span className="font-medium text-gray-600">Class:</span>
              <p className="text-gray-900">{selectedScheme.classId?.name}</p>
            </div>
            <div>
              <span className="font-medium text-gray-600">Session:</span>
              <p className="text-gray-900">{selectedScheme.sessionId?.name}</p>
            </div>
            <div>
              <span className="font-medium text-gray-600">Term:</span>
              <p className="text-gray-900">{selectedScheme.termId?.name}</p>
            </div>
          </div>

          {/* Teaching Methods */}
          {selectedScheme.teachingMethods && (
            <div className="mb-4">
              <h3 className="font-medium text-gray-900 mb-2">Teaching Methods:</h3>
              <p className="text-gray-700 bg-gray-50 p-3 rounded-md">
                {selectedScheme.teachingMethods}
              </p>
            </div>
          )}

          {/* Assessment Methods */}
          {selectedScheme.assessmentMethods && (
            <div className="mb-4">
              <h3 className="font-medium text-gray-900 mb-2">Assessment Methods:</h3>
              <p className="text-gray-700 bg-gray-50 p-3 rounded-md">
                {selectedScheme.assessmentMethods}
              </p>
            </div>
          )}

          {/* Resources Required */}
          {selectedScheme.resourcesRequired && (
            <div className="mb-6">
              <h3 className="font-medium text-gray-900 mb-2">Resources Required:</h3>
              <p className="text-gray-700 bg-gray-50 p-3 rounded-md">
                {selectedScheme.resourcesRequired}
              </p>
            </div>
          )}

          {/* Weekly Breakdown */}
          <div>
            <h3 className="font-medium text-gray-900 mb-4">Weekly Breakdown:</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-300 px-4 py-2 text-left">Week</th>
                    <th className="border border-gray-300 px-4 py-2 text-left">Date Range</th>
                    <th className="border border-gray-300 px-4 py-2 text-left">Topic</th>
                    <th className="border border-gray-300 px-4 py-2 text-left">Sub-Topics</th>
                    <th className="border border-gray-300 px-4 py-2 text-left">Learning Outcomes</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedScheme.weeks?.map((week) => (
                    <tr key={week.weekNumber}>
                      <td className="border border-gray-300 px-4 py-2 font-medium">
                        Week {week.weekNumber}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {new Date(week.startDate).toLocaleDateString()} - {new Date(week.endDate).toLocaleDateString()}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {week.topic}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {week.subTopics}
                      </td>
                      <td className="border border-gray-300 px-4 py-2">
                        {week.learningOutcomes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Schemes of Work</h2>
        <button
          onClick={fetchSchemes}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
        >
          Refresh
        </button>
      </div>

      {schemes.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <div className="text-gray-600 text-lg">No schemes of work available</div>
          <p className="text-gray-500 mt-2">
            No schemes of work have been created for your subjects yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {schemes.map((scheme) => (
            <div
              key={scheme._id}
              className="bg-white rounded-lg shadow-md border border-gray-200 p-6"
            >
              <div className="space-y-2 mb-4">
                <div>
                  <span className="text-sm font-medium text-gray-600">Subject:</span>
                  <p className="text-gray-900 font-medium">{scheme.subjectId?.name}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Class:</span>
                  <p className="text-gray-900">{scheme.classId?.name}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Session:</span>
                  <p className="text-gray-900">{scheme.sessionId?.name}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Term:</span>
                  <p className="text-gray-900">{scheme.termId?.name}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Weeks:</span>
                  <p className="text-gray-900">{scheme.weeks?.length || 0}</p>
                </div>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => handleViewScheme(scheme)}
                  className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition text-sm"
                >
                  View
                </button>
                <button
                  onClick={() => handleDownloadPDF(scheme._id)}
                  className="flex-1 px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition text-sm"
                >
                  Download
                </button>
                <button
                  onClick={() => handlePrint(scheme._id)}
                  className="flex-1 px-3 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition text-sm"
                >
                  Print
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SchemeViewer;