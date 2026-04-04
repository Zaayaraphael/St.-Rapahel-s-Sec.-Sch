import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';
import { ResponsiveTable } from '../ui/Table';
import { Card, CardContent } from '../ui/Card';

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
        await axios.put(`http://localhost:5000/api/admin/classes/${editingClass._id}`, 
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
      await axios.delete(`http://localhost:5000/api/admin/classes/${id}`, config);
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
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Class Management</h2>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary rounded-lg"
        >
          Create New Class
        </button>
      </div>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Create/Edit Form */}
      {showForm && (
        <div className="bg-white shadow">
          <div className="bg-blue-700 px-6 py-4">
            <h3 className="text-base font-bold text-white tracking-wide">
              {editingClass ? 'Edit Class' : 'Create New Class'}
            </h3>
          </div>
          <form onSubmit={handleSubmit} className="px-6 py-6">
            <div className="max-w-sm">
              <label className="block text-xs font-medium text-gray-600 mb-1 uppercase tracking-wide">
                Class Name<span className="text-red-500 ml-0.5">*</span>
              </label>
              <input
                type="text"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                placeholder="e.g. JSS 1A, SS 2B, Basic 7C"
                required
                className="w-full px-3 py-2.5 border border-gray-300 text-sm bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 hover:border-gray-400 transition-colors"
              />
            </div>
            <div className="btn-group justify-end mt-6 pt-5 border-t border-gray-200">
              <button type="button" onClick={handleCancel}
                className="btn-outline text-red-600 border-red-400 hover:bg-red-50 rounded-lg">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Cancel
              </button>
              <button type="submit" disabled={loading}
                className="btn-success rounded-lg disabled:opacity-50">
                {loading ? (
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                )}
                {loading ? 'Saving...' : editingClass ? 'Update Class' : 'Create Class'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Class List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <ResponsiveTable
          data={classes}
          columns={[
            {
              key: 'name',
              header: 'Class Name',
              render: (item) => <span className="font-medium">{item.name}</span>
            },
            {
              key: 'createdAt',
              header: 'Created At',
              render: (item) => new Date(item.createdAt).toLocaleDateString()
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (item) => (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(item)}
                    className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="text-red-600 hover:text-red-900 text-sm font-medium"
                  >
                    Delete
                  </button>
                </div>
              )
            }
          ]}
          mobileCard={({ data: classItem }) => (
            <Card>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-medium text-gray-900">{classItem.name}</h3>
                  <span className="text-xs text-gray-500">
                    {new Date(classItem.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleEdit(classItem)}
                    className="flex-1 px-3 py-2 bg-blue-50 text-blue-700 rounded-md text-sm font-medium hover:bg-blue-100 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(classItem._id)}
                    className="flex-1 px-3 py-2 bg-red-50 text-red-700 rounded-md text-sm font-medium hover:bg-red-100 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </CardContent>
            </Card>
          )}
        />
      </div>
    </div>
  );
};

export default ClassManagement;
