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
      const response = await axios.get(API_ENDPOINTS.admin.tasks, config);
      const d = response.data;
      setTasks(Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []);
    } catch (error) {
      console.error('Error fetching tasks:', error);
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
      await axios.post(API_ENDPOINTS.admin.tasks, taskData, config);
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
      await axios.delete(`${API_ENDPOINTS.admin.tasks}/${id}`, config);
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
          onClick={(e) => { if (e.target === e.currentTarget) { setShowModal(false); setSelectedTaskType(''); } }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Assign New Task</h3>
              <button onClick={() => { setShowModal(false); setSelectedTaskType(''); }}
                className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition text-xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Staff *</label>
                <select
                  name="staffId"
                  required
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                >
                  <option value="">Select Staff</option>
                  {staff.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.userId?.firstName} {s.userId?.lastName} - {s.userId?.role?.replace('_',' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Session *</label>
                <select
                  name="sessionId"
                  required
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                >
                  <option value="">Select Session</option>
                  {sessions.map((s) => (
                    <option key={s._id} value={s._id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Term *</label>
                <select
                  name="termId"
                  required
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                >
                  <option value="">Select Term</option>
                  {sessions.flatMap(s => s.terms || []).map((t) => (
                    <option key={t._id} value={t._id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Class *</label>
                <select
                  name="classId"
                  required
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                >
                  <option value="">Select Class</option>
                  {classes.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Task Type *</label>
                <select
                  name="taskType"
                  required
                  value={selectedTaskType}
                  onChange={(e) => setSelectedTaskType(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent"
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
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Subject *</label>
                  <select
                    name="subjectId"
                    required
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                  >
                    <option value="">Select Subject</option>
                    {subjects.map((subj) => (
                      <option key={subj._id} value={subj._id}>{subj.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex gap-3 pt-2 border-t border-gray-100">
                <button type="submit" disabled={loading}
                  className="flex-1 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors">
                  {loading ? 'Assigning...' : 'Assign Task'}
                </button>
                <button type="button"
                  onClick={() => { setShowModal(false); setSelectedTaskType(''); }}
                  className="flex-1 py-2.5 bg-gray-100 text-gray-700 font-semibold rounded-lg hover:bg-gray-200 transition-colors">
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
                  {task.staffId?.userId?.firstName || task.staffId?.firstName} {task.staffId?.userId?.lastName || task.staffId?.lastName}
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
