import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';
import { getFileUrl } from '../../config/api';
import CountryStateLGASelector from '../ui/CountryStateLGASelector';
const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [credentials, setCredentials] = useState(null);
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [geoValue, setGeoValue] = useState({ country: '', state: '', lga: '' });

  const togglePassword = (id) => setVisiblePasswords(prev => ({ ...prev, [id]: !prev[id] }));

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchStudents();
    fetchClasses();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.students, config);
      const d = response.data;
      setStudents(Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setLoading(true);

    try {
      if (editingStudent) {
        await axios.put(`${API_ENDPOINTS.admin.students}/${editingStudent._id}`, formData, config);
        setMessage('Student updated successfully');
        setCredentials(null);
      } else {
        const response = await axios.post(API_ENDPOINTS.admin.students, formData, config);
        setMessage('Student registered successfully');
        setCredentials(response.data.credentials);
      }
      fetchStudents();
      setShowForm(false);
      setEditingStudent(null);
      e.target.reset();
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setGeoValue({
      country: student?.countryOfOrigin || '',
      state: student?.stateOfOrigin || '',
      lga: student?.localGovernment || '',
    });
    setShowForm(true);
    setCredentials(null);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this student?')) return;
    setLoading(true);
    try {
      await axios.delete(`${API_ENDPOINTS.admin.students}/${id}`, config);
      setMessage('Student deleted successfully');
      fetchStudents();
    } catch (error) {
      setMessage('Error deleting student: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingStudent(null);
    setCredentials(null);
    setGeoValue({ country: '', state: '', lga: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Student Management</h2>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Register New Student
        </button>
      </div>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Credentials Display */}
      {credentials && (
        <div className="bg-blue-50 border border-blue-200 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">Student Registration Successful!</h3>
          <div className="space-y-2">
            <p><span className="font-medium">Student ID:</span> {credentials.studentId}</p>
            <p><span className="font-medium">Password:</span> {credentials.password}</p>
            <p><span className="font-medium">Class:</span> {credentials.class}</p>
          </div>
          <p className="mt-4 text-sm text-blue-700">Please save these credentials. The student will need them to log in.</p>
        </div>
      )}

      {/* Class Filter */}
      <div className="bg-white p-4 rounded-lg shadow flex items-center gap-4">
        <label className="text-sm font-medium text-gray-700 whitespace-nowrap">Filter by Class:</label>
        <select
          value={selectedClass}
          onChange={e => setSelectedClass(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm w-48"
        >
          <option value="">All Classes</option>
          {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        {selectedClass && (
          <button onClick={() => setSelectedClass('')} className="text-sm text-gray-500 hover:text-gray-700 underline">
            Clear
          </button>
        )}
        <span className="text-sm text-gray-500 ml-auto">
          {students.filter(s => !selectedClass || s.currentClassId?._id === selectedClass).length} student(s)
        </span>
      </div>
      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">
            {editingStudent ? 'Edit Student' : 'Register New Student'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  defaultValue={editingStudent?.firstName}
                  required
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Middle Name *</label>
                <input
                  type="text"
                  name="middleName"
                  defaultValue={editingStudent?.middleName}
                  required
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  defaultValue={editingStudent?.lastName}
                  required
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Date of Birth</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  defaultValue={editingStudent?.dateOfBirth?.split('T')[0]}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
            </div>
            {/* Country / State / LGA */}
            <div className="mt-4">
              <CountryStateLGASelector
                value={geoValue}
                onChange={setGeoValue}
                namePrefix=""
              />
              <input type="hidden" name="countryOfOrigin" value={geoValue.country} />
              <input type="hidden" name="stateOfOrigin" value={geoValue.state} />
              <input type="hidden" name="localGovernment" value={geoValue.lga} />
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Class *</label>
                <select
                  name="currentClassId"
                  defaultValue={editingStudent?.currentClassId?._id}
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
                  defaultValue={editingStudent?.parentPhoneNumber}
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Parent Address</label>
              <textarea
                name="parentAddress"
                defaultValue={editingStudent?.parentAddress}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                rows="2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Password {!editingStudent && '*'}</label>
              <input
                type="password"
                name="password"
                required={!editingStudent}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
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
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
              >
                {editingStudent ? 'Update Student' : 'Register Student'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Student List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Photo</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Class</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Parent Phone</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Password</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {students
              .filter(s => !selectedClass || s.currentClassId?._id === selectedClass)
              .map((s) => (
              <tr key={s._id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  {s.userId?.photo ? (
                    <img src={getFileUrl(s.userId.photo)} alt="" className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold text-sm">
                      {s.userId?.firstName?.[0]}{s.userId?.lastName?.[0]}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">{s.studentId}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {s.userId?.firstName} {s.userId?.middleName} {s.userId?.lastName}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">{s.currentClassId?.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">{s.parentPhoneNumber}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm text-gray-800 min-w-[80px]">
                      {visiblePasswords[s._id] ? (s.plainPassword || '—') : '••••••••'}
                    </span>
                    {s.plainPassword && (
                      <button onClick={() => togglePassword(s._id)}
                        className="text-xs text-blue-600 hover:text-blue-800 underline whitespace-nowrap">
                        {visiblePasswords[s._id] ? 'Hide' : 'Show'}
                      </button>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button onClick={() => handleEdit(s)} className="text-blue-600 hover:text-blue-900 mr-4 text-sm">Edit</button>
                  <button onClick={() => handleDelete(s._id)} className="text-red-600 hover:text-red-900 text-sm">Delete</button>
                </td>
              </tr>
            ))}
            {students.filter(s => !selectedClass || s.currentClassId?._id === selectedClass).length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-gray-400 text-sm">
                  {selectedClass ? 'No students in this class.' : 'No students registered yet.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentManagement;
