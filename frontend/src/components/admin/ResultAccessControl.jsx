import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';

const ResultAccessControl = () => {
  const [accessControls, setAccessControls] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const token = localStorage.getItem('token');
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    fetchAccessControls();
    fetchSessions();
  }, []);

  const fetchAccessControls = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.resultAccess, config);
      const d = response.data;
      setAccessControls(Array.isArray(d) ? d : Array.isArray(d?.data) ? d.data : d?.data ? [d.data] : []);
    } catch (error) {
      console.error('Error fetching access controls:', error);
    }
  };

  const fetchSessions = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.sessions, config);
      setSessions(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      sessionId: formData.get('sessionId'),
      resultType: formData.get('resultType'),
      printingEnabled: formData.get('printingEnabled') === 'true'
    };

    if (data.resultType === 'Termly') {
      data.termId = formData.get('termId');
    }

    setLoading(true);
    try {
      await axios.put(API_ENDPOINTS.admin.resultAccess, data, config);
      setMessage('Result access updated successfully');
      fetchAccessControls();
      setShowForm(false);
      e.target.reset();
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const [selectedResultType, setSelectedResultType] = useState('');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Result Access Control</h2>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Update Access Control
        </button>
      </div>

      {message && (
        <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message}
        </div>
      )}

      {/* Access Control Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Update Result Access Control</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Session *</label>
              <select
                name="sessionId"
                required
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">Select Session</option>
                {sessions.map((s) => (
                  <option key={s._id} value={s._id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Result Type *</label>
              <select
                name="resultType"
                required
                value={selectedResultType}
                onChange={(e) => setSelectedResultType(e.target.value)}
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">Select Result Type</option>
                <option value="Termly">Termly</option>
                <option value="Yearly">Yearly</option>
              </select>
            </div>

            {selectedResultType === 'Termly' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Term *</label>
                <select
                  name="termId"
                  required
                  className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">Select Term</option>
                  {sessions.flatMap(s => s.terms || []).map((t) => (
                    <option key={t._id} value={t._id}>{t.name}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700">Printing Enabled *</label>
              <select
                name="printingEnabled"
                required
                className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="">Select Status</option>
                <option value="true">Enabled</option>
                <option value="false">Disabled</option>
              </select>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400"
              >
                Update Access
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setSelectedResultType('');
                }}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Access Control List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Session</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Term</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Result Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Printing Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Updated</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {accessControls.map((ac) => (
              <tr key={ac._id}>
                <td className="px-6 py-4 whitespace-nowrap">{ac.sessionId?.name}</td>
                <td className="px-6 py-4 whitespace-nowrap">{ac.termId?.name || 'N/A'}</td>
                <td className="px-6 py-4 whitespace-nowrap">{ac.resultType}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    ac.printingEnabled 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {ac.printingEnabled ? 'Enabled' : 'Disabled'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                  {new Date(ac.updatedAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ResultAccessControl;
