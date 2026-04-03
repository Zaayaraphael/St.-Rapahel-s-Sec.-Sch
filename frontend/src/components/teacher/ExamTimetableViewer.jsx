import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, getAuthConfig } from '../../config/api';

const ExamTimetableViewer = () => {
  const [examTimetables, setExamTimetables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTimetable, setSelectedTimetable] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'view'

  useEffect(() => {
    fetchExamTimetables();
  }, []);

  const fetchExamTimetables = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_ENDPOINTS.teacher.examTimetables, getAuthConfig());
      
      if (response.data.success) {
        setExamTimetables(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching exam timetables:', error);
      setError('Failed to load exam timetables');
    } finally {
      setLoading(false);
    }
  };

  const handleViewTimetable = (timetable) => {
    setSelectedTimetable(timetable);
    setViewMode('view');
  };

  const handleDownloadPDF = async (timetableId) => {
    try {
      const response = await axios.get(
        `${API_ENDPOINTS.teacher.examTimetables}/${timetableId}/pdf`,
        {
          ...getAuthConfig(),
          responseType: 'blob'
        }
      );

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `exam-timetable-${timetableId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Failed to download PDF');
    }
  };

  const handlePrint = async (timetableId) => {
    try {
      const response = await axios.get(
        `${API_ENDPOINTS.teacher.examTimetables}/${timetableId}/pdf`,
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
      alert('Failed to print exam timetable');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-lg">Loading exam timetables...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="text-red-800">{error}</div>
        <button
          onClick={fetchExamTimetables}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition"
        >
          Retry
        </button>
      </div>
    );
  }

  if (viewMode === 'view' && selectedTimetable) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            Exam Timetable - {selectedTimetable.classId?.name}
          </h2>
          <div className="flex space-x-2">
            <button
              onClick={() => handleDownloadPDF(selectedTimetable._id)}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
            >
              Download PDF
            </button>
            <button
              onClick={() => handlePrint(selectedTimetable._id)}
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
          {/* Timetable Header */}
          <div className="mb-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="font-medium text-gray-600">Class:</span>
              <p className="text-gray-900">{selectedTimetable.classId?.name}</p>
            </div>
            <div>
              <span className="font-medium text-gray-600">Session:</span>
              <p className="text-gray-900">{selectedTimetable.sessionId?.name}</p>
            </div>
            <div>
              <span className="font-medium text-gray-600">Term:</span>
              <p className="text-gray-900">{selectedTimetable.termId?.name}</p>
            </div>
            <div>
              <span className="font-medium text-gray-600">Duration:</span>
              <p className="text-gray-900">
                {new Date(selectedTimetable.examStartDate).toLocaleDateString()} - {new Date(selectedTimetable.examEndDate).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Instructions */}
          {selectedTimetable.includeInstructions && selectedTimetable.instructions && (
            <div className="mb-6">
              <h3 className="font-medium text-gray-900 mb-2">Exam Instructions:</h3>
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <p className="text-blue-800">{selectedTimetable.instructions}</p>
              </div>
            </div>
          )}

          {/* Exam Schedule */}
          <div>
            <h3 className="font-medium text-gray-900 mb-4">Exam Schedule:</h3>
            <div className="space-y-4">
              {selectedTimetable.examDays?.map((examDay, dayIndex) => (
                <div key={dayIndex} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-lg text-gray-900">
                      {examDay.dayOfWeek}, {new Date(examDay.examDate).toLocaleDateString()}
                    </h4>
                  </div>
                  
                  {examDay.papers && examDay.papers.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full border-collapse border border-gray-300">
                        <thead>
                          <tr className="bg-gray-50">
                            <th className="border border-gray-300 px-4 py-2 text-left">Time</th>
                            <th className="border border-gray-300 px-4 py-2 text-left">Subject</th>
                            <th className="border border-gray-300 px-4 py-2 text-left">Duration</th>
                          </tr>
                        </thead>
                        <tbody>
                          {examDay.papers
                            .sort((a, b) => a.paperOrder - b.paperOrder)
                            .map((paper, paperIndex) => (
                              <tr key={paperIndex}>
                                <td className="border border-gray-300 px-4 py-2">
                                  {paper.startTime} - {paper.endTime}
                                </td>
                                <td className="border border-gray-300 px-4 py-2 font-medium">
                                  {paper.subjectId?.name}
                                </td>
                                <td className="border border-gray-300 px-4 py-2">
                                  {paper.duration}
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-gray-500 italic">No exams scheduled for this day</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Exam Timetables</h2>
        <button
          onClick={fetchExamTimetables}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
        >
          Refresh
        </button>
      </div>

      {examTimetables.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <div className="text-gray-600 text-lg">No exam timetables available</div>
          <p className="text-gray-500 mt-2">
            No exam timetables have been created yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {examTimetables.map((timetable) => (
            <div
              key={timetable._id}
              className="bg-white rounded-lg shadow-md border border-gray-200 p-6"
            >
              <div className="space-y-2 mb-4">
                <div>
                  <span className="text-sm font-medium text-gray-600">Class:</span>
                  <p className="text-gray-900 font-medium">{timetable.classId?.name}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Session:</span>
                  <p className="text-gray-900">{timetable.sessionId?.name}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Term:</span>
                  <p className="text-gray-900">{timetable.termId?.name}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Duration:</span>
                  <p className="text-gray-900">
                    {new Date(timetable.examStartDate).toLocaleDateString()} - {new Date(timetable.examEndDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">Exam Days:</span>
                  <p className="text-gray-900">{timetable.examDays?.length || 0}</p>
                </div>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => handleViewTimetable(timetable)}
                  className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition text-sm"
                >
                  View
                </button>
                <button
                  onClick={() => handleDownloadPDF(timetable._id)}
                  className="flex-1 px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition text-sm"
                >
                  Download
                </button>
                <button
                  onClick={() => handlePrint(timetable._id)}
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

export default ExamTimetableViewer;