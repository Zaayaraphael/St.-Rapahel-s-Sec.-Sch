import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';

const ExamTimetableCreator = () => {
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [examTimetables, setExamTimetables] = useState([]);
  const [selectedSession, setSelectedSession] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [examDays, setExamDays] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchSessions();
    fetchClasses();
    fetchSubjects();
    fetchExamTimetables();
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

  const fetchSubjects = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.subjects, config);
      setSubjects(response.data);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const fetchExamTimetables = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.exam.examTimetables, config);
      setExamTimetables(response.data);
    } catch (error) {
      console.error('Error fetching exam timetables:', error);
    }
  };

  const addExamDay = () => {
    setExamDays([...examDays, {
      examDate: '',
      papers: [{ subjectId: '', startTime: '', endTime: '', paperOrder: 1 }]
    }]);
  };

  const removeExamDay = (dayIndex) => {
    setExamDays(examDays.filter((_, index) => index !== dayIndex));
  };

  const addPaper = (dayIndex) => {
    const updatedDays = [...examDays];
    updatedDays[dayIndex].papers.push({
      subjectId: '',
      startTime: '',
      endTime: '',
      paperOrder: updatedDays[dayIndex].papers.length + 1
    });
    setExamDays(updatedDays);
  };

  const removePaper = (dayIndex, paperIndex) => {
    const updatedDays = [...examDays];
    updatedDays[dayIndex].papers = updatedDays[dayIndex].papers.filter((_, index) => index !== paperIndex);
    // Reorder remaining papers
    updatedDays[dayIndex].papers.forEach((paper, index) => {
      paper.paperOrder = index + 1;
    });
    setExamDays(updatedDays);
  };

  const updateExamDay = (dayIndex, field, value) => {
    const updatedDays = [...examDays];
    updatedDays[dayIndex][field] = value;
    setExamDays(updatedDays);
  };

  const updatePaper = (dayIndex, paperIndex, field, value) => {
    const updatedDays = [...examDays];
    updatedDays[dayIndex].papers[paperIndex][field] = value;
    setExamDays(updatedDays);
  };

  const handleCreateExamTimetable = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const examTimetableData = {
      classId: formData.get('classId'),
      sessionId: formData.get('sessionId'),
      termId: formData.get('termId'),
      examStartDate: formData.get('examStartDate'),
      examEndDate: formData.get('examEndDate'),
      instructions: formData.get('instructions'),
      includeInstructions: formData.get('includeInstructions') === 'on',
      examDays: examDays.map(day => ({
        examDate: day.examDate,
        dayOfWeek: new Date(day.examDate).toLocaleDateString('en-US', { weekday: 'long' }),
        papers: day.papers.filter(paper => paper.subjectId && paper.startTime && paper.endTime)
      })).filter(day => day.examDate && day.papers.length > 0)
    };

    setLoading(true);
    try {
      await axios.post(API_ENDPOINTS.exam.examTimetable, examTimetableData, config);
      setMessage('Exam Timetable created successfully');
      fetchExamTimetables();
      setShowCreateModal(false);
      setExamDays([]);
    } catch (error) {
      setMessage('Error creating exam timetable: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadExamTimetable = async (timetableId) => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${API_ENDPOINTS.exam.examTimetable}/${timetableId}/pdf`,
        {
          ...config,
          responseType: 'blob'
        }
      );

      const timetable = examTimetables.find(t => t._id === timetableId);
      const className = timetable?.classId?.name || 'Class';
      const sessionName = timetable?.sessionId?.name || 'Session';
      const termName = timetable?.termId?.name || 'Term';

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Exam_Timetable_${className}_${termName}_${sessionName}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setMessage('Exam Timetable downloaded successfully');
    } catch (error) {
      setMessage('Error downloading exam timetable: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteExamTimetable = async (timetableId) => {
    if (!confirm('Are you sure you want to delete this exam timetable?')) return;
    
    setLoading(true);
    try {
      await axios.delete(`${API_ENDPOINTS.exam.examTimetable}/${timetableId}`, config);
      setMessage('Exam Timetable deleted successfully');
      fetchExamTimetables();
    } catch (error) {
      setMessage('Error deleting exam timetable: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getSelectedTerms = () => {
    const session = sessions.find(s => s._id === selectedSession);
    return session?.terms || [];
  };

  const filteredExamTimetables = examTimetables.filter(timetable => {
    return (!selectedSession || timetable.sessionId?._id === selectedSession) &&
           (!selectedTerm || timetable.termId?._id === selectedTerm) &&
           (!selectedClass || timetable.classId?._id === selectedClass);
  });

  const calculateDuration = (startTime, endTime) => {
    if (!startTime || !endTime) return '';
    const start = new Date(`2000-01-01 ${startTime}`);
    const end = new Date(`2000-01-01 ${endTime}`);
    const diffMs = end - start;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m`;
    }
    return `${diffMinutes}m`;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Exam Timetable Creator</h2>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Create New Exam Timetable
        </button>
      </div>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Filter Section */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Filter Exam Timetables</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Session</label>
            <select
              value={selectedSession}
              onChange={(e) => setSelectedSession(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">All Sessions</option>
              {sessions.map((session) => (
                <option key={session._id} value={session._id}>{session.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Term</label>
            <select
              value={selectedTerm}
              onChange={(e) => setSelectedTerm(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">All Terms</option>
              {getSelectedTerms().map((term) => (
                <option key={term._id} value={term._id}>{term.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">All Classes</option>
              {classes.map((cls) => (
                <option key={cls._id} value={cls._id}>{cls.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Exam Timetables List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Existing Exam Timetables</h3>
        </div>
        
        {filteredExamTimetables.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Class</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Session</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Term</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Exam Period</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Days</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredExamTimetables.map((timetable) => (
                  <tr key={timetable._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {timetable.classId?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {timetable.sessionId?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {timetable.termId?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {timetable.examStartDate && new Date(timetable.examStartDate).toLocaleDateString()} - {' '}
                      {timetable.examEndDate && new Date(timetable.examEndDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {timetable.examDays?.length || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                      <button
                        onClick={() => handleDownloadExamTimetable(timetable._id)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Download
                      </button>
                      <button
                        onClick={() => handleDeleteExamTimetable(timetable._id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6 text-center text-gray-500">
            No exam timetables found. Create your first exam timetable to get started.
          </div>
        )}
      </div>

      {/* Create Exam Timetable Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Create New Exam Timetable</h3>
            <form onSubmit={handleCreateExamTimetable} className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Class *</label>
                  <select
                    name="classId"
                    required
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select Class</option>
                    {classes.map((cls) => (
                      <option key={cls._id} value={cls._id}>{cls.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Session *</label>
                  <select
                    name="sessionId"
                    required
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select Session</option>
                    {sessions.map((session) => (
                      <option key={session._id} value={session._id}>{session.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Term *</label>
                  <select
                    name="termId"
                    required
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select Term</option>
                    {sessions.flatMap(s => s.terms || []).map((term) => (
                      <option key={term._id} value={term._id}>{term.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Exam Period */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Exam Start Date *</label>
                  <input
                    type="date"
                    name="examStartDate"
                    required
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Exam End Date *</label>
                  <input
                    type="date"
                    name="examEndDate"
                    required
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>

              {/* Instructions */}
              <div>
                <div className="flex items-center mb-2">
                  <input
                    type="checkbox"
                    name="includeInstructions"
                    id="includeInstructions"
                    className="mr-2"
                  />
                  <label htmlFor="includeInstructions" className="text-sm font-medium text-gray-700">
                    Include Instructions on Timetable
                  </label>
                </div>
                <textarea
                  name="instructions"
                  rows={3}
                  placeholder="Enter exam instructions (optional)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              {/* Exam Days */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-lg font-medium">Exam Days</h4>
                  <button
                    type="button"
                    onClick={addExamDay}
                    className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                  >
                    Add Exam Day
                  </button>
                </div>

                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {examDays.map((day, dayIndex) => (
                    <div key={dayIndex} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-3">
                        <h5 className="font-medium">Day {dayIndex + 1}</h5>
                        <button
                          type="button"
                          onClick={() => removeExamDay(dayIndex)}
                          className="text-red-600 hover:text-red-900 text-sm"
                        >
                          Remove Day
                        </button>
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700">Exam Date *</label>
                        <input
                          type="date"
                          value={day.examDate}
                          onChange={(e) => updateExamDay(dayIndex, 'examDate', e.target.value)}
                          className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                          required
                        />
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <h6 className="font-medium text-sm">Papers</h6>
                          <button
                            type="button"
                            onClick={() => addPaper(dayIndex)}
                            className="px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                          >
                            Add Paper
                          </button>
                        </div>

                        {day.papers.map((paper, paperIndex) => (
                          <div key={paperIndex} className="grid grid-cols-1 md:grid-cols-4 gap-2 p-3 bg-gray-50 rounded">
                            <div>
                              <label className="block text-xs font-medium text-gray-700">Subject</label>
                              <select
                                value={paper.subjectId}
                                onChange={(e) => updatePaper(dayIndex, paperIndex, 'subjectId', e.target.value)}
                                className="mt-1 w-full px-2 py-1 border border-gray-300 rounded text-sm"
                              >
                                <option value="">Select Subject</option>
                                {subjects.map(subject => (
                                  <option key={subject._id} value={subject._id}>{subject.name}</option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-700">Start Time</label>
                              <input
                                type="time"
                                value={paper.startTime}
                                onChange={(e) => updatePaper(dayIndex, paperIndex, 'startTime', e.target.value)}
                                className="mt-1 w-full px-2 py-1 border border-gray-300 rounded text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-700">End Time</label>
                              <input
                                type="time"
                                value={paper.endTime}
                                onChange={(e) => updatePaper(dayIndex, paperIndex, 'endTime', e.target.value)}
                                className="mt-1 w-full px-2 py-1 border border-gray-300 rounded text-sm"
                              />
                            </div>
                            <div className="flex items-end">
                              <button
                                type="button"
                                onClick={() => removePaper(dayIndex, paperIndex)}
                                className="w-full px-2 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
                              >
                                Remove
                              </button>
                            </div>
                            {paper.startTime && paper.endTime && (
                              <div className="md:col-span-4 text-xs text-gray-600">
                                Duration: {calculateDuration(paper.startTime, paper.endTime)}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {loading ? 'Creating...' : 'Create Exam Timetable'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setExamDays([]);
                  }}
                  className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamTimetableCreator;