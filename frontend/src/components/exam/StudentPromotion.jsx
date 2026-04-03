import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';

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

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      fetchStudents();
    }
  }, [selectedClass]);

  const fetchClasses = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.classes, config);
      setClasses(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchStudents = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admission.studentsByClass(selectedClass), config);
      setStudents(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
      setSelectedStudents([]);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleStudentSelection = (studentId) => {
    setSelectedStudents(prev => {
      if (prev.includes(studentId)) {
        return prev.filter(id => id !== studentId);
      } else {
        return [...prev, studentId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectedStudents.length === students.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map(s => s._id));
    }
  };

  const handlePromotion = async () => {
    if (selectedStudents.length === 0) {
      setMessage('Error: Please select at least one student to promote');
      return;
    }

    if (!targetClass) {
      setMessage('Error: Please select a target class');
      return;
    }

    setLoading(true);
    try {
      await axios.post(API_ENDPOINTS.exam.promote, {
        classId: selectedClass,
        studentIds: selectedStudents,
      }, config);
      
      setMessage(`Successfully promoted ${selectedStudents.length} student(s)`);
      fetchStudents(); // Refresh the student list
      setSelectedStudents([]);
      setTargetClass('');
    } catch (error) {
      setMessage('Error promoting students: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getNextClass = (currentClassName) => {
    const currentIndex = classOrder.indexOf(currentClassName);
    if (currentIndex >= 0 && currentIndex < classOrder.length - 1) {
      return classOrder[currentIndex + 1];
    }
    return null;
  };

  const getAvailableTargetClasses = () => {
    const currentClass = classes.find(c => c._id === selectedClass);
    if (!currentClass) return classes;

    const nextClassName = getNextClass(currentClass.name);
    if (nextClassName) {
      // Show the next class as the primary option, but allow other classes too
      return classes.filter(c => c._id !== selectedClass);
    }
    
    return classes.filter(c => c._id !== selectedClass);
  };

  const getRecommendedClass = () => {
    const currentClass = classes.find(c => c._id === selectedClass);
    if (!currentClass) return null;

    const nextClassName = getNextClass(currentClass.name);
    if (nextClassName) {
      return classes.find(c => c.name === nextClassName);
    }
    
    return null;
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Student Promotion</h2>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Class Selection */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Select Class to Promote From</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">Select Class</option>
              {classes.map((cls) => (
                <option key={cls._id} value={cls._id}>{cls.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Promote To Class
              {getRecommendedClass() && (
                <span className="text-blue-600 text-xs ml-2">
                  (Recommended: {getRecommendedClass().name})
                </span>
              )}
            </label>
            <select
              value={targetClass}
              onChange={(e) => setTargetClass(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
              disabled={!selectedClass}
            >
              <option value="">Select Target Class</option>
              {getAvailableTargetClasses().map((cls) => (
                <option 
                  key={cls._id} 
                  value={cls._id}
                  className={cls._id === getRecommendedClass()?._id ? 'bg-blue-50 font-medium' : ''}
                >
                  {cls.name}
                  {cls._id === getRecommendedClass()?._id && ' (Recommended)'}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Student List */}
      {students.length > 0 && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">
                Students in {classes.find(c => c._id === selectedClass)?.name}
              </h3>
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600">
                  {selectedStudents.length} of {students.length} selected
                </span>
                <button
                  onClick={handleSelectAll}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                >
                  {selectedStudents.length === students.length ? 'Deselect All' : 'Select All'}
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    <input
                      type="checkbox"
                      checked={selectedStudents.length === students.length && students.length > 0}
                      onChange={handleSelectAll}
                      className="rounded border-gray-300"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Current Class</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date of Birth</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {students.map((student) => (
                  <tr 
                    key={student._id}
                    className={selectedStudents.includes(student._id) ? 'bg-blue-50' : ''}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedStudents.includes(student._id)}
                        onChange={() => handleStudentSelection(student._id)}
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {student.studentId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {student.firstName} {student.middleName} {student.lastName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {student.currentClassId?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Promotion Action */}
          <div className="p-6 border-t border-gray-200 bg-gray-50">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-600">
                {selectedStudents.length > 0 && targetClass && (
                  <span>
                    Ready to promote {selectedStudents.length} student(s) to{' '}
                    <strong>{classes.find(c => c._id === targetClass)?.name}</strong>
                  </span>
                )}
              </div>
              <button
                onClick={handlePromotion}
                disabled={loading || selectedStudents.length === 0 || !targetClass}
                className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400"
              >
                {loading ? 'Promoting...' : `Promote ${selectedStudents.length} Student(s)`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Promotion Guidelines */}
      <div className="bg-yellow-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-yellow-800 mb-2">Promotion Guidelines</h3>
        <ul className="text-sm text-yellow-700 space-y-1">
          <li>• Students are typically promoted to the next class level (JSS 1 → JSS 2 → JSS 3 → SS 1 → SS 2 → SS 3)</li>
          <li>• SS 3 students who complete their studies should be moved to graduated status</li>
          <li>• Students with poor performance may need to repeat their current class</li>
          <li>• Bulk promotion is available for efficiency, but individual assessment is recommended</li>
          <li>• This action cannot be easily undone, so please verify selections carefully</li>
        </ul>
      </div>
    </div>
  );
};

export default StudentPromotion;