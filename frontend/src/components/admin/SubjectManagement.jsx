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

const Field = ({ label, required, children }) => (
  <div className="flex flex-col gap-2">
    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest">
      {label}{required && <span className="text-red-500 ml-1">*</span>}
    </label>
    {children}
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

const SubjectManagement = () => {
  const [subjects, setSubjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [subjectName, setSubjectName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => { fetchSubjects(); }, []);

  const fetchSubjects = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.subjects, config);
      setSubjects(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) { console.error('Error fetching subjects:', error); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingSubject) {
        await axios.put(`${API_ENDPOINTS.admin.subjects}/${editingSubject._id}`, { name: subjectName }, config);
        setMessage('Subject updated successfully');
      } else {
        await axios.post(API_ENDPOINTS.admin.subjects, { name: subjectName }, config);
        setMessage('Subject created successfully');
      }
      fetchSubjects();
      setShowForm(false);
      setEditingSubject(null);
      setSubjectName('');
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally { setLoading(false); }
  };

  const handleEdit = (subject) => {
    setEditingSubject(subject);
    setSubjectName(subject.name);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this subject?')) return;
    setLoading(true);
    try {
      await axios.delete(`${API_ENDPOINTS.admin.subjects}/${id}`, config);
      setMessage('Subject deleted successfully');
      fetchSubjects();
    } catch (error) {
      setMessage('Error deleting subject: ' + (error.response?.data?.message || error.message));
    } finally { setLoading(false); }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingSubject(null);
    setSubjectName('');
  };

  return (
    <div className="w-full flex flex-col gap-8 pb-16">
      {message && <Toast msg={message} type={message.includes('Error') ? 'error' : 'success'} />}

      <SectionCard icon="📚" title={editingSubject ? 'Edit Subject' : 'Create New Subject'} subtitle="Add or update a subject in the curriculum">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Field label="Subject Name" required>
            <input type="text" value={subjectName} onChange={(e) => setSubjectName(e.target.value)}
              required placeholder="e.g., Mathematics, English, Physics"
              className={inputCls} />
          </Field>
          <div className="flex justify-center gap-3 pt-2">
            {(showForm || editingSubject) && (
              <button type="button" onClick={handleCancel}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-700 hover:bg-gray-50 text-sm font-semibold rounded-xl transition-all">
                Cancel
              </button>
            )}
            <button type="submit" disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-sm font-bold rounded-xl shadow-sm transition-all disabled:opacity-50 min-w-[160px]">
              {loading ? 'Saving...' : editingSubject ? 'Update Subject' : 'Create Subject'}
            </button>
          </div>
        </form>
      </SectionCard>

      <SectionCard icon="📋" title="All Subjects" subtitle={`${subjects.length} subject${subjects.length !== 1 ? 's' : ''} in curriculum`}>
        {subjects.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-3">📚</p>
            <p className="text-sm font-semibold text-gray-500">No subjects yet</p>
            <p className="text-xs text-gray-400 mt-1">Create your first subject above</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-gray-100">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Subject Name</th>
                  <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Created</th>
                  <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {subjects.map((subject) => (
                  <tr key={subject._id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-5 py-4 text-sm font-semibold text-gray-800">{subject.name}</td>
                    <td className="px-5 py-4 text-sm text-gray-500">{new Date(subject.createdAt).toLocaleDateString()}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(subject)}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-700 hover:bg-gray-50 text-sm font-semibold rounded-xl transition-all">
                          Edit
                        </button>
                        <button onClick={() => handleDelete(subject._id)}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-red-200 text-red-600 hover:bg-red-50 text-sm font-semibold rounded-xl transition-all">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
};

export default SubjectManagement;
