import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';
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

const inputCls = `w-full max-w-sm mx-auto px-4 py-3 text-sm bg-white border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 hover:border-gray-300 transition-all duration-150`;

const StudentPromotion = () => {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [targetClass, setTargetClass] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };
  const classOrder = ['JSS 1', 'JSS 2', 'JSS 3', 'SS 1', 'SS 2', 'SS 3'];

  useEffect(() => { fetchClasses(); }, []);
  useEffect(() => { if (selectedClass) fetchStudents(); }, [selectedClass]);

  const fetchClasses = async () => {
    try {
      const r = await axios.get(API_ENDPOINTS.admin.classes, config);
      setClasses(Array.isArray(r.data) ? r.data : Array.isArray(r.data?.data) ? r.data.data : []);
    } catch (e) { console.error(e); }
  };

  const fetchStudents = async () => {
    try {
      const r = await axios.get(API_ENDPOINTS.admission.studentsByClass(selectedClass), config);
      setStudents(Array.isArray(r.data) ? r.data : Array.isArray(r.data?.data) ? r.data.data : []);
      setSelectedStudents([]);
    } catch (e) { console.error(e); }
  };

  const handleStudentSelection = (studentId) => {
    setSelectedStudents(prev => prev.includes(studentId) ? prev.filter(id => id !== studentId) : [...prev, studentId]);
  };

  const handleSelectAll = () => {
    setSelectedStudents(selectedStudents.length === students.length ? [] : students.map(s => s._id));
  };

  const handlePromotion = async () => {
    if (selectedStudents.length === 0) { setMessage('Error: Please select at least one student to promote'); return; }
    if (!targetClass) { setMessage('Error: Please select a target class'); return; }
    setLoading(true);
    try {
      await axios.post(API_ENDPOINTS.exam.promote, { classId: selectedClass, studentIds: selectedStudents }, config);
      setMessage(`Successfully promoted ${selectedStudents.length} student(s)`);
      fetchStudents();
      setSelectedStudents([]);
      setTargetClass('');
    } catch (error) {
      setMessage('Error promoting students: ' + (error.response?.data?.message || error.message));
    } finally { setLoading(false); }
  };

  const getNextClass = (currentClassName) => {
    const currentIndex = classOrder.indexOf(currentClassName);
    if (currentIndex >= 0 && currentIndex < classOrder.length - 1) return classOrder[currentIndex + 1];
    return null;
  };

  const getAvailableTargetClasses = () => classes.filter(c => c._id !== selectedClass);

  const getRecommendedClass = () => {
    const currentClass = classes.find(c => c._id === selectedClass);
    if (!currentClass) return null;
    const nextClassName = getNextClass(currentClass.name);
    if (nextClassName) return classes.find(c => c.name === nextClassName);
    return null;
  };

  return (
    <div className="w-full flex flex-col gap-8 pb-16">
      {message && <Toast msg={message} type={message.includes('Error') ? 'error' : 'success'} />}

      <SectionCard icon="⚙️" title="Select Classes" subtitle="Choose source and target class for promotion">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Promote From</label>
            <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)} className={inputCls}>
              <option value="">Select Class</option>
              {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">
              Promote To
              {getRecommendedClass() && <span className="text-blue-500 ml-1 normal-case font-normal">(Recommended: {getRecommendedClass().name})</span>}
            </label>
            <select value={targetClass} onChange={e => setTargetClass(e.target.value)} disabled={!selectedClass} className={inputCls}>
              <option value="">Select Target Class</option>
              {getAvailableTargetClasses().map(c => (
                <option key={c._id} value={c._id}>
                  {c.name}{c._id === getRecommendedClass()?._id ? ' (Recommended)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>
      </SectionCard>

      {students.length > 0 && (
        <SectionCard icon="🎓" title={`Students in ${classes.find(c => c._id === selectedClass)?.name}`} subtitle={`${selectedStudents.length} of ${students.length} selected`}>
          <div className="flex justify-between items-center mb-5">
            <span className="text-sm text-gray-500">{selectedStudents.length} selected</span>
            <Button variant="outline" size="md" onClick={handleSelectAll}>
              {selectedStudents.length === students.length ? 'Deselect All' : 'Select All'}
            </Button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-gray-100">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">
                    <input type="checkbox" checked={selectedStudents.length === students.length && students.length > 0}
                      onChange={handleSelectAll} className="rounded border-gray-300 accent-blue-600" />
                  </th>
                  {['Student ID', 'Name', 'Current Class', 'Date of Birth'].map(h => (
                    <th key={h} className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {students.map(student => (
                  <tr key={student._id} className={`hover:bg-gray-50/60 transition-colors ${selectedStudents.includes(student._id) ? 'bg-blue-50/50' : ''}`}>
                    <td className="px-5 py-4">
                      <input type="checkbox" checked={selectedStudents.includes(student._id)}
                        onChange={() => handleStudentSelection(student._id)} className="rounded border-gray-300 accent-blue-600" />
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-gray-700">{student.studentId}</td>
                    <td className="px-5 py-4 font-semibold text-gray-800">{student.firstName} {student.middleName} {student.lastName}</td>
                    <td className="px-5 py-4 text-gray-600">{student.currentClassId?.name}</td>
                    <td className="px-5 py-4 text-gray-600">{student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-6 pt-5 border-t border-gray-100">
            <div className="text-sm text-gray-500">
              {selectedStudents.length > 0 && targetClass && (
                <span>Ready to promote <strong>{selectedStudents.length}</strong> student(s) to <strong>{classes.find(c => c._id === targetClass)?.name}</strong></span>
              )}
            </div>
            <Button size="lg" onClick={handlePromotion} disabled={loading || selectedStudents.length === 0 || !targetClass}>
              {loading ? 'Promoting...' : `Promote ${selectedStudents.length} Student(s)`}
            </Button>
          </div>
        </SectionCard>
      )}

      <SectionCard icon="📋" title="Promotion Guidelines" subtitle="Important notes about student promotion">
        <ul className="space-y-2 text-sm text-gray-600">
          {[
            'Students are typically promoted to the next class level (JSS 1 → JSS 2 → JSS 3 → SS 1 → SS 2 → SS 3)',
            'SS 3 students who complete their studies should be moved to graduated status',
            'Students with poor performance may need to repeat their current class',
            'Bulk promotion is available for efficiency, but individual assessment is recommended',
            'This action cannot be easily undone, so please verify selections carefully',
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-blue-500 font-bold mt-0.5">•</span>
              {item}
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
};

export default StudentPromotion;
