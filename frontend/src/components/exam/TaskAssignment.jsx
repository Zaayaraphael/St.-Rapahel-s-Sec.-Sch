import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';

const TaskAssignment = () => {
  const [tasks, setTasks] = useState([]);
  const [staff, setStaff] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchTasks();
    fetchStaff();
    fetchSessions();
    fetchClasses();
    fetchSubjects();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.exam.tasks || `${API_ENDPOINTS.exam.scores.replace('/scores', '/tasks')}`, config);
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const fetchStaff = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.staff, config);
      setStaff(response.data);
    } catch (error) {
      console.error('Error fetching staff:', error);
    }
  };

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const taskData = {
      staffId: formData.get('staffId'),
      sessionId: formData.get('sessionId'),
      termId: formData.get('termId'),
      classId: formData.get('classId'),
      taskType: formData.get('taskType')
    };

    // Add subjectId only if taskType is Score_Upload
    if (taskData.taskType === 'Score_Upload') {
      taskData.subjectId = formData.get('subjectId');
    }

    setLoading(true);
    try {
      await axios.post(API_ENDPOINTS.exam.tasks || `${API_ENDPOINTS.exam.scores.replace('/scores', '/tasks')}`, taskData, config);
      setMessage('Task assigned successfully');
      fetchTasks();
      setShowModal(false);
      e.target.reset();
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    setLoading(true);
    try {
      await axios.delete(`${API_ENDPOINTS.exam.tasks || API_ENDPOINTS.exam.scores.replace('/scores', '/tasks')}/${id}`, config);
      setMessage('Task deleted successfully');
      fetchTasks();
    } catch (error) {
      setMessage('Error deleting task: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const [selectedTaskType, setSelectedTaskType] = useState('');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Task Assignment</h2>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Assign New Task
        </button>
      </div>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Task Assignment Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Assign Task</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Staff *</label>
                <select
                  name="staffId"
                  required
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">Select Staff</option>
                  {staff.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.firstName} {s.lastName} - {s.role}
                    </option>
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
                  {sessions.map((s) => (
                    <option key={s._id} value={s._id}>{s.name}</option>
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
                  {sessions.flatMap(s => s.terms || []).map((t) => (
                    <option key={t._id} value={t._id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Class *</label>
                <select
                  name="classId"
                  required
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">Select Class</option>
                  {classes.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Task Type *</label>
                <select
                  name="taskType"
                  required
                  value={selectedTaskType}
                  onChange={(e) => setSelectedTaskType(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">Select Task Type</option>
                  <option value="Score_Upload">Score Upload</option>
                  <option value="Rating">Rating</option>
                  <option value="Class_Teacher_Comment">Class Teacher Comment</option>
                  <option value="Attendance">Attendance</option>
                </select>
              </div>

              {selectedTaskType === 'Score_Upload' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Subject *</label>
                  <select
                    name="subjectId"
                    required
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select Subject</option>
                    {subjects.map((subj) => (
                      <option key={subj._id} value={subj._id}>{subj.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                >
                  Assign Task
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setSelectedTaskType('');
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

      {/* Task List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Staff</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Task Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Class</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Session/Term</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {tasks.map((task) => (
              <tr key={task._id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  {task.staffId?.firstName} {task.staffId?.lastName}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">{task.taskType}</td>
                <td className="px-6 py-4 whitespace-nowrap">{task.classId?.name}</td>
                <td className="px-6 py-4 whitespace-nowrap">{task.subjectId?.name || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {task.sessionId?.name} / {task.termId?.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button
                    onClick={() => handleDelete(task._id)}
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
    </div>
  );
};

export default TaskAssignment;