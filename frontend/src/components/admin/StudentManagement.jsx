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

  useEffect(() => { fetchStudents(); fetchClasses(); }, []);

  const fetchStudents = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.students, config);
      const d = response.data;
      setStudents(Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : []);
    } catch (error) { console.error('Error fetching students:', error); }
  };

  const fetchClasses = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.classes, config);
      setClasses(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) { console.error('Error fetching classes:', error); }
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
    } finally { setLoading(false); }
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
    } finally { setLoading(false); }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingStudent(null);
    setCredentials(null);
    setGeoValue({ country: '', state: '', lga: '' });
  };

  const filteredStudents = students.filter(s => !selectedClass || s.currentClassId?._id === selectedClass);

  return (
    <div className="w-full flex flex-col gap-8 pb-16">
      {message && <Toast msg={message} type={message.includes('Error') ? 'error' : 'success'} />}

      {credentials && (
        <div className="bg-green-50 border-2 border-green-300 p-6 rounded-3xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white font-black text-sm">✓</span>
            </div>
            <h3 className="text-lg font-extrabold text-green-900">Student Registered!</h3>
          </div>
          <p className="text-sm text-green-800 mb-4 font-semibold">⚠️ Save these credentials — they won't be shown again.</p>
          <div className="bg-white border border-green-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Student ID</span>
              <span className="font-mono font-bold text-gray-900">{credentials.studentId}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Password</span>
              <span className="font-mono font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-lg">{credentials.password}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Class</span>
              <span className="font-semibold text-gray-900">{credentials.class}</span>
            </div>
          </div>
          <button onClick={() => setCredentials(null)} className="mt-3 text-xs text-green-700 hover:text-green-900 underline font-semibold">Dismiss</button>
        </div>
      )}

      <div className="flex justify-end">
        <Button size="lg" onClick={() => setShowForm(true)}>+ Register New Student</Button>
      </div>

      {showForm && (
        <SectionCard icon="🎓" title={editingStudent ? 'Edit Student' : 'Register New Student'} subtitle="Fill in student information">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="First Name" required><input type="text" name="firstName" defaultValue={editingStudent?.firstName} required className={inputCls} /></Field>
              <Field label="Middle Name" required><input type="text" name="middleName" defaultValue={editingStudent?.middleName} required className={inputCls} /></Field>
              <Field label="Last Name" required><input type="text" name="lastName" defaultValue={editingStudent?.lastName} required className={inputCls} /></Field>
              <Field label="Date of Birth"><input type="date" name="dateOfBirth" defaultValue={editingStudent?.dateOfBirth?.split('T')[0]} className={inputCls} /></Field>
            </div>
            <div className="mt-2">
              <CountryStateLGASelector value={geoValue} onChange={setGeoValue} namePrefix="" />
              <input type="hidden" name="countryOfOrigin" value={geoValue.country} />
              <input type="hidden" name="stateOfOrigin" value={geoValue.state} />
              <input type="hidden" name="localGovernment" value={geoValue.lga} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="Class" required>
                <select name="currentClassId" defaultValue={editingStudent?.currentClassId?._id} required className={inputCls}>
                  <option value="">Select Class</option>
                  {classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Parent Phone Number"><input type="tel" name="parentPhoneNumber" defaultValue={editingStudent?.parentPhoneNumber} className={inputCls} /></Field>
            </div>
            <Field label="Parent Address">
              <textarea name="parentAddress" defaultValue={editingStudent?.parentAddress} rows={2} className={`${inputCls} resize-none`} />
            </Field>
            <Field label={editingStudent ? 'Password (leave blank to keep)' : 'Password'} required={!editingStudent}>
              <input type="password" name="password" required={!editingStudent} className={inputCls} />
            </Field>
            <Field label="Photo">
              <input type="file" name="photo" accept="image/*"
                className="w-full px-4 py-3 text-sm bg-white border border-gray-200 rounded-xl text-gray-500 cursor-pointer file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-all" />
            </Field>
            <div className="flex justify-center gap-3 pt-4 border-t border-gray-100">
              <Button variant="outline" size="md" onClick={handleCancel}>Cancel</Button>
              <Button size="lg" type="submit" disabled={loading}>
                {loading ? 'Saving...' : editingStudent ? 'Update Student' : 'Register Student'}
              </Button>
            </div>
          </form>
        </SectionCard>
      )}

      <SectionCard icon="🎓" title="Student List" subtitle={`${filteredStudents.length} of ${students.length} student${students.length !== 1 ? 's' : ''}`}>
        <div className="mb-6 flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest whitespace-nowrap">Filter by Class</label>
            <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)}
              className="px-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 hover:border-gray-300 transition-all">
              <option value="">All Classes</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          {selectedClass && (
            <button onClick={() => setSelectedClass('')} className="text-xs text-blue-600 hover:underline font-semibold">Clear filter</button>
          )}
        </div>

        {filteredStudents.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-3">🔍</p>
            <p className="text-sm font-semibold text-gray-500">{selectedClass ? 'No students in this class' : 'No students registered yet'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-gray-100">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Photo', 'Student ID', 'Name', 'Class', 'Parent Phone', 'Password', 'Actions'].map(h => (
                    <th key={h} className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredStudents.map((s) => (
                  <tr key={s._id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-5 py-4">
                      {s.userId?.photo ? (
                        <img src={getFileUrl(s.userId.photo)} alt="" className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold text-sm">
                          {s.userId?.firstName?.[0]}{s.userId?.lastName?.[0]}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-gray-700">{s.studentId}</td>
                    <td className="px-5 py-4 font-semibold text-gray-800">
                      {s.userId?.firstName} {s.userId?.middleName} {s.userId?.lastName}
                    </td>
                    <td className="px-5 py-4 text-gray-600">{s.currentClassId?.name}</td>
                    <td className="px-5 py-4 text-gray-600">{s.parentPhoneNumber}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm text-gray-800 min-w-[80px]">
                          {visiblePasswords[s._id] ? (s.plainPassword || '—') : '••••••••'}
                        </span>
                        {s.plainPassword && (
                          <button onClick={() => togglePassword(s._id)}
                            className="text-xs text-blue-600 hover:text-blue-800 underline whitespace-nowrap font-semibold">
                            {visiblePasswords[s._id] ? 'Hide' : 'Show'}
                          </button>
                        )}
                      </div>
                    </td>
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

export default StudentManagement;
