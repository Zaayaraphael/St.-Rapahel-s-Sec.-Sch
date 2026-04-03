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
      return;
    }

    setSelectedClass(classId);
    setLoading(true);
    setMessage('');

    try {
      const response = await axios.get(
        API_ENDPOINTS.admission.studentsByClass(classId),
        config
      );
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
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Class Student List</h2>
        {students.length > 0 && (
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition print:hidden"
          >
            Print List
          </button>
        )}
      </div>

      {message && (
        <div className="p-4 rounded-md bg-red-100 text-red-700 print:hidden">
          {message}
        </div>
      )}

      {/* Class Filter */}
      <div className="bg-white p-4 rounded-lg shadow print:hidden">
        <label className="block text-sm font-medium text-gray-700 mb-2">Select Class</label>
        <select
          value={selectedClass}
          onChange={(e) => handleClassSelect(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">-- Select a Class --</option>
          {classes.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-8">
          <div className="text-lg text-gray-600">Loading students...</div>
        </div>
      )}

      {/* Student List */}
      {!loading && students.length > 0 && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold">
              {classInfo?.name} - {students.length} Student{students.length !== 1 ? 's' : ''}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">S/N</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Photo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Parent Phone</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Parent Address</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {students.map((student, index) => (
                  <tr key={student._id}>
                    <td className="px-6 py-4 whitespace-nowrap">{index + 1}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {student.userId?.photo && (
                        <img
                          src={getFileUrl(student.userId.photo)}
                          alt={student.userId?.firstName}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{student.studentId}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {student.userId?.firstName} {student.userId?.middleName} {student.userId?.lastName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">{student.parentPhoneNumber}</td>
                    <td className="px-6 py-4">{student.parentAddress}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!loading && selectedClass && students.length === 0 && (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-600">No students found in this class.</p>
        </div>
      )}

      {/* Initial State */}
      {!loading && !selectedClass && (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-600">Please select a class to view students.</p>
        </div>
      )}
    </div>
  );
};

export default ClassStudentList;
