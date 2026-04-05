import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';
import { getFileUrl } from '../../config/api';
import CountryStateLGASelector from '../ui/CountryStateLGASelector';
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

const Field = ({ label, required, children }) => (
  <div className="flex flex-col gap-2">
    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest">
      {label}{required && <span className="text-red-500 ml-1">*</span>}
    </label>
    {children}
  </div>
);

const StaffManagement = () => {
  const [staff, setStaff] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [geoValue, setGeoValue] = useState({ country: '', state: '', lga: '' });

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => { fetchStaff(); }, []);

  const fetchStaff = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.staff, config);
      const d = response.data;
      setStaff(Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []);
    } catch (error) { console.error('Error fetching staff:', error); }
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
    } finally { setLoading(false); }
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
    } finally { setLoading(false); }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingStaff(null);
    setGeoValue({ country: '', state: '', lga: '' });
  };

  return (
    <div className="w-full flex flex-col  gap-8 pb-16">
      {message && <Toast msg={message} type={message.includes('Error') ? 'error' : 'success'} />}

      <div className="flex justify-end">
        <Button size="lg" onClick={() => setShowForm(true)}>+ Register New Staff</Button>
      </div>

      {showForm && (
        <div className="max-w-5xl mx-auto">
        <SectionCard icon="👩‍🏫" title={editingStaff ? 'Edit Staff Member' : 'Register New Staff'} subtitle="Fill in all required information">
          <form id="staff-form" onSubmit={handleSubmit} className="space-y-8">
            {/* Part A */}
            <div>
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-5 pb-2 border-b border-gray-100">A. Personal Information</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[
                  { name: 'firstName', label: 'First Name', required: true },
                  { name: 'middleName', label: 'Middle Name' },
                  { name: 'lastName', label: 'Last Name', required: true },
                  { name: 'dateOfBirth', label: 'Date of Birth', type: 'date' },
                  { name: 'phoneNumber', label: 'Phone Number', type: 'tel' },
                ].map(({ name, label, required, type = 'text' }) => (
                  <Field key={name} label={label} required={required}>
                    <input type={type} name={name} required={required}
                      defaultValue={name === 'dateOfBirth' ? editingStaff?.dateOfBirth?.split('T')[0] : editingStaff?.[name]}
                      className={inputCls} />
                  </Field>
                ))}
                <Field label="Address">
                  <textarea name="address" rows={3} defaultValue={editingStaff?.address}
                    className={`${inputCls} resize-none`} />
                </Field>
              </div>
              <div className="mt-5">
                <CountryStateLGASelector value={geoValue} onChange={setGeoValue} namePrefix="_geo" />
                <input type="hidden" name="nationality" value={geoValue.country} />
                <input type="hidden" name="state" value={geoValue.state} />
                <input type="hidden" name="localGovernment" value={geoValue.lga} />
              </div>
            </div>

            {/* Part B */}
            <div>
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-5 pb-2 border-b border-gray-100">B. Account & Role</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6 max-w-md mx-auto sm:max-w-none sm:mx-0">
                <Field label="Email" required={!editingStaff}>
                  <input type="email" name="email" defaultValue={editingStaff?.email} required={!editingStaff} className={inputCls} />
                </Field>
                <Field label={editingStaff ? 'Password (leave blank to keep)' : 'Password'} required={!editingStaff}>
                  <input type="password" name="password" required={!editingStaff} className={inputCls} />
                </Field>
                <Field label="Role" required>
                  <select name="role" defaultValue={editingStaff?.role || 'Teacher'} required className={inputCls}>
                    <option value="Teacher">Teacher</option>
                    <option value="Exam_Officer">Exam Officer</option>
                    <option value="Admission_Officer">Admission Officer</option>
                  </select>
                </Field>
                <Field label="Department">
                  <select name="department" defaultValue={editingStaff?.department} className={inputCls}>
                    <option value="">Select Department</option>
                    <option value="Science">Science</option>
                    <option value="Art">Art</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Others">Others</option>
                  </select>
                </Field>
                <Field label="Qualification">
                  <input type="text" name="qualification" defaultValue={editingStaff?.qualification} className={inputCls} />
                </Field>
                <Field label="Subjects Taught">
                  <input type="text" name="subjectsTaught" defaultValue={editingStaff?.subjectsTaught} className={inputCls} />
                </Field>
                <Field label="Emergency Contact">
                  <input type="text" name="emergencyContact" defaultValue={editingStaff?.emergencyContact} className={inputCls} />
                </Field>
                <Field label="Photo">
                  <input type="file" name="photo" accept="image/*"
                    className="w-full px-4 py-3 text-sm bg-white border border-gray-200 rounded-xl text-gray-500 cursor-pointer file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-all" />
                </Field>
              </div>
            </div>

            <div className="flex justify-center gap-3 pt-4 border-t border-gray-100">
              <Button variant="outline" size="md" onClick={handleCancel}>Cancel</Button>
              <Button size="lg" type="submit" disabled={loading}>
                {loading ? 'Saving...' : editingStaff ? 'Update Staff' : 'Register Staff'}
              </Button>
            </div>
          </form>
        </SectionCard>
        </div>
      )}

      <SectionCard icon="📋" title="All Staff" subtitle={`${staff.length} staff member${staff.length !== 1 ? 's' : ''} registered`}>
        {staff.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-3">👩‍🏫</p>
            <p className="text-sm font-semibold text-gray-500">No staff registered yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-gray-100">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Photo', 'Name', 'Email', 'Role', 'Department', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {staff.map((s) => (
                  <tr key={s._id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-5 py-4">
                      {s.userId?.photo ? (
                        <img src={getFileUrl(s.userId.photo)} alt={s.userId?.firstName} className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm">
                          {s.userId?.firstName?.[0]}{s.userId?.lastName?.[0]}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4 font-semibold text-gray-800">
                      {s.userId?.firstName} {s.userId?.middleName} {s.userId?.lastName}
                    </td>
                    <td className="px-5 py-4 text-gray-600">{s.userId?.email}</td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">
                        {s.userId?.role?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-gray-600">{s.department || '—'}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <Button variant="outline" size="md" onClick={() => handleEdit(s)}>Edit</Button>
                        <Button variant="destructive" size="md" onClick={() => handleDelete(s._id)}>Delete</Button>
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

export default StaffManagement;
