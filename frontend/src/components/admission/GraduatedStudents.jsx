import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';
import { getFileUrl } from '../../config/api';

const GraduatedStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchGraduatedStudents();
  }, []);

  const fetchGraduatedStudents = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        API_ENDPOINTS.admission.graduatedStudents,
        config
      );
      setStudents(response.data.data);
    } catch (error) {
      setMessage('Error fetching graduated students: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="text-lg text-gray-600">Loading graduated students...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Graduated Students</h2>
          <p className="max-w-2xl text-sm text-gray-600 mt-2">View and manage students who have completed their schooling</p>
        </div>
        {students.length > 0 && (
          <button
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-emerald-700 transition print:hidden"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4H9a2 2 0 00-2 2v2a2 2 0 002 2h10a2 2 0 002-2v-2a2 2 0 00-2-2h-2m-4-4V5a2 2 0 012-2h6a2 2 0 012 2v4" />
            </svg>
            Print List
          </button>
        )}
      </div>

      {message && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 print:hidden">
          {message}
        </div>
      )}

      {students.length > 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
          <div className="px-8 py-6 border-b border-gray-200">
            <h3 className="text-lg font-bold text-gray-900">
              Total Graduated Students: <span className="text-blue-600">{students.length}</span>
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-8 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-600">S/N</th>
                  <th className="px-8 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-600">Photo</th>
                  <th className="px-8 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-600">Student ID</th>
                  <th className="px-8 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-600">Name</th>
                  <th className="px-8 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-600">Session</th>
                  <th className="px-8 py-4 text-left text-xs font-bold uppercase tracking-wider text-gray-600">Parent Phone</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {students.map((student, index) => (
                  <tr key={student._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-8 py-4 whitespace-nowrap text-sm font-medium text-gray-700">{index + 1}</td>
                    <td className="px-8 py-4 whitespace-nowrap">
                      {student.userId?.photo && (
                        <img
                          src={getFileUrl(student.userId.photo)}
                          alt={student.userId?.firstName}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      )}
                    </td>
                    <td className="px-8 py-4 whitespace-nowrap text-sm font-mono text-gray-800">{student.studentId}</td>
                    <td className="px-8 py-4 whitespace-nowrap text-sm text-gray-800">
                      {student.userId?.firstName} {student.userId?.middleName} {student.userId?.lastName}
                    </td>
                    <td className="px-8 py-4 whitespace-nowrap text-sm text-gray-800">{student.admissionSession}</td>
                    <td className="px-8 py-4 whitespace-nowrap text-sm text-gray-800">{student.parentPhoneNumber}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm p-12 text-center">
          <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
          </svg>
          <p className="text-gray-600">No graduated students found yet.</p>
        </div>
      )}
    </div>
  );
};

export default GraduatedStudents;
