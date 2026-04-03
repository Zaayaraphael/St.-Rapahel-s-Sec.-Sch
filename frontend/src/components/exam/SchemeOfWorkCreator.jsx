import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';

const SchemeOfWorkCreator = () => {
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [staff, setStaff] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [selectedSession, setSelectedSession] = useState('');
  const [selectedTerm, setSelectedTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchSessions();
    fetchClasses();
    fetchSubjects();
    fetchStaff();
    fetchSchemes();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.sessions, config);
      setSessions(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.classes, config);
      setClasses(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchSubjects = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.subjects, config);
      setSubjects(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const fetchStaff = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.staff, config);
      setStaff(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching staff:', error);
    }
  };

  const fetchSchemes = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.exam.schemes, config);
      setSchemes(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching schemes:', error);
    }
  };

  const handleCreateScheme = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    // Collect weekly data
    const weeks = [];
    for (let i = 1; i <= 12; i++) {
      const topic = formData.get(`week_${i}_topic`);
      const subTopics = formData.get(`week_${i}_subtopics`);
      const learningOutcomes = formData.get(`week_${i}_outcomes`);
      const startDate = formData.get(`week_${i}_start`);
      const endDate = formData.get(`week_${i}_end`);
      
      if (topic || subTopics || learningOutcomes) {
        weeks.push({
          weekNumber: i,
          topic: topic || '',
          subTopics: subTopics || '',
          learningOutcomes: learningOutcomes || '',
          startDate: startDate || null,
          endDate: endDate || null
        });
      }
    }

    const schemeData = {
      subjectId: formData.get('subjectId'),
      classId: formData.get('classId'),
      sessionId: formData.get('sessionId'),
      termId: formData.get('termId'),
      teacherId: formData.get('teacherId'),
      teachingMethods: formData.get('teachingMethods'),
      assessmentMethods: formData.get('assessmentMethods'),
      resourcesRequired: formData.get('resourcesRequired'),
      weeks
    };

    setLoading(true);
    try {
      await axios.post(API_ENDPOINTS.exam.schemeOfWork, schemeData, config);
      setMessage('Scheme of Work created successfully');
      fetchSchemes();
      setShowCreateModal(false);
    } catch (error) {
      setMessage('Error creating scheme: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadScheme = async (schemeId) => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${API_ENDPOINTS.exam.schemeOfWork}/${schemeId}/pdf`,
        {
          ...config,
          responseType: 'blob'
        }
      );

      const scheme = schemes.find(s => s._id === schemeId);
      const subjectName = scheme?.subjectId?.name || 'Subject';
      const className = scheme?.classId?.name || 'Class';
      const sessionName = scheme?.sessionId?.name || 'Session';
      const termName = scheme?.termId?.name || 'Term';

      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Scheme_${subjectName}_${className}_${termName}_${sessionName}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      setMessage('Scheme of Work downloaded successfully');
    } catch (error) {
      setMessage('Error downloading scheme: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteScheme = async (schemeId) => {
    if (!confirm('Are you sure you want to delete this scheme of work?')) return;
    
    setLoading(true);
    try {
      await axios.delete(`${API_ENDPOINTS.exam.schemeOfWork}/${schemeId}`, config);
      setMessage('Scheme of Work deleted successfully');
      fetchSchemes();
    } catch (error) {
      setMessage('Error deleting scheme: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const getSelectedTerms = () => {
    const session = sessions.find(s => s._id === selectedSession);
    return session?.terms || [];
  };

  const filteredSchemes = schemes.filter(scheme => {
    return (!selectedSession || scheme.sessionId?._id === selectedSession) &&
           (!selectedTerm || scheme.termId?._id === selectedTerm) &&
           (!selectedClass || scheme.classId?._id === selectedClass) &&
           (!selectedSubject || scheme.subjectId?._id === selectedSubject);
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Scheme of Work Creator</h2>
        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Create New Scheme
        </button>
      </div>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Filter Section */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">Filter Schemes</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Session</label>
            <select
              value={selectedSession}
              onChange={(e) => setSelectedSession(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">All Sessions</option>
              {sessions.map((session) => (
                <option key={session._id} value={session._id}>{session.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Term</label>
            <select
              value={selectedTerm}
              onChange={(e) => setSelectedTerm(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">All Terms</option>
              {getSelectedTerms().map((term) => (
                <option key={term._id} value={term._id}>{term.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Class</label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">All Classes</option>
              {classes.map((cls) => (
                <option key={cls._id} value={cls._id}>{cls.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Subject</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
            >
              <option value="">All Subjects</option>
              {subjects.map((subject) => (
                <option key={subject._id} value={subject._id}>{subject.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Schemes List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Existing Schemes of Work</h3>
        </div>
        
        {filteredSchemes.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Class</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Session</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Term</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teacher</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Weeks</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredSchemes.map((scheme) => (
                  <tr key={scheme._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {scheme.subjectId?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {scheme.classId?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {scheme.sessionId?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {scheme.termId?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {scheme.teacherId?.firstName} {scheme.teacherId?.lastName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {scheme.weeks?.length || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                      <button
                        onClick={() => handleDownloadScheme(scheme._id)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Download
                      </button>
                      <button
                        onClick={() => handleDeleteScheme(scheme._id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-6 text-center text-gray-500">
            No schemes of work found. Create your first scheme to get started.
          </div>
        )}
      </div>

      {/* Create Scheme Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Create New Scheme of Work</h3>
            <form onSubmit={handleCreateScheme} className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Subject *</label>
                  <select
                    name="subjectId"
                    required
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select Subject</option>
                    {subjects.map((subject) => (
                      <option key={subject._id} value={subject._id}>{subject.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Class *</label>
                  <select
                    name="classId"
                    required
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select Class</option>
                    {classes.map((cls) => (
                      <option key={cls._id} value={cls._id}>{cls.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Teacher *</label>
                  <select
                    name="teacherId"
                    required
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select Teacher</option>
                    {staff.map((teacher) => (
                      <option key={teacher._id} value={teacher._id}>
                        {teacher.firstName} {teacher.lastName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Session *</label>
                  <select
                    name="sessionId"
                    required
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select Session</option>
                    {sessions.map((session) => (
                      <option key={session._id} value={session._id}>{session.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Term *</label>
                  <select
                    name="termId"
                    required
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="">Select Term</option>
                    {sessions.flatMap(s => s.terms || []).map((term) => (
                      <option key={term._id} value={term._id}>{term.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Methods and Resources */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Teaching Methods</label>
                  <textarea
                    name="teachingMethods"
                    rows={3}
                    placeholder="e.g., Lecture, Discussion, Practical, etc."
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Assessment Methods</label>
                  <textarea
                    name="assessmentMethods"
                    rows={3}
                    placeholder="e.g., Tests, Assignments, Projects, etc."
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Resources Required</label>
                  <textarea
                    name="resourcesRequired"
                    rows={3}
                    placeholder="e.g., Textbooks, Laboratory equipment, etc."
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>

              {/* Weekly Breakdown */}
              <div>
                <h4 className="text-lg font-medium mb-4">Weekly Breakdown</h4>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(weekNum => (
                    <div key={weekNum} className="border border-gray-200 rounded-lg p-4">
                      <h5 className="font-medium mb-3">Week {weekNum}</h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Start Date</label>
                          <input
                            type="date"
                            name={`week_${weekNum}_start`}
                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">End Date</label>
                          <input
                            type="date"
                            name={`week_${weekNum}_end`}
                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700">Topic</label>
                          <input
                            type="text"
                            name={`week_${weekNum}_topic`}
                            placeholder="Main topic for this week"
                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Sub-topics</label>
                          <textarea
                            name={`week_${weekNum}_subtopics`}
                            rows={2}
                            placeholder="List of sub-topics"
                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Learning Outcomes</label>
                          <textarea
                            name={`week_${weekNum}_outcomes`}
                            rows={2}
                            placeholder="Expected learning outcomes"
                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {loading ? 'Creating...' : 'Create Scheme of Work'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SchemeOfWorkCreator;