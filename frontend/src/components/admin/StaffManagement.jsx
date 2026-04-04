import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';
import { getFileUrl } from '../../config/api';
import CountryStateLGASelector from '../ui/CountryStateLGASelector';

const StaffManagement = () => {
  const [staff, setStaff] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [geoValue, setGeoValue] = useState({ country: '', state: '', lga: '' });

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
    setGeoValue({
      country: staffMember?.nationality || '',
      state: staffMember?.state || '',
      lga: staffMember?.localGovernment || '',
    });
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
    setGeoValue({ country: '', state: '', lga: '' });
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-sm">
      <div className="space-y-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Staff Management</h2>
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary px-6 py-3 text-base"
          >
            Register New Staff
          </button>
        </div>

        {message && (
          <div className={`p-6 rounded-lg shadow-sm ${message.includes('Error') ? 'bg-red-50 border border-red-200 text-red-800' : 'bg-green-50 border border-green-200 text-green-800'}`}>
            {message}
          </div>
        )}

      {/* Registration/Edit Form */}
      {showForm && (
        <form id="staff-form" onSubmit={handleSubmit}>
          <div className="bg-gray-50 border border-gray-300 rounded-lg p-8 shadow-sm">
            {/* Part A */}
            <div className="bg-white border border-gray-300 rounded-lg mb-6 shadow-sm overflow-hidden">
              <div className="px-8 py-5 border-b border-gray-200">
                <h3 className="text-lg font-bold text-gray-800">Part A. Personal Information</h3>
              </div>
              <div className="px-8 pb-6 pt-5">
                <div className="grid grid-cols-3 gap-x-6 gap-y-5">
                {[
                  { name: 'firstName', placeholder: 'First Name*', required: true },
                  { name: 'middleName', placeholder: 'Middle Name' },
                  { name: 'lastName', placeholder: 'Last Name*', required: true },
                  { name: 'dateOfBirth', placeholder: 'Date of Birth', type: 'date' },
                  { name: 'phoneNumber', placeholder: 'Phone Number', type: 'tel' },
                ].map(({ name, placeholder, required, type = 'text' }) => (
                  <input key={name} type={type} name={name} placeholder={placeholder} required={required}
                    defaultValue={name === 'dateOfBirth' ? editingStaff?.dateOfBirth?.split('T')[0] : editingStaff?.[name]}
                    className="w-full px-4 py-3 border border-gray-300 text-sm bg-white text-gray-800 placeholder:text-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all rounded-md" />
                ))}
                <textarea name="address" placeholder="Address" rows={3} defaultValue={editingStaff?.address}
                  className="w-full px-4 py-3 border border-gray-300 text-sm bg-white text-gray-800 placeholder:text-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all rounded-md resize-none" />
              </div>
              <div className="mt-5">
                <CountryStateLGASelector
                  value={geoValue}
                  onChange={setGeoValue}
                  namePrefix="_geo"
                />
                {/* Map geo values to the backend field names */}
                <input type="hidden" name="nationality" value={geoValue.country} />
                <input type="hidden" name="state" value={geoValue.state} />
                <input type="hidden" name="localGovernment" value={geoValue.lga} />
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-300 rounded-lg mb-6 shadow-sm overflow-hidden">
            <div className="px-8 py-5 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-800">Part B. Account & Role</h3>
            </div>
            <div className="px-8 pb-6 pt-5">
              <div className="grid grid-cols-3 gap-x-6 gap-y-5">
                <input type="email" name="email" placeholder="Email*"
                  defaultValue={editingStaff?.email} required={!editingStaff}
                  className="w-full px-4 py-3 border border-gray-300 text-sm bg-white text-gray-800 placeholder:text-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all rounded-md" />
                <input type="password" name="password" placeholder={editingStaff ? 'Password (leave blank to keep)' : 'Password*'}
                  required={!editingStaff}
                  className="w-full px-4 py-3 border border-gray-300 text-sm bg-white text-gray-800 placeholder:text-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all rounded-md" />
                <select name="role" defaultValue={editingStaff?.role || 'Teacher'} required
                  className="w-full px-4 py-3 border border-gray-300 text-sm bg-white text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all rounded-md">
                  <option value="Teacher">Teacher</option>
                  <option value="Exam_Officer">Exam Officer</option>
                  <option value="Admission_Officer">Admission Officer</option>
                </select>
                <select name="department" defaultValue={editingStaff?.department}
                  className="w-full px-4 py-3 border border-gray-300 text-sm bg-white text-gray-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all rounded-md">
                  <option value="">-Select Department-</option>
                  <option value="Science">Science</option>
                  <option value="Art">Art</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Others">Others</option>
                </select>
                <input type="text" name="qualification" placeholder="Qualification"
                  defaultValue={editingStaff?.qualification}
                  className="w-full px-4 py-3 border border-gray-300 text-sm bg-white text-gray-800 placeholder:text-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all rounded-md" />
                <input type="text" name="subjectsTaught" placeholder="Subjects Taught"
                  defaultValue={editingStaff?.subjectsTaught}
                  className="w-full px-4 py-3 border border-gray-300 text-sm bg-white text-gray-800 placeholder:text-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all rounded-md" />
                <input type="text" name="emergencyContact" placeholder="Emergency Contact"
                  defaultValue={editingStaff?.emergencyContact}
                  className="w-full px-4 py-3 border border-gray-300 text-sm bg-white text-gray-800 placeholder:text-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all rounded-md" />
                <input type="file" name="photo" accept="image/*"
                  className="w-full px-4 py-3 border border-gray-300 text-sm bg-white text-gray-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all rounded-md cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-center gap-6 pt-6 pb-4">
            <button type="button" onClick={handleCancel}
              className="btn-secondary flex items-center gap-3 px-6 py-3 text-base">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="btn-success flex items-center gap-3 px-6 py-3 text-base disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? (
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              )}
              {loading ? 'Saving...' : editingStaff ? 'Update Staff' : 'Register Staff'}
            </button>
          </div>
          </div>
        </form>
      )}

      {/* Staff List */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Photo</th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
              <th className="px-8 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {staff.map((s) => (
              <tr key={s._id} className="hover:bg-gray-50 transition-colors">
                <td className="px-8 py-5 whitespace-nowrap">
                  {s.userId?.photo ? (
                    <img src={getFileUrl(s.userId.photo)} alt={s.userId?.firstName} className="w-12 h-12 rounded-full object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                      {s.userId?.firstName?.[0]}{s.userId?.lastName?.[0]}
                    </div>
                  )}
                </td>
                <td className="px-8 py-5 whitespace-nowrap text-sm font-medium text-gray-900">
                  {s.userId?.firstName} {s.userId?.middleName} {s.userId?.lastName}
                </td>
                <td className="px-8 py-5 whitespace-nowrap text-sm text-gray-500">{s.userId?.email}</td>
                <td className="px-8 py-5 whitespace-nowrap text-sm text-gray-500">{s.userId?.role?.replace('_', ' ')}</td>
                <td className="px-8 py-5 whitespace-nowrap text-sm text-gray-500">{s.department}</td>
                <td className="px-8 py-5 whitespace-nowrap text-sm font-medium">
                  <button onClick={() => handleEdit(s)} className="text-blue-600 hover:text-blue-900 mr-6 px-3 py-1 rounded-md hover:bg-blue-50 transition-colors">Edit</button>
                  <button onClick={() => handleDelete(s._id)} className="text-red-600 hover:text-red-900 px-3 py-1 rounded-md hover:bg-red-50 transition-colors">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
</div>
  );
};

export default StaffManagement;
