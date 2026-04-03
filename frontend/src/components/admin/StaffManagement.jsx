import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';
import { getFileUrl } from '../../config/api';

const StaffManagement = () => {
  const [staff, setStaff] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.staff, config);
      const d = response.data;
      setStaff(Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []);
    } catch (error) {
      console.error('Error fetching staff:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setLoading(true);

    try {
      if (editingStaff) {
        await axios.put(`${API_ENDPOINTS.admin.staff}/${editingStaff._id}`, formData, config);
        setMessage('Staff updated successfully');
      } else {
        await axios.post(API_ENDPOINTS.admin.staff, formData, config);
        setMessage('Staff registered successfully');
      }
      fetchStaff();
      setShowForm(false);
      setEditingStaff(null);
      e.target.reset();
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (staffMember) => {
    setEditingStaff(staffMember);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this staff member?')) return;
    setLoading(true);
    try {
      await axios.delete(`${API_ENDPOINTS.admin.staff}/${id}`, config);
      setMessage('Staff deleted successfully');
      fetchStaff();
    } catch (error) {
      setMessage('Error deleting staff: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingStaff(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Staff Management</h2>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Register New Staff
        </button>
      </div>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Registration/Edit Form */}
      {showForm && (
        <div className="bg-gray-100 border border-gray-200 p-5">
          {/* Part A */}
          <div className="bg-white border border-gray-200 mb-4">
            <div className="px-5 pt-4 pb-3 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-800">Part A. Personal Information</h3>
            </div>
            <form id="staff-form" onSubmit={handleSubmit} className="px-5 pb-5 pt-3">
              <div className="grid grid-cols-3 gap-x-4 gap-y-3">
                {[
                  { name: 'firstName', placeholder: 'First Name*', required: true },
                  { name: 'middleName', placeholder: 'Middle Name' },
                  { name: 'lastName', placeholder: 'Last Name*', required: true },
                  { name: 'dateOfBirth', placeholder: 'Date of Birth', type: 'date' },
                  { name: 'phoneNumber', placeholder: 'Phone Number', type: 'tel' },
                  { name: 'nationality', placeholder: 'Nationality' },
                  { name: 'state', placeholder: 'State' },
                  { name: 'localGovernment', placeholder: 'Local Government' },
                ].map(({ name, placeholder, required, type = 'text' }) => (
                  <input key={name} type={type} name={name} placeholder={placeholder} required={required}
                    defaultValue={name === 'dateOfBirth' ? editingStaff?.dateOfBirth?.split('T')[0] : editingStaff?.[name]}
                    className="w-full px-3 py-2 border border-gray-300 text-sm bg-white text-gray-800 placeholder:text-gray-500 focus:outline-none focus:border-blue-400 transition-colors" />
                ))}
                <textarea name="address" placeholder="Address" rows={2} defaultValue={editingStaff?.address}
                  className="w-full px-3 py-2 border border-gray-300 text-sm bg-white text-gray-800 placeholder:text-gray-500 focus:outline-none focus:border-blue-400 transition-colors resize-none" />
              </div>
            </form>
          </div>

          {/* Part B */}
          <div className="bg-white border border-gray-200 mb-4">
            <div className="px-5 pt-4 pb-3 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-800">Part B. Account & Role</h3>
            </div>
            <div className="px-5 pb-5 pt-3">
              <div className="grid grid-cols-3 gap-x-4 gap-y-3">
                <input type="email" name="email" placeholder="Email*" form="staff-form"
                  defaultValue={editingStaff?.email} required={!editingStaff}
                  className="w-full px-3 py-2 border border-gray-300 text-sm bg-white text-gray-800 placeholder:text-gray-500 focus:outline-none focus:border-blue-400 transition-colors" />
                <input type="password" name="password" placeholder={editingStaff ? 'Password (leave blank to keep)' : 'Password*'}
                  form="staff-form" required={!editingStaff}
                  className="w-full px-3 py-2 border border-gray-300 text-sm bg-white text-gray-800 placeholder:text-gray-500 focus:outline-none focus:border-blue-400 transition-colors" />
                <select name="role" form="staff-form" defaultValue={editingStaff?.role || 'Teacher'} required
                  className="w-full px-3 py-2 border border-gray-300 text-sm bg-white text-gray-800 focus:outline-none focus:border-blue-400 transition-colors">
                  <option value="Teacher">Teacher</option>
                  <option value="Exam_Officer">Exam Officer</option>
                  <option value="Admission_Officer">Admission Officer</option>
                </select>
                <select name="department" form="staff-form" defaultValue={editingStaff?.department}
                  className="w-full px-3 py-2 border border-gray-300 text-sm bg-white text-gray-800 focus:outline-none focus:border-blue-400 transition-colors">
                  <option value="">-Select Department-</option>
                  <option value="Science">Science</option>
                  <option value="Art">Art</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Others">Others</option>
                </select>
                <input type="text" name="qualification" placeholder="Qualification" form="staff-form"
                  defaultValue={editingStaff?.qualification}
                  className="w-full px-3 py-2 border border-gray-300 text-sm bg-white text-gray-800 placeholder:text-gray-500 focus:outline-none focus:border-blue-400 transition-colors" />
                <input type="text" name="subjectsTaught" placeholder="Subjects Taught" form="staff-form"
                  defaultValue={editingStaff?.subjectsTaught}
                  className="w-full px-3 py-2 border border-gray-300 text-sm bg-white text-gray-800 placeholder:text-gray-500 focus:outline-none focus:border-blue-400 transition-colors" />
                <input type="text" name="emergencyContact" placeholder="Emergency Contact" form="staff-form"
                  defaultValue={editingStaff?.emergencyContact}
                  className="w-full px-3 py-2 border border-gray-300 text-sm bg-white text-gray-800 placeholder:text-gray-500 focus:outline-none focus:border-blue-400 transition-colors" />
                <input type="file" name="photo" accept="image/*" form="staff-form"
                  className="w-full px-3 py-2 border border-gray-300 text-sm bg-white text-gray-500 focus:outline-none focus:border-blue-400 transition-colors cursor-pointer" />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-center gap-4 pt-2 pb-1">
            <button type="button" onClick={handleCancel}
              className="flex items-center gap-2 px-7 py-2 border border-gray-400 text-sm text-gray-700 hover:bg-gray-200 transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Cancel
            </button>
            <button type="submit" form="staff-form" disabled={loading}
              className="flex items-center gap-2 px-7 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition-colors disabled:opacity-50">
              {loading ? (
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              )}
              {loading ? 'Saving...' : editingStaff ? 'Update Staff' : 'Register Staff'}
            </button>
          </div>
        </div>
      )}

      {/* Staff List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Photo</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {staff.map((s) => (
              <tr key={s._id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  {s.userId?.photo ? (
                    <img src={getFileUrl(s.userId.photo)} alt={s.userId?.firstName} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                      {s.userId?.firstName?.[0]}{s.userId?.lastName?.[0]}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {s.userId?.firstName} {s.userId?.middleName} {s.userId?.lastName}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">{s.userId?.email}</td>
                <td className="px-6 py-4 whitespace-nowrap">{s.userId?.role?.replace('_', ' ')}</td>
                <td className="px-6 py-4 whitespace-nowrap">{s.department}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <button onClick={() => handleEdit(s)} className="text-blue-600 hover:text-blue-900 mr-4">Edit</button>
                  <button onClick={() => handleDelete(s._id)} className="text-red-600 hover:text-red-900">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StaffManagement;
