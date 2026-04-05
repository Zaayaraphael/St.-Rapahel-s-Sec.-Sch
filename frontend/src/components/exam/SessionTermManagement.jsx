import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../../config/api';
import Button from '../ui/Button';

const SectionCard = ({ icon, title, subtitle, children }) => (
  <div className="w-full bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
    <div className="flex flex-col items-center text-center px-6 pt-8 pb-6 border-b border-gray-100 bg-gray-50/60">
      <span className="text-4xl mb-3 leading-none">{icon}</span>
      <h3 className="text-lg font-extrabold text-gray-900 tracking-tight">{title}</h3>
      {subtitle && <p className="text-xs text-gray-500 mt-1.5 max-w-sm leading-relaxed">{subtitle}</p>}
    </div>
    <div className="px-6 sm:px-10 py-8 sm:py-10">{children}</div>
  </div>
);

const Toast = ({ msg, type }) => {
  if (!msg) return null;
  const ok = type !== 'error';
  return (
    <div className={`flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-semibold ${ok ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 ${ok ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>{ok ? '✓' : '✕'}</span>
      {msg}
    </div>
  );
};

const inputCls = `w-full max-w-sm mx-auto px-4 py-3 text-sm bg-white border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 hover:border-gray-300 transition-all duration-150`;

const Field = ({ label, required, children }) => (
  <div className="flex flex-col gap-2">
    <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest">
      {label}{required && <span className="text-red-500 ml-1">*</span>}
    </label>
    {children}
  </div>
);

const SessionTermManagement = ({ adminOnly = false }) => {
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

  useEffect(() => { fetchSessions(); }, []);

  const fetchSessions = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.admin.sessions, config);
      setSessions(Array.isArray(response.data) ? response.data : Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (error) { console.error('Error fetching sessions:', error); }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    setLoading(true);
    try {
      await axios.post(API_ENDPOINTS.admin.sessions, { name: formData.get('name') }, config);
      setMessage('Session created successfully');
      fetchSessions();
      setShowSessionModal(false);
      e.target.reset();
    } catch (error) { setMessage('Error: ' + (error.response?.data?.message || error.message)); }
    finally { setLoading(false); }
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
      resumptionDate: formData.get('resumptionDate'),
    };
    setLoading(true);
    try {
      await axios.post(`${API_ENDPOINTS.admin.sessions}/${selectedSession._id}/terms`, termData, config);
      setMessage('Term created successfully');
      fetchSessions();
      setShowTermModal(false);
      e.target.reset();
    } catch (error) { setMessage('Error: ' + (error.response?.data?.message || error.message)); }
    finally { setLoading(false); }
  };

  const handleActivateSession = async (sessionId) => {
    setLoading(true);
    try {
      await axios.put(`${API_ENDPOINTS.admin.sessions}/${sessionId}/activate`, {}, config);
      setMessage('Session activated successfully');
      fetchSessions();
    } catch (error) { setMessage('Error: ' + (error.response?.data?.message || error.message)); }
    finally { setLoading(false); }
  };

  const handleActivateTerm = async (sessionId, termId) => {
    setLoading(true);
    try {
      await axios.put(`${API_ENDPOINTS.admin.sessions}/${sessionId}/terms/${termId}/activate`, {}, config);
      setMessage('Term activated successfully');
      fetchSessions();
    } catch (error) { setMessage('Error: ' + (error.response?.data?.message || error.message)); }
    finally { setLoading(false); }
  };

  const handleDeleteSession = async (sessionId) => {
    if (!confirm('Are you sure you want to delete this session? This will also delete all associated terms.')) return;
    setLoading(true);
    try {
      await axios.delete(`${API_ENDPOINTS.admin.sessions}/${sessionId}`, config);
      setMessage('Session deleted successfully');
      fetchSessions();
    } catch (error) { setMessage('Error: ' + (error.response?.data?.message || error.message)); }
    finally { setLoading(false); }
  };

  const handleDeleteTerm = async (sessionId, termId) => {
    if (!confirm('Are you sure you want to delete this term?')) return;
    setLoading(true);
    try {
      await axios.delete(`${API_ENDPOINTS.admin.sessions}/${sessionId}/terms/${termId}`, config);
      setMessage('Term deleted successfully');
      fetchSessions();
    } catch (error) { setMessage('Error: ' + (error.response?.data?.message || error.message)); }
    finally { setLoading(false); }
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
      nurseryFees: Number(formData.get('nurseryFees')) || 0,
      nurseryOtherCharges: Number(formData.get('nurseryOtherCharges')) || 0,
      primaryFees: Number(formData.get('primaryFees')) || 0,
      primaryOtherCharges: Number(formData.get('primaryOtherCharges')) || 0,
      jssFees: Number(formData.get('jssFees')) || 0,
      jssOtherCharges: Number(formData.get('jssOtherCharges')) || 0,
      sssFees: Number(formData.get('sssFees')) || 0,
      sssOtherCharges: Number(formData.get('sssOtherCharges')) || 0,
      termBeginDate: formData.get('termBeginDate') || undefined,
      resumptionDate: formData.get('resumptionDate') || undefined,
    };
    setLoading(true);
    try {
      await axios.put(API_ENDPOINTS.exam.updateTerm(editingTerm._id), termData, config);
      setMessage('Term updated successfully');
      fetchSessions();
      setShowEditTermModal(false);
      setEditingTerm(null);
    } catch (error) { setMessage('Error: ' + (error.response?.data?.message || error.message)); }
    finally { setLoading(false); }
  };

  const feeFields = [
    { name: 'nurseryFees', label: 'Nursery Fees (₦)' },
    { name: 'nurseryOtherCharges', label: 'Nursery Other Charges (₦)' },
    { name: 'primaryFees', label: 'Primary Fees (₦)' },
    { name: 'primaryOtherCharges', label: 'Primary Other Charges (₦)' },
    { name: 'jssFees', label: 'JSS Fees (₦)' },
    { name: 'jssOtherCharges', label: 'JSS Other Charges (₦)' },
    { name: 'sssFees', label: 'SSS Fees (₦)' },
    { name: 'sssOtherCharges', label: 'SSS Other Charges (₦)' },
  ];

  return (
    <div className="w-full flex flex-col gap-8 pb-16">
      {message && <Toast msg={message} type={message.includes('Error') ? 'error' : 'success'} />}

      <div className="flex items-center justify-between">
        {!adminOnly && <p className="text-sm text-gray-500">View sessions and update term fees and dates.</p>}
        {adminOnly && (
          <Button size="lg" onClick={() => setShowSessionModal(true)}>
            + Create New Session
          </Button>
        )}
      </div>

      {sessions.length === 0 ? (
        <SectionCard icon="📅" title="No Sessions" subtitle="Create your first academic session">
          <div className="text-center py-8">
            <p className="text-4xl mb-3">📅</p>
            <p className="text-sm font-semibold text-gray-500">No sessions found</p>
          </div>
        </SectionCard>
      ) : (
        <div className="space-y-6">
          {sessions.map((session) => (
            <div key={session._id} className="w-full bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-6 sm:px-10 py-6 border-b border-gray-100 bg-gray-50/60">
                <div className="flex items-center gap-3">
                  <h3 className="text-lg font-extrabold text-gray-900">{session.name}</h3>
                  {session.isActive && (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">Active</span>
                  )}
                </div>
                {adminOnly && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <button onClick={() => { setSelectedSession(session); setShowTermModal(true); }}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-700 hover:bg-gray-50 text-sm font-semibold rounded-xl transition-all">
                      Add Term
                    </button>
                    {!session.isActive && (
                      <button onClick={() => handleActivateSession(session._id)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-green-200 text-green-700 hover:bg-green-50 text-sm font-semibold rounded-xl transition-all">
                        Activate
                      </button>
                    )}
                    <button onClick={() => handleDeleteSession(session._id)}
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-red-200 text-red-600 hover:bg-red-50 text-sm font-semibold rounded-xl transition-all">
                      Delete
                    </button>
                  </div>
                )}
              </div>

              <div className="px-6 sm:px-10 py-6">
                {session.terms && session.terms.length > 0 ? (
                  <div className="space-y-4">
                    {session.terms.map((term) => (
                      <div key={term._id} className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-3">
                              <h5 className="font-bold text-gray-900">{term.name}</h5>
                              {term.isActive && (
                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700">Active</span>
                              )}
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs text-gray-600">
                              <div><span className="font-bold">Nursery:</span> ₦{term.nurseryFees?.toLocaleString() || 0}{term.nurseryOtherCharges > 0 && ` + ₦${term.nurseryOtherCharges.toLocaleString()}`}</div>
                              <div><span className="font-bold">Primary:</span> ₦{term.primaryFees?.toLocaleString() || 0}{term.primaryOtherCharges > 0 && ` + ₦${term.primaryOtherCharges.toLocaleString()}`}</div>
                              <div><span className="font-bold">JSS:</span> ₦{term.jssFees?.toLocaleString() || 0}{term.jssOtherCharges > 0 && ` + ₦${term.jssOtherCharges.toLocaleString()}`}</div>
                              <div><span className="font-bold">SSS:</span> ₦{term.sssFees?.toLocaleString() || 0}{term.sssOtherCharges > 0 && ` + ₦${term.sssOtherCharges.toLocaleString()}`}</div>
                            </div>
                            {(term.termBeginDate || term.resumptionDate) && (
                              <div className="mt-2 text-xs text-gray-500">
                                {term.termBeginDate && <span>Begin: {new Date(term.termBeginDate).toLocaleDateString()}</span>}
                                {term.termBeginDate && term.resumptionDate && <span> · </span>}
                                {term.resumptionDate && <span>Next Resumption: {new Date(term.resumptionDate).toLocaleDateString()}</span>}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
                            {adminOnly && !term.isActive && (
                              <button onClick={() => handleActivateTerm(session._id, term._id)}
                                className="inline-flex items-center justify-center gap-2 px-3 py-2 border border-green-200 text-green-700 hover:bg-green-50 text-xs font-semibold rounded-xl transition-all">
                                Activate
                              </button>
                            )}
                            <button onClick={() => handleEditTerm(session, term)}
                              className="inline-flex items-center justify-center gap-2 px-3 py-2 border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-semibold rounded-xl transition-all">
                              Edit Fees
                            </button>
                            {adminOnly && (
                              <button onClick={() => handleDeleteTerm(session._id, term._id)}
                                className="inline-flex items-center justify-center gap-2 px-3 py-2 border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold rounded-xl transition-all">
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400 text-center py-4">No terms created yet.</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Session Modal */}
      {adminOnly && showSessionModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-7 py-6 border-b border-gray-100">
              <h3 className="text-lg font-extrabold text-gray-900">Create New Session</h3>
              <button onClick={() => setShowSessionModal(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition">✕</button>
            </div>
            <form onSubmit={handleCreateSession} className="px-7 py-6 space-y-5">
              <Field label="Session Name" required>
                <select name="name" required defaultValue="" className={inputCls}>
                  <option value="" disabled>Select academic session</option>
                  {Array.from({ length: 8 }, (_, i) => {
                    const start = new Date().getFullYear() - 1 + i;
                    return `${start}/${start + 1}`;
                  }).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
            </form>
            <div className="flex gap-3 px-7 py-5 border-t border-gray-100 bg-gray-50/60">
              <Button variant="outline" size="lg" type="button" onClick={() => setShowSessionModal(false)} className="flex-1">
                Cancel
              </Button>
              <Button size="lg" type="submit" disabled={loading} onClick={(e) => { e.preventDefault(); document.querySelector('[data-session-form]')?.requestSubmit(); }} className="flex-1">
                {loading ? 'Creating...' : 'Create Session'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Create Term Modal */}
      {adminOnly && showTermModal && selectedSession && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-7 py-6 border-b border-gray-100">
              <h3 className="text-lg font-extrabold text-gray-900">Create Term — {selectedSession.name}</h3>
              <button onClick={() => { setShowTermModal(false); setSelectedSession(null); }} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition">✕</button>
            </div>
            <form id="create-term-form" onSubmit={handleCreateTerm} className="px-7 py-6 space-y-5">
              <Field label="Term Name" required>
                <select name="name" required className={inputCls}>
                  <option value="">Select Term</option>
                  <option value="First Term">First Term</option>
                  <option value="Second Term">Second Term</option>
                  <option value="Third Term">Third Term</option>
                </select>
              </Field>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Term Begin Date"><input type="date" name="termBeginDate" className={inputCls} /></Field>
                <Field label="Next Term Resumption Date"><input type="date" name="resumptionDate" className={inputCls} /></Field>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Fee Structure</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {feeFields.map(f => (
                    <Field key={f.name} label={f.label}>
                      <input type="number" name={f.name} min="0" className={inputCls} />
                    </Field>
                  ))}
                </div>
              </div>
            </form>
            <div className="flex gap-3 px-7 py-5 border-t border-gray-100 bg-gray-50/60">
              <button type="button" onClick={() => { setShowTermModal(false); setSelectedSession(null); }} className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-100 transition text-sm">Cancel</button>
              <button form="create-term-form" type="submit" disabled={loading} className="flex-1 px-4 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition text-sm disabled:opacity-50">
                {loading ? 'Creating...' : 'Create Term'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Term Modal */}
      {showEditTermModal && editingTerm && selectedSession && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-7 py-6 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-extrabold text-gray-900">Edit Term — {editingTerm.name}</h3>
                <p className="text-xs text-gray-500 mt-0.5">Session: {selectedSession.name}</p>
              </div>
              <button onClick={() => { setShowEditTermModal(false); setEditingTerm(null); }} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 transition">✕</button>
            </div>
            <form id="edit-term-form" onSubmit={handleUpdateTerm} className="px-7 py-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Term Begin Date">
                  <input type="date" name="termBeginDate" defaultValue={editingTerm.termBeginDate ? new Date(editingTerm.termBeginDate).toISOString().split('T')[0] : ''} className={inputCls} />
                </Field>
                <Field label="Next Term Resumption Date">
                  <input type="date" name="resumptionDate" defaultValue={editingTerm.resumptionDate ? new Date(editingTerm.resumptionDate).toISOString().split('T')[0] : ''} className={inputCls} />
                </Field>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">School Fees</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {feeFields.map(f => (
                    <Field key={f.name} label={f.label}>
                      <input type="number" name={f.name} min="0" defaultValue={editingTerm[f.name] || 0} className={inputCls} />
                    </Field>
                  ))}
                </div>
              </div>
            </form>
            <div className="flex gap-3 px-7 py-5 border-t border-gray-100 bg-gray-50/60">
              <button type="button" onClick={() => { setShowEditTermModal(false); setEditingTerm(null); }} className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-100 transition text-sm">Cancel</button>
              <button form="edit-term-form" type="submit" disabled={loading} className="flex-1 px-4 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition text-sm disabled:opacity-50">
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SessionTermManagement;
