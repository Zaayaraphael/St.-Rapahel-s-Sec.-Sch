import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';

const TimetableCreator = () => {
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [staff, setStaff] = useState([]);
  const [timetables, setTimetables] = useState([]);
  const [selectedSession, setSelectedSession] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const defaultTimeSlots = [
    { start: '08:00', end: '08:40', type: 'Class' },
    { start: '08:40', end: '09:20', type: 'Class' },
    { start: '09:20', end: '10:00', type: 'Class' },
    { start: '10:00', end: '10:20', type: 'Break' },
    { start: '10:20', end: '11:00', type: 'Class' },
    { start: '11:00', end: '11:40', type: 'Class' },
    { start: '11:40', end: '12:20', type: 'Class' },
    { start: '12:20', end: '13:00', type: 'Class' },
    { start: '13:00', end: '14:00', type: 'Break' },
    { start: '14:00', end: '14:40', type: 'Class' },
    { start: '14:40', end: '15:20', type: 'Class' }
  ];

  useEffect(() => {
    fetchSessions();
    fetchClasses();
    fetchSubjects();
    fetchStaff();
    fetchTimetables();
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

  const fetchSubjects = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.subjects, config);
      setSubjects(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const fetchStaff = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.staff, config);
      setStaff(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching staff:', error);
    }
  };

  const fetchTimetables = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.exam.timetables, config);
      setTimetables(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching timetables:', error);
    }
  };

  const handleCreateTimetable = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    // Create timetable slots from form data
    const slots = [];
    daysOfWeek.forEach(day => {
      defaultTimeSlots.forEach((timeSlot, index) => {
        const subjectId = formData.get(`${day}_${index}_subject`);
        const teacherId = formData.get(`${day}_${index}_teacher`);
        
        slots.push({
          dayOfWeek: day,
          startTime: timeSlot.start,
          endTime: timeSlot.end,
          slotType: timeSlot.type,
          subjectId: subjectId || null,
          teacherId: teacherId || null
        });
      });
    });

    const timetableData = {
      classId: formData.get('classId'),
      sessionId: formData.get('sessionId'),
      termId: formData.get('termId'),
      slots
    };

    setLoading(true);
    try {
      await axios.post(API_ENDPOINTS.exam.timetable, timetableData, config);
      setMessage('Timetable created successfully');
      fetchTimetables();
      setShowCreateModal(false);
    } catch (error) {
      setMessage('Error creating timetable: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTimetable = async (timetableId) => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${API_ENDPOINTS.exam.timetable}/${timetableId}/pdf`,
        {
          ...config,
          responseType: 'blob'
        }
      );

      const timetable = timetables.find(t => t._id === timetableId);
      const className = timetable?.classId?.name || 'Class';
      const sessionName = timetable?.sessionId?.name || 'Session';
      const termName = timetable?.termId?.name || 'Term';

      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Timetable_${className}_${termName}_${sessionName}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setMessage('Timetable downloaded successfully');
    } catch (error) {
      setMessage('Error downloading timetable: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTimetable = async (timetableId) => {
    if (!confirm('Are you sure you want to delete this timetable?')) return;
    
    setLoading(true);
    try {
      await axios.delete(`${API_ENDPOINTS.exam.timetable}/${timetableId}`, config);
      setMessage('Timetable deleted successfully');
      fetchTimetables();
    } catch (error) {
      setMessage('Error deleting timetable: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getSelectedTerms = () => {
    const session = sessions.find(s => s._id === selectedSession);
    return session?.terms || [];
  };

  const filteredTimetables = timetables.filter(timetable => {
    return (!selectedSession || timetable.sessionId?._id === selectedSession) &&
           (!selectedTerm || timetable.termId?._id === selectedTerm) &&
           (!selectedClass || timetable.classId?._id === selectedClass);
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Timetable Creator</h2>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Create New Timetable
        </button>
      </div>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Filter Section */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Filter Timetables</h3>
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

      {/* Timetables List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Existing Timetables</h3>
        </div>
        
        {filteredTimetables.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Class</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Session</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Term</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTimetables.map((timetable) => (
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
                      {new Date(timetable.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                      <button
                        onClick={() => handleDownloadTimetable(timetable._id)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Download
                      </button>
                      <button
                        onClick={() => handleDeleteTimetable(timetable._id)}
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
            No timetables found. Create your first timetable to get started.
          </div>
        )}
      </div>

      {/* Create Timetable Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Create New Timetable</h3>
            <form onSubmit={handleCreateTimetable} className="space-y-6">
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

              {/* Timetable Grid */}
              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-300">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-4 py-2 border border-gray-300 text-left">Time</th>
                      {daysOfWeek.map(day => (
                        <th key={day} className="px-4 py-2 border border-gray-300 text-center">{day}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {defaultTimeSlots.map((timeSlot, timeIndex) => (
                      <tr key={timeIndex}>
                        <td className="px-4 py-2 border border-gray-300 font-medium">
                          {timeSlot.start} - {timeSlot.end}
                          {timeSlot.type === 'Break' && (
                            <span className="ml-2 text-xs text-gray-500">(Break)</span>
                          )}
                        </td>
                        {daysOfWeek.map(day => (
                          <td key={`${day}_${timeIndex}`} className="px-2 py-2 border border-gray-300">
                            {timeSlot.type === 'Break' ? (
                              <div className="text-center text-gray-500 text-sm">Break</div>
                            ) : (
                              <div className="space-y-1">
                                <select
                                  name={`${day}_${timeIndex}_subject`}
                                  className="w-full text-xs px-1 py-1 border border-gray-300 rounded"
                                >
                                  <option value="">Select Subject</option>
                                  {subjects.map(subject => (
                                    <option key={subject._id} value={subject._id}>{subject.name}</option>
                                  ))}
                                </select>
                                <select
                                  name={`${day}_${timeIndex}_teacher`}
                                  className="w-full text-xs px-1 py-1 border border-gray-300 rounded"
                                >
                                  <option value="">Select Teacher</option>
                                  {staff.map(teacher => (
                                    <option key={teacher._id} value={teacher._id}>
                                      {teacher.firstName} {teacher.lastName}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {loading ? 'Creating...' : 'Create Timetable'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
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

export default TimetableCreator;