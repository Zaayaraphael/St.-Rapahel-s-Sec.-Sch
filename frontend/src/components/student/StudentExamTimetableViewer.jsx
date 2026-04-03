import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, getAuthConfig } from '../../config/api';

const StudentExamTimetableViewer = () => {
  const [examTimetable, setExamTimetable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchExamTimetable();
  }, []);

  const fetchExamTimetable = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_ENDPOINTS.student.examTimetable, getAuthConfig());
      
      if (response.data.success) {
        setExamTimetable(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching exam timetable:', error);
      if (error.response?.status === 404) {
        setError('No exam timetable available for your class');
      } else {
        setError('Failed to load exam timetable');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!examTimetable) return;

    try {
      const response = await axios.get(
        `${API_ENDPOINTS.student.examTimetable}/pdf`,
        {
          ...getAuthConfig(),
          responseType: 'blob'
        }
      );

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `exam-timetable-${examTimetable.class}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Failed to download exam timetable');
    }
  };

  const handlePrint = async () => {
    if (!examTimetable) return;

    try {
      const response = await axios.get(
        `${API_ENDPOINTS.student.examTimetable}/pdf`,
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

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getDaysUntilExam = () => {
    if (!examTimetable?.examStartDate) return null;
    
    const today = new Date();
    const examStart = new Date(examTimetable.examStartDate);
    const diffTime = examStart - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-lg">Loading exam timetable...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Exam Timetable</h2>
          <button
            onClick={fetchExamTimetable}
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

  if (!examTimetable) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Exam Timetable</h2>
        
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <div className="text-gray-600 text-lg">No exam timetable available</div>
          <p className="text-gray-500 mt-2">
            An exam timetable has not been created for your class yet.
          </p>
        </div>
      </div>
    );
  }

  const daysUntilExam = getDaysUntilExam();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Exam Timetable</h2>
        <div className="flex space-x-2">
          <button
            onClick={handleDownloadPDF}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition"
          >
            Download PDF
          </button>
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:blue-700 transition"
          >
            Print
          </button>
          <button
            onClick={fetchExamTimetable}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Exam Overview */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600">Class</p>
            <p className="text-lg font-bold text-gray-900">{examTimetable.class}</p>
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600">Session</p>
            <p className="text-lg font-bold text-gray-900">{examTimetable.session}</p>
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600">Term</p>
            <p className="text-lg font-bold text-gray-900">{examTimetable.term}</p>
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600">
              {daysUntilExam > 0 ? 'Days Until Exam' : daysUntilExam === 0 ? 'Exam Today!' : 'Days Since Exam'}
            </p>
            <p className={`text-lg font-bold ${
              daysUntilExam > 7 ? 'text-green-600' :
              daysUntilExam > 3 ? 'text-yellow-600' :
              daysUntilExam >= 0 ? 'text-red-600' :
              'text-gray-600'
            }`}>
              {daysUntilExam !== null ? Math.abs(daysUntilExam) : 'N/A'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-medium text-gray-600">Exam Period:</span>
            <p className="text-gray-900">
              {formatDate(examTimetable.examStartDate)} - {formatDate(examTimetable.examEndDate)}
            </p>
          </div>
          <div>
            <span className="font-medium text-gray-600">Total Exam Days:</span>
            <p className="text-gray-900">{examTimetable.examDays?.length || 0} days</p>
          </div>
        </div>
      </div>

      {/* Exam Instructions */}
      {examTimetable.includeInstructions && examTimetable.instructions && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-yellow-800 mb-3">Exam Instructions</h3>
          <div className="text-yellow-700 whitespace-pre-wrap">
            {examTimetable.instructions}
          </div>
        </div>
      )}

      {/* Exam Schedule */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Examination Schedule</h3>
        </div>

        <div className="divide-y divide-gray-200">
          {examTimetable.examDays?.map((examDay, dayIndex) => (
            <div key={dayIndex} className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold text-gray-900">
                  {formatDate(examDay.examDate)}
                </h4>
                <span className="text-sm text-gray-600">
                  {examDay.papers?.length || 0} paper(s)
                </span>
              </div>

              {examDay.papers && examDay.papers.length > 0 ? (
                <div className="space-y-3">
                  {examDay.papers
                    .sort((a, b) => a.paperOrder - b.paperOrder)
                    .map((paper, paperIndex) => (
                      <div
                        key={paperIndex}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                      >
                        <div className="flex-1">
                          <h5 className="font-medium text-gray-900">{paper.subject}</h5>
                          <p className="text-sm text-gray-600">
                            Paper {paper.paperOrder}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900">
                            {formatTime(paper.startTime)} - {formatTime(paper.endTime)}
                          </p>
                          <p className="text-sm text-gray-600">
                            Duration: {paper.duration}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="text-center py-4 text-gray-500">
                  No papers scheduled for this day
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Exam Preparation Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-blue-800 mb-4">Exam Preparation Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-700">
          <div>
            <h4 className="font-medium mb-2">Before the Exam:</h4>
            <ul className="list-disc list-inside space-y-1">
              <li>Arrive at school at least 30 minutes before exam time</li>
              <li>Bring all required materials (pens, pencils, calculator, etc.)</li>
              <li>Get a good night's sleep before each exam day</li>
              <li>Review your notes and practice past questions</li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-2">During the Exam:</h4>
            <ul className="list-disc list-inside space-y-1">
              <li>Read all instructions carefully before starting</li>
              <li>Manage your time wisely across all questions</li>
              <li>Start with questions you're most confident about</li>
              <li>Review your answers before submitting</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Countdown Alert */}
      {daysUntilExam !== null && daysUntilExam >= 0 && daysUntilExam <= 7 && (
        <div className={`border rounded-lg p-4 ${
          daysUntilExam === 0 ? 'bg-red-50 border-red-200' :
          daysUntilExam <= 3 ? 'bg-orange-50 border-orange-200' :
          'bg-yellow-50 border-yellow-200'
        }`}>
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className={`h-5 w-5 ${
                daysUntilExam === 0 ? 'text-red-400' :
                daysUntilExam <= 3 ? 'text-orange-400' :
                'text-yellow-400'
              }`} viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className={`text-sm font-medium ${
                daysUntilExam === 0 ? 'text-red-800' :
                daysUntilExam <= 3 ? 'text-orange-800' :
                'text-yellow-800'
              }`}>
                {daysUntilExam === 0 ? 'Exam Day!' : `Exam in ${daysUntilExam} day${daysUntilExam === 1 ? '' : 's'}`}
              </h3>
              <div className={`mt-2 text-sm ${
                daysUntilExam === 0 ? 'text-red-700' :
                daysUntilExam <= 3 ? 'text-orange-700' :
                'text-yellow-700'
              }`}>
                <p>
                  {daysUntilExam === 0 
                    ? 'Your exams start today. Good luck!' 
                    : 'Make sure you are well prepared. Review your study materials and get adequate rest.'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentExamTimetableViewer;