import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';

const SessionTermManagement = () => {
  const [sessions, setSessions] = useState([]);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [showTermModal, setShowTermModal] = useState(false);
  const [showEditTermModal, setShowEditTermModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [editingTerm, setEditingTerm] = useState(null);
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
      setSessions(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const sessionData = {
      name: formData.get('name')
    };

    setLoading(true);
    try {
      await axios.post(API_ENDPOINTS.admin.sessions, sessionData, config);
      setMessage('Session created successfully');
      fetchSessions();
      setShowSessionModal(false);
      e.target.reset();
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTerm = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const termData = {
      sessionId: selectedSession._id,
      name: formData.get('name'),
      nurseryFees: Number(formData.get('nurseryFees')) || 0,
      nurseryOtherCharges: Number(formData.get('nurseryOtherCharges')) || 0,
      primaryFees: Number(formData.get('primaryFees')) || 0,
      primaryOtherCharges: Number(formData.get('primaryOtherCharges')) || 0,
      jssFees: Number(formData.get('jssFees')) || 0,
      jssOtherCharges: Number(formData.get('jssOtherCharges')) || 0,
      sssFees: Number(formData.get('sssFees')) || 0,
      sssOtherCharges: Number(formData.get('sssOtherCharges')) || 0,
      termBeginDate: formData.get('termBeginDate'),
      resumptionDate: formData.get('resumptionDate')
    };

    setLoading(true);
    try {
      await axios.post(`${API_ENDPOINTS.admin.sessions}/${selectedSession._id}/terms`, termData, config);
      setMessage('Term created successfully');
      fetchSessions();
      setShowTermModal(false);
      e.target.reset();
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleActivateSession = async (sessionId) => {
    setLoading(true);
    try {
      await axios.put(`${API_ENDPOINTS.admin.sessions}/${sessionId}/activate`, {}, config);
      setMessage('Session activated successfully');
      fetchSessions();
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleActivateTerm = async (sessionId, termId) => {
    setLoading(true);
    try {
      await axios.put(`${API_ENDPOINTS.admin.sessions}/${sessionId}/terms/${termId}/activate`, {}, config);
      setMessage('Term activated successfully');
      fetchSessions();
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSession = async (sessionId) => {
    if (!confirm('Are you sure you want to delete this session? This will also delete all associated terms.')) return;
    
    setLoading(true);
    try {
      await axios.delete(`${API_ENDPOINTS.admin.sessions}/${sessionId}`, config);
      setMessage('Session deleted successfully');
      fetchSessions();
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTerm = async (sessionId, termId) => {
    if (!confirm('Are you sure you want to delete this term?')) return;
    
    setLoading(true);
    try {
      await axios.delete(`${API_ENDPOINTS.admin.sessions}/${sessionId}/terms/${termId}`, config);
      setMessage('Term deleted successfully');
      fetchSessions();
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleEditTerm = (session, term) => {
    setSelectedSession(session);
    setEditingTerm(term);
    setShowEditTermModal(true);
  };

  const handleUpdateTerm = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const termData = {
      jssFees: Number(formData.get('jssFees')) || 0,
      jssOtherCharges: Number(formData.get('jssOtherCharges')) || 0,
      sssFees: Number(formData.get('sssFees')) || 0,
      sssOtherCharges: Number(formData.get('sssOtherCharges')) || 0,
      termBeginDate: formData.get('termBeginDate') || undefined,
      resumptionDate: formData.get('resumptionDate') || undefined,
    };

    setLoading(true);
    try {
      await axios.put(
        API_ENDPOINTS.exam.updateTerm(editingTerm._id),
        termData,
        config
      );
      setMessage('Term updated successfully');
      fetchSessions();
      setShowEditTermModal(false);
      setEditingTerm(null);
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Session & Term Management</h2>
        <button
          onClick={() => setShowSessionModal(true)}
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

      {/* Sessions List */}
      <div className="space-y-4">
        {sessions.map((session) => (
          <div key={session._id} className="bg-white rounded-lg shadow overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-4">
                  <h3 className="text-xl font-semibold text-gray-900">{session.name}</h3>
                  {session.isActive && (
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                      Active Session
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setSelectedSession(session);
                      setShowTermModal(true);
                    }}
                    className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Add Term
                  </button>
                  {!session.isActive && (
                    <button
                      onClick={() => handleActivateSession(session._id)}
                      className="px-4 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 transition-colors"
                    >
                      Activate
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteSession(session._id)}
                    className="px-4 py-2 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>

            {/* Terms */}
            <div className="p-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Terms</h4>
              {session.terms && session.terms.length > 0 ? (
                <div className="grid gap-4">
                  {session.terms.map((term) => (
                    <div key={term._id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h5 className="font-medium text-gray-900">{term.name}</h5>
                            {term.isActive && (
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                                Active Term
                              </span>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <span className="font-medium">Nursery:</span> ₦{term.nurseryFees?.toLocaleString() || 0}
                              {term.nurseryOtherCharges > 0 && ` + ₦${term.nurseryOtherCharges.toLocaleString()}`}
                            </div>
                            <div>
                              <span className="font-medium">Primary:</span> ₦{term.primaryFees?.toLocaleString() || 0}
                              {term.primaryOtherCharges > 0 && ` + ₦${term.primaryOtherCharges.toLocaleString()}`}
                            </div>
                            <div>
                              <span className="font-medium">JSS:</span> ₦{term.jssFees?.toLocaleString() || 0}
                              {term.jssOtherCharges > 0 && ` + ₦${term.jssOtherCharges.toLocaleString()}`}
                            </div>
                            <div>
                              <span className="font-medium">SSS:</span> ₦{term.sssFees?.toLocaleString() || 0}
                              {term.sssOtherCharges > 0 && ` + ₦${term.sssOtherCharges.toLocaleString()}`}
                            </div>
                          </div>
                          
                          {(term.termBeginDate || term.resumptionDate) && (
                            <div className="mt-2 text-sm text-gray-600">
                              {term.termBeginDate && <span>Begin: {new Date(term.termBeginDate).toLocaleDateString()}</span>}
                              {term.termBeginDate && term.resumptionDate && <span> | </span>}
                              {term.resumptionDate && <span>Resumption: {new Date(term.resumptionDate).toLocaleDateString()}</span>}
                            </div>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-3 ml-4">
                          {!term.isActive && (
                            <button
                              onClick={() => handleActivateTerm(session._id, term._id)}
                              className="px-3 py-1.5 bg-green-600 text-white text-xs rounded-md hover:bg-green-700 transition-colors"
                            >
                              Activate
                            </button>
                          )}
                          <button
                            onClick={() => handleEditTerm(session, term)}
                            className="px-3 py-1.5 bg-yellow-500 text-white text-xs rounded-md hover:bg-yellow-600 transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteTerm(session._id, term._id)}
                            className="px-3 py-1.5 bg-red-600 text-white text-xs rounded-md hover:bg-red-700 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No terms created yet.</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Create Session Modal */}
      {showSessionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold mb-4">Create New Session</h3>
            <form onSubmit={handleCreateSession} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Session Name *</label>
                <input
                  type="text"
                  name="name"
                  placeholder="e.g., 2025/2026"
                  required
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                >
                  Create Session
                </button>
                <button
                  type="button"
                  onClick={() => setShowSessionModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Term Modal */}
      {showTermModal && selectedSession && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">Create Term for {selectedSession.name}</h3>
            <form onSubmit={handleCreateTerm} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Term Name *</label>
                <select
                  name="name"
                  required
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">Select Term</option>
                  <option value="First Term">First Term</option>
                  <option value="Second Term">Second Term</option>
                  <option value="Third Term">Third Term</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Term Begin Date</label>
                  <input
                    type="date"
                    name="termBeginDate"
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Resumption Date</label>
                  <input
                    type="date"
                    name="resumptionDate"
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Fee Structure</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Nursery Fees (₦)</label>
                    <input
                      type="number"
                      name="nurseryFees"
                      min="0"
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Nursery Other Charges (₦)</label>
                    <input
                      type="number"
                      name="nurseryOtherCharges"
                      min="0"
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Primary Fees (₦)</label>
                    <input
                      type="number"
                      name="primaryFees"
                      min="0"
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Primary Other Charges (₦)</label>
                    <input
                      type="number"
                      name="primaryOtherCharges"
                      min="0"
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">JSS Fees (₦)</label>
                    <input
                      type="number"
                      name="jssFees"
                      min="0"
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">JSS Other Charges (₦)</label>
                    <input
                      type="number"
                      name="jssOtherCharges"
                      min="0"
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">SSS Fees (₦)</label>
                    <input
                      type="number"
                      name="sssFees"
                      min="0"
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">SSS Other Charges (₦)</label>
                    <input
                      type="number"
                      name="sssOtherCharges"
                      min="0"
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                >
                  Create Term
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowTermModal(false);
                    setSelectedSession(null);
                  }}
                  className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Edit Term Modal */}
      {showEditTermModal && editingTerm && selectedSession && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-1">Edit Term — {editingTerm.name}</h3>
            <p className="text-sm text-gray-500 mb-4">Session: {selectedSession.name}</p>
            <form onSubmit={handleUpdateTerm} className="space-y-4">

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Term Begin Date</label>
                  <input
                    type="date"
                    name="termBeginDate"
                    defaultValue={editingTerm.termBeginDate ? new Date(editingTerm.termBeginDate).toISOString().split('T')[0] : ''}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Resumption Date (Next Term)</label>
                  <input
                    type="date"
                    name="resumptionDate"
                    defaultValue={editingTerm.resumptionDate ? new Date(editingTerm.resumptionDate).toISOString().split('T')[0] : ''}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-3">School Fees</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">JSS Fees (₦)</label>
                    <input
                      type="number"
                      name="jssFees"
                      min="0"
                      defaultValue={editingTerm.jssFees || 0}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">JSS Other Charges (₦)</label>
                    <input
                      type="number"
                      name="jssOtherCharges"
                      min="0"
                      defaultValue={editingTerm.jssOtherCharges || 0}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">SSS Fees (₦)</label>
                    <input
                      type="number"
                      name="sssFees"
                      min="0"
                      defaultValue={editingTerm.sssFees || 0}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">SSS Other Charges (₦)</label>
                    <input
                      type="number"
                      name="sssOtherCharges"
                      min="0"
                      defaultValue={editingTerm.sssOtherCharges || 0}
                      className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowEditTermModal(false); setEditingTerm(null); }}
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

export default SessionTermManagement;