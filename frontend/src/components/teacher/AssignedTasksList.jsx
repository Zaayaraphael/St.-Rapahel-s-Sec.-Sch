import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, getAuthConfig } from '../../config/api';

const AssignedTasksList = ({ onTaskSelect }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_ENDPOINTS.teacher.tasks, getAuthConfig());
      
      if (response.data.success) {
        setTasks(response.data.data.tasks || []);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
      setError('Failed to load assigned tasks');
    } finally {
      setLoading(false);
    }
  };

  const getTaskTypeLabel = (taskType) => {
    const labels = {
      'Score_Upload': 'Score Upload',
      'Rating': 'Student Rating',
      'Class_Teacher_Comment': 'Class Teacher Comments',
      'Attendance': 'Attendance Management'
    };
    return labels[taskType] || taskType;
  };

  const getTaskTypeColor = (taskType) => {
    const colors = {
      'Score_Upload': 'bg-blue-100 text-blue-800',
      'Rating': 'bg-green-100 text-green-800',
      'Class_Teacher_Comment': 'bg-purple-100 text-purple-800',
      'Attendance': 'bg-orange-100 text-orange-800'
    };
    return colors[taskType] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-lg">Loading assigned tasks...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4">
        <div className="text-red-800">{error}</div>
        <button
          onClick={fetchTasks}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Assigned Tasks</h2>
        <button
          onClick={fetchTasks}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
        >
          Refresh
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 text-center">
          <div className="text-gray-600 text-lg">No tasks assigned</div>
          <p className="text-gray-500 mt-2">
            You don't have any tasks assigned at the moment. Check back later or contact the Exam Officer.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => (
            <div
              key={task._id}
              className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => onTaskSelect(task)}
            >
              <div className="flex items-start justify-between mb-4">
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${getTaskTypeColor(task.taskType)}`}
                >
                  {getTaskTypeLabel(task.taskType)}
                </span>
              </div>

              <div className="space-y-2">
                <div>
                  <span className="text-sm font-medium text-gray-600">Session:</span>
                  <p className="text-gray-900">{task.sessionId?.name}</p>
                </div>

                <div>
                  <span className="text-sm font-medium text-gray-600">Term:</span>
                  <p className="text-gray-900">{task.termId?.name}</p>
                </div>

                <div>
                  <span className="text-sm font-medium text-gray-600">Class:</span>
                  <p className="text-gray-900">{task.classId?.name}</p>
                </div>

                {task.subjectId && (
                  <div>
                    <span className="text-sm font-medium text-gray-600">Subject:</span>
                    <p className="text-gray-900">{task.subjectId?.name}</p>
                  </div>
                )}

                <div>
                  <span className="text-sm font-medium text-gray-600">Assigned:</span>
                  <p className="text-gray-900">
                    {new Date(task.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition">
                  Execute Task
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AssignedTasksList;