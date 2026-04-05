import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, API_BASE_URL } from '../../config/api';
import Button from '../ui/Button';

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
    <div className={`flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-semibold
      ${ok ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0
        ${ok ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>{ok ? '✓' : '✕'}</span>
      {msg}
    </div>
  );
};

const inputCls = `w-full px-4 py-3 text-sm bg-white border border-gray-200 rounded-xl
  text-gray-800 placeholder:text-gray-400
  focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500
  hover:border-gray-300 transition-all duration-150`;

const ClassManagement = () => {
  const [classes, setClasses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [className, setClassName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.classes, config);
      setClasses(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingClass) {
        await axios.put(`${API_BASE_URL}/api/admin/classes/${editingClass._id}`,
          { name: className }, config);
        setMessage('Class updated successfully');
      } else {
        await axios.post(API_ENDPOINTS.admin.classes,
          { name: className }, config);
        setMessage('Class created successfully');
      }
      fetchClasses();
      setShowForm(false);
      setEditingClass(null);
      setClassName('');
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (classItem) => {
    setEditingClass(classItem);
    setClassName(classItem.name);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this class?')) return;
    setLoading(true);
    try {
      await axios.delete(`${API_BASE_URL}/api/admin/classes/${id}`, config);
      setMessage('Class deleted successfully');
      fetchClasses();
    } catch (error) {
      setMessage('Error deleting class: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingClass(null);
    setClassName('');
  };

  return (
    <div className="w-full flex flex-col gap-8 pb-16">
      {message && <Toast msg={message} type={message.includes('Error') ? 'error' : 'success'} />}

      {/* Form */}
      <SectionCard icon="🏫" title={editingClass ? 'Edit Class' : 'Create New Class'} subtitle="Add or update a class in the system">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Field label="Class Name" required>
            <input
              type="text"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="e.g. JSS 1A, SS 2B, Basic 7C"
              required
              className={inputCls}
            />
          </Field>
          <div className="flex justify-center gap-3 pt-2">
            {showForm && (
              <Button variant="outline" size="md" onClick={handleCancel}>Cancel</Button>
            )}
            <Button size="lg" type="submit" disabled={loading}>
              {loading ? 'Saving...' : editingClass ? 'Update Class' : 'Create Class'}
            </Button>
          </div>
        </form>
      </SectionCard>

      {/* List */}
      <SectionCard icon="📋" title="All Classes" subtitle={`${classes.length} class${classes.length !== 1 ? 'es' : ''} registered`}>
        {classes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-3">🏫</p>
            <p className="text-sm font-semibold text-gray-500">No classes yet</p>
            <p className="text-xs text-gray-400 mt-1">Create your first class above</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-gray-100">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Class Name</th>
                  <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Created</th>
                  <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {classes.map((classItem) => (
                  <tr key={classItem._id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-5 py-4 text-sm font-semibold text-gray-800">{classItem.name}</td>
                    <td className="px-5 py-4 text-sm text-gray-500">{new Date(classItem.createdAt).toLocaleDateString()}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <Button variant="outline" size="md" onClick={() => handleEdit(classItem)}>Edit</Button>
                        <Button variant="destructive" size="md" onClick={() => handleDelete(classItem._id)}>Delete</Button>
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

export default ClassManagement;
