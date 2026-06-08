import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';
import { getFileUrl } from '../../config/api';

const ClassStudentList = () => {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [students, setStudents] = useState([]);
  const [classInfo, setClassInfo] = useState(null);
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

  const handleClassSelect = async (classId) => {
    if (!classId) {
      setStudents([]);
      setClassInfo(null);
      setSelectedClass('');
      return;
    }

    setSelectedClass(classId);
    setLoading(true);
    setMessage('');

    try {
      const response = await axios.get(API_ENDPOINTS.admission.studentsByClass(classId), config);
      setStudents(response.data.data);
      setClassInfo(response.data.class);
    } catch (error) {
      setMessage('Error fetching students: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Class Student List</h2>
          <p className="max-w-2xl text-sm text-gray-600">Select a class to display its students and optionally print the list.</p>
        </div>
        {students.length > 0 && (
          <button onClick={handlePrint} className="rounded-3xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 print:hidden">
            Print List
          </button>
        )}
      </div>

      {message && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 print:hidden">{message}</div>
      )}

      <div className="rounded-3xl border border-gray-200 bg-white shadow-sm p-5 print:hidden">
        <label className="block text-sm font-semibold text-gray-700 mb-3">Select Class</label>
        <select value={selectedClass} onChange={(e) => handleClassSelect(e.target.value)} className="w-full rounded-3xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition">
          <option value="">-- Select a Class --</option>
          {classes.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
      </div>

      {loading && (
        <div className="text-center py-10">
          <div className="text-lg text-gray-600">Loading students...</div>
        </div>
      )}

      {!loading && students.length > 0 && (
        <div className="rounded-3xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100">
            <h3 className="text-xl font-semibold text-gray-900">{classInfo?.name} — {students.length} Student{students.length !== 1 ? 's' : ''}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-gray-500">S/N</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-gray-500">Photo</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-gray-500">Student ID</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-gray-500">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-gray-500">Parent Phone</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase text-gray-500">Parent Address</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {students.map((student, index) => (
                  <tr key={student._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{index + 1}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {student.userId?.photo ? (
                        <img src={getFileUrl(student.userId.photo)} alt={student.userId?.firstName} className="h-10 w-10 rounded-full object-cover" />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center text-sm text-gray-500">?
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">{student.studentId}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">{student.userId?.firstName} {student.userId?.middleName} {student.userId?.lastName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">{student.parentPhoneNumber}</td>
                    <td className="px-6 py-4 text-sm text-gray-800">{student.parentAddress}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && selectedClass && students.length === 0 && (
        <div className="rounded-3xl border border-gray-200 bg-white shadow-sm p-10 text-center">
          <p className="text-gray-600">No students found in this class.</p>
        </div>
      )}

      {!loading && !selectedClass && (
        <div className="rounded-3xl border border-gray-200 bg-white shadow-sm p-10 text-center">
          <p className="text-gray-600">Please select a class to view students.</p>
        </div>
      )}
    </div>
  );
};

export default ClassStudentList;
