import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';

const SectionCard = ({ icon, title, subtitle, children }) => (
  <div className="w-full bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
    <div className="flex flex-col items-center text-center px-6 pt-8 pb-6 border-b border-gray-100 bg-gray-50/60">
      <span className="text-4xl mb-3 leading-none">{icon}</span>
      <h3 className="text-lg font-extrabold text-gray-900 tracking-tight">{title}</h3>
      {subtitle && <p className="text-xs text-gray-500 mt-1.5 max-w-sm leading-relaxed">{subtitle}</p>}
    </div>
    <div className="px-6 sm:px-10 py-8 sm:py-10">{children}</div>
  </div>
);

const Toast = ({ msg, type }) => {
  if (!msg) return null;
  const ok = type !== 'error';
  return (
    <div className={`flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-semibold ${ok ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 ${ok ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>{ok ? '✓' : '✕'}</span>
      {msg}
    </div>
  );
};

const inputCls = `w-full px-4 py-3 text-sm bg-white border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 hover:border-gray-300 transition-all duration-150`;

const taskTypeColors = {
  Score_Upload: 'bg-blue-100 text-blue-700',
  Rating: 'bg-green-100 text-green-700',
  Class_Teacher_Comment: 'bg-purple-100 text-purple-700',
  Attendance: 'bg-orange-100 text-orange-700',
};

const TaskAssignment = () => {
  const [tasks, setTasks] = useState([]);
  const [staff, setStaff] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [selectedTaskType, setSelectedTaskType] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchTasks(); fetchStaff(); fetchSessions(); fetchClasses(); fetchSubjects();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.tasks, config);
      const d = response.data;
      setTasks(Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []);
    } catch (error) { console.error('Error fetching tasks:', error); }
  };

  const fetchStaff = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.staff, config);
      setStaff(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) { console.error('Error fetching staff:', error); }
  };

  const fetchSessions = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.sessions, config);
      setSessions(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) { console.error('Error fetching sessions:', error); }
  };

  const fetchClasses = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.classes, config);
      setClasses(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) { console.error('Error fetching classes:', error); }
  };

  const fetchSubjects = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.subjects, config);
      setSubjects(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) { console.error('Error fetching subjects:', error); }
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
    if (taskData.taskType === 'Score_Upload') {
      taskData.subjectId = formData.get('subjectId');
    }
    setLoading(true);
    try {
      await axios.post(API_ENDPOINTS.admin.tasks, taskData, config);
      setMessage('Task assigned successfully');
      fetchTasks();
      setShowModal(false);
      setSelectedTaskType('');
      e.target.reset();
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally { setLoading(false); }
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
    } finally { setLoading(false); }
  };

  return (
    <div className="w-full flex flex-col gap-8 pb-16">
      {message && <Toast msg={message} type={message.includes('Error') ? 'error' : 'success'} />}

      <div className="flex justify-end">
        <button onClick={() => setShowModal(true)}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-sm font-bold rounded-xl shadow-sm transition-all">
          + Assign New Task
        </button>
      </div>

      <SectionCard icon="📋" title="Assigned Tasks" subtitle={`${tasks.length} task${tasks.length !== 1 ? 's' : ''} assigned`}>
        {tasks.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-sm font-semibold text-gray-500">No tasks assigned yet</p>
            <p className="text-xs text-gray-400 mt-1">Assign a task to a staff member above</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-gray-100">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Staff', 'Task Type', 'Class', 'Subject', 'Session / Term', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {tasks.map((task) => (
                  <tr key={task._id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                      {task.staffId?.userId?.firstName || task.staffId?.firstName} {task.staffId?.userId?.lastName || task.staffId?.lastName}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${taskTypeColors[task.taskType] || 'bg-gray-100 text-gray-600'}`}>
                        {task.taskType?.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-700">{task.classId?.name}</td>
                    <td className="px-5 py-4 text-sm text-gray-700">{task.subjectId?.name || '—'}</td>
                    <td className="px-5 py-4 text-sm text-gray-700">{task.sessionId?.name} / {task.termId?.name}</td>
                    <td className="px-5 py-4">
                      <button onClick={() => handleDelete(task._id)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-red-200 text-red-600 hover:bg-red-50 text-sm font-semibold rounded-xl transition-all">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) { setShowModal(false); setSelectedTaskType(''); } }}>
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-7 py-6 border-b border-gray-100">
              <h3 className="text-lg font-extrabold text-gray-900">Assign New Task</h3>
              <button onClick={() => { setShowModal(false); setSelectedTaskType(''); }}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition">✕</button>
            </div>
            <form id="task-form" onSubmit={handleSubmit} className="px-7 py-6 space-y-5">
              {[
                { label: 'Staff', name: 'staffId', options: staff.map(s => ({ value: s._id, label: `${s.userId?.firstName} ${s.userId?.lastName} — ${s.userId?.role?.replace('_', ' ')}` })) },
                { label: 'Session', name: 'sessionId', options: sessions.map(s => ({ value: s._id, label: s.name })) },
                { label: 'Term', name: 'termId', options: sessions.flatMap(s => s.terms || []).map(t => ({ value: t._id, label: t.name })) },
                { label: 'Class', name: 'classId', options: classes.map(c => ({ value: c._id, label: c.name })) },
              ].map(({ label, name, options }) => (
                <div key={name} className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{label} <span className="text-red-500">*</span></label>
                  <select name={name} required className={inputCls}>
                    <option value="">Select {label}</option>
                    {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              ))}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Task Type <span className="text-red-500">*</span></label>
                <select name="taskType" required value={selectedTaskType} onChange={(e) => setSelectedTaskType(e.target.value)} className={inputCls}>
                  <option value="">Select Task Type</option>
                  <option value="Score_Upload">Score Upload</option>
                  <option value="Rating">Rating</option>
                  <option value="Class_Teacher_Comment">Class Teacher Comment</option>
                  <option value="Attendance">Attendance</option>
                </select>
              </div>
              {selectedTaskType === 'Score_Upload' && (
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Subject <span className="text-red-500">*</span></label>
                  <select name="subjectId" required className={inputCls}>
                    <option value="">Select Subject</option>
                    {subjects.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                  </select>
                </div>
              )}
            </form>
            <div className="flex gap-3 px-7 py-5 border-t border-gray-100 bg-gray-50/60">
              <button type="button" onClick={() => { setShowModal(false); setSelectedTaskType(''); }}
                className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-100 transition text-sm">Cancel</button>
              <button form="task-form" type="submit" disabled={loading}
                className="flex-1 px-4 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition text-sm disabled:opacity-50">
                {loading ? 'Assigning...' : 'Assign Task'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskAssignment;
