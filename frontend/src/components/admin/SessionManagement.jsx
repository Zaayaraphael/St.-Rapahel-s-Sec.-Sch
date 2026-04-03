import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';

const SessionManagement = () => {
  const [sessions, setSessions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [sessionName, setSessionName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.sessions, config);
      setSessions(response.data);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingSession) {
        await axios.put(`${API_ENDPOINTS.admin.sessions}/${editingSession._id}`, 
          { name: sessionName }, config);
        setMessage('Session updated successfully');
      } else {
        await axios.post(API_ENDPOINTS.admin.sessions, 
          { name: sessionName }, config);
        setMessage('Session created successfully');
      }
      fetchSessions();
      setShowForm(false);
      setEditingSession(null);
      setSessionName('');
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleActivate = async (sessionId, termId = null) => {
    setLoading(true);
    try {
      await axios.put(`http://localhost:5000/api/admin/sessions/${sessionId}/activate`, 
        { termId }, config);
      setMessage('Session/Term activated successfully');
      fetchSessions();
    } catch (error) {
      setMessage('Error activating: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async (sessionId, termId = null) => {
    setLoading(true);
    try {
      await axios.put(`http://localhost:5000/api/admin/sessions/${sessionId}/deactivate`, 
        { termId }, config);
      setMessage('Session/Term deactivated successfully');
      fetchSessions();
    } catch (error) {
      setMessage('Error deactivating: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (session) => {
    setEditingSession(session);
    setSessionName(session.name);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this session?')) return;
    setLoading(true);
    try {
      await axios.delete(`${API_ENDPOINTS.admin.sessions}/${id}`, config);
      setMessage('Session deleted successfully');
      fetchSessions();
    } catch (error) {
      setMessage('Error deleting session: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingSession(null);
    setSessionName('');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Session & Term Management</h2>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Create New Session
        </button>
      </div>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Create/Edit Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">
            {editingSession ? 'Edit Session' : 'Create New Session'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Session Name *</label>
              <input
                type="text"
                value={sessionName}
                onChange={(e) => setSessionName(e.target.value)}
                required
                placeholder="e.g., 2025/2026"
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
              />
              <p className="mt-1 text-sm text-gray-500">Format: YYYY/YYYY (e.g., 2025/2026)</p>
            </div>
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
              >
                {editingSession ? 'Update Session' : 'Create Session'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Session List */}
      <div className="space-y-4">
        {sessions.map((session) => (
          <div key={session._id} className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-semibold">{session.name}</h3>
                <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm ${
                  session.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {session.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(session)}
                  className="px-3 py-1 text-blue-600 hover:text-blue-900"
                >
                  Edit
                </button>
                {session.isActive ? (
                  <button
                    onClick={() => handleDeactivate(session._id)}
                    className="px-3 py-1 text-orange-600 hover:text-orange-900"
                  >
                    Deactivate
                  </button>
                ) : (
                  <button
                    onClick={() => handleActivate(session._id)}
                    className="px-3 py-1 text-green-600 hover:text-green-900"
                  >
                    Activate
                  </button>
                )}
                <button
                  onClick={() => handleDelete(session._id)}
                  className="px-3 py-1 text-red-600 hover:text-red-900"
                >
                  Delete
                </button>
              </div>
            </div>

            {/* Terms */}
            {session.terms && session.terms.length > 0 && (
              <div className="mt-4">
                <h4 className="font-medium mb-2">Terms:</h4>
                <div className="space-y-2">
                  {session.terms.map((term) => (
                    <div key={term._id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                      <div>
                        <span className="font-medium">{term.name}</span>
                        <span className={`ml-3 px-2 py-1 rounded text-xs ${
                          term.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-700'
                        }`}>
                          {term.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        {term.isActive ? (
                          <button
                            onClick={() => handleDeactivate(session._id, term._id)}
                            className="px-3 py-1 text-sm text-orange-600 hover:text-orange-900"
                          >
                            Deactivate
                          </button>
                        ) : (
                          <button
                            onClick={() => handleActivate(session._id, term._id)}
                            className="px-3 py-1 text-sm text-green-600 hover:text-green-900"
                          >
                            Activate
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SessionManagement;
