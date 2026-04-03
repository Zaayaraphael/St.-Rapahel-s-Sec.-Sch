import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, getAuthConfig } from '../../config/api';

const TimetableViewer = () => {
  const [timetables, setTimetables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTimetable, setSelectedTimetable] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'view'

  useEffect(() => {
    fetchTimetables();
  }, []);

  const fetchTimetables = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_ENDPOINTS.teacher.timetables, getAuthConfig());
      
      if (response.data.success) {
        setTimetables(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching timetables:', error);
      setError('Failed to load timetables');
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
        `${API_ENDPOINTS.teacher.timetables}/${timetableId}/pdf`,
        {
          ...getAuthConfig(),
          responseType: 'blob'
        }
      );

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `timetable-${timetableId}.pdf`;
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
        `${API_ENDPOINTS.teacher.timetables}/${timetableId}/pdf`,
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
      alert('Failed to print timetable');
    }
  };

  const renderTimetableGrid = (timetable) => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const timeSlots = {};
    
    // Group slots by time
    timetable.slots?.forEach(slot => {
      const timeKey = `${slot.startTime}-${slot.endTime}`;
      if (!timeSlots[timeKey]) {
        timeSlots[timeKey] = {};
      }
      timeSlots[timeKey][slot.dayOfWeek] = slot;
    });

    return (
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse border border-gray-300">
          <thead>
            <tr className="bg-gray-50">
              <th className="border border-gray-300 px-4 py-2 text-left">Time</th>
              {days.map(day => (
                <th key={day} className="border border-gray-300 px-4 py-2 text-center">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(timeSlots).map(([timeKey, daySlots]) => (
              <tr key={timeKey}>
                <td className="border border-gray-300 px-4 py-2 font-medium bg-gray-50">
                  {timeKey}
                </td>
                {days.map(day => {
                  const slot = daySlots[day];
                  return (
                    <td key={day} className="border border-gray-300 px-4 py-2 text-center">
                      {slot ? (
                        <div>
                          <div className="font-medium">
                            {slot.subjectId?.name || slot.slotType}
                          </div>
                          {slot.teacherId && (
                            <div className="text-sm text-gray-600">
                              {slot.teacherId.firstName} {slot.teacherId.lastName}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-lg">Loading timetables...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="text-red-800">{error}</div>
        <button
          onClick={fetchTimetables}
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
            Timetable - {selectedTimetable.classId?.name}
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
          <div className="mb-4 grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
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
          </div>

          {renderTimetableGrid(selectedTimetable)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Class Timetables</h2>
        <button
          onClick={fetchTimetables}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
        >
          Refresh
        </button>
      </div>

      {timetables.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <div className="text-gray-600 text-lg">No timetables available</div>
          <p className="text-gray-500 mt-2">
            No class timetables have been created yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {timetables.map((timetable) => (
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
                  <span className="text-sm font-medium text-gray-600">Created:</span>
                  <p className="text-gray-900">
                    {new Date(timetable.createdAt).toLocaleDateString()}
                  </p>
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

export default TimetableViewer;