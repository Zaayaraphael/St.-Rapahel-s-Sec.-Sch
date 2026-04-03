import { useState } from 'react';
import ScoreUpload from '../exam/ScoreUpload';
import RatingManagement from '../exam/RatingManagement';
import ClassTeacherComments from '../exam/ClassTeacherComments';
import AttendanceManagement from '../exam/AttendanceManagement';

const TaskExecution = ({ task, onBack }) => {
  const getTaskComponent = () => {
    switch (task.taskType) {
      case 'Score_Upload':
        return <ScoreUpload teacherMode={true} preselectedTask={task} />;
      case 'Rating':
        return <RatingManagement teacherMode={true} preselectedTask={task} />;
      case 'Class_Teacher_Comment':
        return <ClassTeacherComments teacherMode={true} preselectedTask={task} />;
      case 'Attendance':
        return <AttendanceManagement teacherMode={true} preselectedTask={task} />;
      default:
        return (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <div className="text-red-800">Unknown task type: {task.taskType}</div>
          </div>
        );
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

  return (
    <div className="space-y-6">
      {/* Task Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-900">
            Execute Task: {getTaskTypeLabel(task.taskType)}
          </h2>
          <button
            onClick={onBack}
            className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition"
          >
            ← Back to Tasks
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="font-medium text-gray-600">Session:</span>
            <p className="text-gray-900">{task.sessionId?.name}</p>
          </div>
          <div>
            <span className="font-medium text-gray-600">Term:</span>
            <p className="text-gray-900">{task.termId?.name}</p>
          </div>
          <div>
            <span className="font-medium text-gray-600">Class:</span>
            <p className="text-gray-900">{task.classId?.name}</p>
          </div>
          {task.subjectId && (
            <div>
              <span className="font-medium text-gray-600">Subject:</span>
              <p className="text-gray-900">{task.subjectId?.name}</p>
            </div>
          )}
        </div>
      </div>

      {/* Task Component */}
      <div className="bg-white rounded-lg shadow-md">
        {getTaskComponent()}
      </div>
    </div>
  );
};

export default TaskExecution;