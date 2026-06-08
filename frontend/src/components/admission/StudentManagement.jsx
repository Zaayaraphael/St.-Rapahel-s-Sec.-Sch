import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, getFileUrl } from '../../config/api';
import { ResponsiveTable } from '../ui/Table';
import { Card, CardContent } from '../ui/Card';

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [visiblePasswords, setVisiblePasswords] = useState({});

  const togglePassword = (id) => setVisiblePasswords(prev => ({ ...prev, [id]: !prev[id] }));

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchStudents();
    fetchClasses();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admission.students, config);
      setStudents(response.data.data);
    } catch (error) {
      console.error('Error fetching students:', error);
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

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchStudents();
      return;
    }

    try {
      const response = await axios.get(
        API_ENDPOINTS.admission.searchStudents(searchQuery),
        config
      );
      setStudents(response.data.data);
    } catch (error) {
      console.error('Error searching students:', error);
      setMessage('Error searching students: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setShowEditForm(true);
    setMessage('');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setLoading(true);

    try {
      await axios.put(
        `${API_ENDPOINTS.admission.students}/${editingStudent._id}`,
        formData,
        config
      );
      setMessage('Student updated successfully');
      fetchStudents();
      setShowEditForm(false);
      setEditingStudent(null);
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this student? Note: This action cannot be undone.')) return;
    setLoading(true);

    try {
      await axios.delete(`${API_ENDPOINTS.admission.students}/${id}`, config);
      setMessage('Student deleted successfully');
      fetchStudents();
    } catch (error) {
      setMessage('Error deleting student: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setShowEditForm(false);
    setEditingStudent(null);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Student Management</h2>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <input
              type="text"
              placeholder="Search by name or Student ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1 max-w-sm mx-auto px-4 py-2 border border-gray-300 rounded-full focus:ring-blue-500 focus:border-blue-500"
            />
            <div className="flex flex-wrap gap-3 justify-center sm:justify-end">
              <button
                onClick={handleSearch}
                className="inline-flex items-center justify-center rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
              >
                Search
              </button>
              <button
                onClick={() => {
                  setSearchQuery('');
                  fetchStudents();
                }}
                className="inline-flex items-center justify-center rounded-full bg-slate-100 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition"
              >
                Clear
              </button>
            </div>
          </div>
        </div>

      {/* Edit Form */}
      {showEditForm && editingStudent && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Edit Student</h3>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  defaultValue={editingStudent.userId?.firstName}
                  required
                  className="mt-1 w-full max-w-sm mx-auto px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Middle Name</label>
                <input
                  type="text"
                  name="middleName"
                  defaultValue={editingStudent.userId?.middleName}
                  className="mt-1 w-full max-w-sm mx-auto px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  defaultValue={editingStudent.userId?.lastName}
                  required
                  className="mt-1 w-full max-w-sm mx-auto px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Date of Birth</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  defaultValue={editingStudent.dateOfBirth?.split('T')[0]}
                  className="mt-1 w-full max-w-sm mx-auto px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Country of Origin</label>
                <input
                  type="text"
                  name="countryOfOrigin"
                  defaultValue={editingStudent.countryOfOrigin}
                  className="mt-1 w-full max-w-sm mx-auto px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">State of Origin</label>
                <input
                  type="text"
                  name="stateOfOrigin"
                  defaultValue={editingStudent.stateOfOrigin}
                  className="mt-1 w-full max-w-sm mx-auto px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Class *</label>
                <select
                  name="currentClassId"
                  defaultValue={editingStudent.currentClassId?._id}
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
                <label className="block text-sm font-medium text-gray-700">Parent Phone Number</label>
                <input
                  type="tel"
                  name="parentPhoneNumber"
                  defaultValue={editingStudent.parentPhoneNumber}
                  className="mt-1 w-full max-w-sm mx-auto px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Parent Address</label>
              <textarea
                name="parentAddress"
                defaultValue={editingStudent.parentAddress}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                rows="2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Photo</label>
              <input
                type="file"
                name="photo"
                accept="image/*"
                className="mt-1 w-full"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition disabled:opacity-50"
              >
                Update Student
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex items-center justify-center rounded-full bg-slate-100 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Student List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold">All Students ({students.length})</h3>
        </div>
        <ResponsiveTable
          data={students}
          columns={[
            {
              key: 'photo',
              header: 'Photo',
              render: (student) => (
                student.userId?.photo ? (
                  <img
                    src={getFileUrl(student.userId.photo)}
                    alt={student.userId?.firstName}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                    <span className="text-xs text-gray-500">
                      {student.userId?.firstName?.[0]}{student.userId?.lastName?.[0]}
                    </span>
                  </div>
                )
              )
            },
            {
              key: 'studentId',
              header: 'Student ID',
              render: (student) => <span className="font-mono text-sm">{student.studentId}</span>
            },
            {
              key: 'name',
              header: 'Name',
              render: (student) => `${student.userId?.firstName || ''} ${student.userId?.middleName || ''} ${student.userId?.lastName || ''}`.trim()
            },
            {
              key: 'class',
              header: 'Class',
              render: (student) => student.currentClassId?.name || '—'
            },
            {
              key: 'parentPhone',
              header: 'Parent Phone',
              render: (student) => student.parentPhoneNumber || '—'
            },
            {
              key: 'password',
              header: 'Password',
              render: (student) => (
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm text-gray-800 min-w-20">
                    {visiblePasswords[student._id] ? (student.plainPassword || '—') : '••••••••'}
                  </span>
                  {student.plainPassword && (
                    <button onClick={() => togglePassword(student._id)}
                      className="text-xs text-blue-600 hover:text-blue-800 underline whitespace-nowrap">
                      {visiblePasswords[student._id] ? 'Hide' : 'Show'}
                    </button>
                  )}
                </div>
              )
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (student) => (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(student)}
                    className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(student._id)}
                    className="text-red-600 hover:text-red-900 text-sm font-medium"
                  >
                    Delete
                  </button>
                </div>
              )
            }
          ]}
          mobileCard={({ data: student }) => (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-start gap-3 mb-3">
                  {student.userId?.photo ? (
                    <img
                      src={getFileUrl(student.userId.photo)}
                      alt={student.userId?.firstName}
                      className="w-12 h-12 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                      <span className="text-sm text-gray-500">
                        {student.userId?.firstName?.[0]}{student.userId?.lastName?.[0]}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">
                      {student.userId?.firstName} {student.userId?.middleName} {student.userId?.lastName}
                    </h3>
                    <p className="text-sm text-gray-500 font-mono">{student.studentId}</p>
                    <p className="text-sm text-gray-600">{student.currentClassId?.name}</p>
                  </div>
                </div>
                <div className="space-y-2 mb-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Parent Phone:</span>
                    <span className="text-sm text-gray-900">{student.parentPhoneNumber || '—'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Password:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm text-gray-800">
                        {visiblePasswords[student._id] ? (student.plainPassword || '—') : '••••••••'}
                      </span>
                      {student.plainPassword && (
                        <button onClick={() => togglePassword(student._id)}
                          className="text-xs text-blue-600 hover:text-blue-800 underline">
                          {visiblePasswords[student._id] ? 'Hide' : 'Show'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleEdit(student)}
                    className="flex-1 px-3 py-2 bg-blue-50 text-blue-700 rounded-md text-sm font-medium hover:bg-blue-100 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(student._id)}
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

export default StudentManagement;
