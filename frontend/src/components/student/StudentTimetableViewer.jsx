import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, getAuthConfig } from '../../config/api';

const StudentTimetableViewer = () => {
  const [timetable, setTimetable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTimetable();
  }, []);

  const fetchTimetable = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_ENDPOINTS.student.timetable, getAuthConfig());
      
      if (response.data.success) {
        setTimetable(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching timetable:', error);
      if (error.response?.status === 404) {
        setError('No timetable available for your class');
      } else {
        setError('Failed to load timetable');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!timetable) return;

    try {
      const response = await axios.get(
        `${API_ENDPOINTS.student.timetable}/pdf`,
        {
          ...getAuthConfig(),
          responseType: 'blob'
        }
      );

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `class-timetable-${timetable.class}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Failed to download timetable');
    }
  };

  const handlePrint = async () => {
    if (!timetable) return;

    try {
      const response = await axios.get(
        `${API_ENDPOINTS.student.timetable}/pdf`,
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

  const renderTimetableGrid = () => {
    if (!timetable?.slots) return null;

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const timeSlots = {};
    
    // Group slots by time
    timetable.slots.forEach(slot => {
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
            <tr className="bg-blue-50">
              <th className="border border-gray-300 px-4 py-3 text-left font-semibold text-gray-900">
                Time
              </th>
              {days.map(day => (
                <th key={day} className="border border-gray-300 px-4 py-3 text-center font-semibold text-gray-900">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(timeSlots).map(([timeKey, daySlots]) => (
              <tr key={timeKey} className="hover:bg-gray-50">
                <td className="border border-gray-300 px-4 py-3 font-medium bg-gray-50 text-gray-900">
                  {timeKey}
                </td>
                {days.map(day => {
                  const slot = daySlots[day];
                  return (
                    <td key={day} className="border border-gray-300 px-4 py-3 text-center">
                      {slot ? (
                        <div className="space-y-1">
                          <div className={`font-medium ${
                            slot.slotType === 'Break' ? 'text-orange-600' :
                            slot.slotType === 'Assembly' ? 'text-purple-600' :
                            'text-blue-600'
                          }`}>
                            {slot.subject || slot.slotType}
                          </div>
                          {slot.teacher && (
                            <div className="text-xs text-gray-600">
                              {slot.teacher}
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
        <div className="text-lg">Loading timetable...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Class Timetable</h2>
          <button
            onClick={fetchTimetable}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
          >
            Retry
          </button>
        </div>
        
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="text-red-800">{error}</div>
        </div>
      </div>
    );
  }

  if (!timetable) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Class Timetable</h2>
        
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <div className="text-gray-600 text-lg">No timetable available</div>
          <p className="text-gray-500 mt-2">
            A timetable has not been created for your class yet.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Class Timetable</h2>
        <div className="flex space-x-2">
          <button
            onClick={handleDownloadPDF}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
          >
            Download PDF
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
          >
            Print
          </button>
          <button
            onClick={fetchTimetable}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">
              {timetable.class} - {timetable.session} - {timetable.term}
            </h3>
            <div className="text-sm text-gray-600">
              Weekly Class Schedule
            </div>
          </div>
        </div>

        <div className="p-6">
          {renderTimetableGrid()}
        </div>
      </div>

      {/* Legend */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Legend</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-100 border border-blue-300 rounded"></div>
            <span className="text-sm text-gray-700">Regular Classes</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-orange-100 border border-orange-300 rounded"></div>
            <span className="text-sm text-gray-700">Break Time</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-purple-100 border border-purple-300 rounded"></div>
            <span className="text-sm text-gray-700">Assembly</span>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              Timetable Information
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <ul className="list-disc list-inside space-y-1">
                <li>This is your current class timetable for the active session and term</li>
                <li>You can download or print this timetable for offline reference</li>
                <li>Check with your class teacher if you notice any discrepancies</li>
                <li>The timetable may be updated during the term - check regularly for changes</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentTimetableViewer;