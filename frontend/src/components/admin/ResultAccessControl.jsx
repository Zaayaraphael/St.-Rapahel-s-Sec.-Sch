import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { API_ENDPOINTS, API_BASE_URL } from "../../config/api";

const getToken = () => localStorage.getItem("token");
const cfg = () => ({ headers: { Authorization: `Bearer ${getToken()}` } });

const inputCls = `w-full px-4 py-3 text-sm bg-white border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 hover:border-gray-300 transition-all duration-150`;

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

const ConfirmModal = ({ open, title, message, onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 text-center">
        <h3 className="text-lg font-extrabold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-500 text-sm mb-6 leading-relaxed">{message}</p>
        <div className="flex gap-3 justify-center">
          <button onClick={onCancel}
            className="px-6 py-2.5 border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl text-sm font-semibold transition-all">
            Cancel
          </button>
          <button onClick={onConfirm}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold transition-all">
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

const SigUpload = ({ label, currentUrl, fieldName, onChange }) => {
  const ref = useRef();
  const [preview, setPreview] = useState(currentUrl ? `${API_BASE_URL}${currentUrl}` : null);
  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (file) { setPreview(URL.createObjectURL(file)); onChange(fieldName, file); }
  };
  return (
    <div className="flex flex-col gap-2">
      <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">{label}</label>
      {preview && (
        <img src={preview} alt="signature" className="h-12 border border-gray-200 rounded-xl object-contain bg-white px-2" />
      )}
      <button type="button" onClick={() => ref.current.click()}
        className="self-start px-4 py-2 text-xs font-bold border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl transition-all">
        {preview ? 'Change Signature' : 'Upload Signature'}
      </button>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
};

const Toggle = ({ ac, disabled, onToggle, loading }) => (
  <button
    onClick={() => !disabled && onToggle()}
    disabled={loading || disabled}
    className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors flex-shrink-0
      ${disabled ? 'bg-gray-200 cursor-not-allowed' : ac.printingEnabled ? 'bg-green-500 hover:bg-green-600' : 'bg-gray-300 hover:bg-gray-400'}`}
  >
    <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform
      ${ac.printingEnabled ? 'translate-x-8' : 'translate-x-1'}`} />
  </button>
);

const ResultAccessControl = () => {
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [accessControls, setAccessControls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [editing, setEditing] = useState(null);
  const [principalName, setPrincipalName] = useState("");
  const [teacherNames, setTeacherNames] = useState({});
  const [pendingFiles, setPendingFiles] = useState({});

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    try {
      const [sessRes, clsRes, acRes] = await Promise.all([
        axios.get(API_ENDPOINTS.admin.sessions, cfg()),
        axios.get(API_ENDPOINTS.admin.classes, cfg()),
        axios.get(API_ENDPOINTS.admin.resultAccess, cfg()),
      ]);
      setSessions(Array.isArray(sessRes.data) ? sessRes.data : sessRes.data?.data || []);
      setClasses(Array.isArray(clsRes.data) ? clsRes.data : clsRes.data?.data || []);
      const raw = acRes.data?.data ?? acRes.data;
      setAccessControls(Array.isArray(raw) ? raw : raw ? [raw] : []);
    } catch (err) { console.error(err); }
  };

  const activeSession = sessions.find(s => s.isActive);
  const activeTerm = activeSession?.terms?.find(t => t.isActive);

  const findAC = (resultType, termId = null) =>
    accessControls.find(ac =>
      String(ac.sessionId?._id ?? ac.sessionId) === String(activeSession?._id) &&
      ac.resultType === resultType &&
      (termId ? String(ac.termId?._id ?? ac.termId) === String(termId) : !ac.termId)
    );

  const termlyAC = activeTerm ? findAC("Termly", activeTerm._id) : null;
  const yearlyAC = findAC("Yearly");

  const submitAC = async (fd) => { await axios.put(API_ENDPOINTS.admin.resultAccess, fd, cfg()); fetchAll(); };

  const createAC = async (resultType, termId = null) => {
    if (!activeSession) return;
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("sessionId", activeSession._id);
      fd.append("resultType", resultType);
      fd.append("printingEnabled", "false");
      if (termId) fd.append("termId", termId);
      await submitAC(fd);
    } catch (err) { setMessage("Error: " + (err.response?.data?.message || err.message)); }
    finally { setLoading(false); }
  };

  const handleToggleConfirm = async () => {
    const { ac, enable } = confirm;
    setConfirm(null);
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("sessionId", ac.sessionId?._id ?? ac.sessionId);
      fd.append("resultType", ac.resultType);
      fd.append("printingEnabled", String(enable));
      if (ac.termId) fd.append("termId", ac.termId?._id ?? ac.termId);
      await submitAC(fd);
      setMessage(`Result printing ${enable ? "enabled" : "disabled"} successfully`);
    } catch (err) { setMessage("Error: " + (err.response?.data?.message || err.message)); }
    finally { setLoading(false); }
  };

  const openEditor = (ac) => {
    setEditing(ac);
    setPrincipalName(ac.principalName || "");
    const names = {};
    if (ac.classTeacherInfo) Object.entries(ac.classTeacherInfo).forEach(([k, v]) => { names[k] = v?.teacherName || ""; });
    setTeacherNames(names);
    setPendingFiles({});
  };

  const handleSaveSignatures = async () => {
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("sessionId", editing.sessionId?._id ?? editing.sessionId);
      fd.append("resultType", editing.resultType);
      fd.append("printingEnabled", String(editing.printingEnabled));
      if (editing.termId) fd.append("termId", editing.termId?._id ?? editing.termId);
      fd.append("principalName", principalName);
      const ctInfo = {};
      classes.forEach(cls => { ctInfo[cls._id] = { teacherName: teacherNames[cls._id] || "" }; });
      fd.append("classTeacherInfo", JSON.stringify(ctInfo));
      Object.entries(pendingFiles).forEach(([field, file]) => fd.append(field, file));
      await submitAC(fd);
      setMessage("Saved successfully");
      setEditing(null);
    } catch (err) { setMessage("Error: " + (err.response?.data?.message || err.message)); }
    finally { setLoading(false); }
  };

  return (
    <div className="w-full flex flex-col gap-8 pb-16">
      {message && <Toast msg={message} type={message.includes("Error") ? "error" : "success"} />}

      {/* Academic Status */}
      <SectionCard icon="📅" title="Current Academic Status" subtitle="Active session and term">
        {activeSession ? (
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-3 px-4 py-3 bg-green-50 border border-green-100 rounded-2xl">
              <span className="w-2.5 h-2.5 rounded-full bg-green-500 flex-shrink-0" />
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Active Session</p>
                <p className="text-sm font-bold text-gray-900">{activeSession.name}</p>
              </div>
            </div>
            {activeTerm ? (
              <div className="flex items-center gap-3 px-4 py-3 bg-blue-50 border border-blue-100 rounded-2xl">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Active Term</p>
                  <p className="text-sm font-bold text-gray-900">{activeTerm.name}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 px-4 py-3 bg-yellow-50 border border-yellow-100 rounded-2xl">
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 flex-shrink-0" />
                <p className="text-sm font-semibold text-yellow-700">No active term</p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-4xl mb-3">⚠️</p>
            <p className="text-sm font-semibold text-red-600">No active session. Please activate a session first.</p>
          </div>
        )}
      </SectionCard>

      {/* Access Control Cards */}
      {activeSession && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Termly */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="flex flex-col items-center text-center px-6 pt-8 pb-6 border-b border-gray-100 bg-gray-50/60">
              <span className="text-4xl mb-3 leading-none">📄</span>
              <h3 className="text-lg font-extrabold text-gray-900 tracking-tight">Termly Results</h3>
              <p className="text-xs text-gray-500 mt-1.5">
                {activeTerm ? `${activeTerm.name} — ${activeSession.name}` : 'No active term'}
              </p>
            </div>
            <div className="px-6 py-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  {termlyAC ? (
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${termlyAC.printingEnabled ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {termlyAC.printingEnabled ? '✓ Printing Enabled' : '✕ Printing Disabled'}
                    </span>
                  ) : (
                    <span className="text-xs text-gray-400">Not initialized</span>
                  )}
                </div>
                {activeTerm ? (
                  termlyAC ? (
                    <Toggle ac={termlyAC} loading={loading}
                      onToggle={() => setConfirm({ ac: termlyAC, enable: !termlyAC.printingEnabled })} />
                  ) : (
                    <button onClick={() => createAC("Termly", activeTerm._id)} disabled={loading}
                      className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all disabled:opacity-50">
                      Initialize
                    </button>
                  )
                ) : (
                  <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1.5 rounded-xl">Term not active</span>
                )}
              </div>
              {termlyAC && (
                <button onClick={() => openEditor(termlyAC)}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 underline">
                  Edit signatures & teacher names
                </button>
              )}
            </div>
          </div>

          {/* Yearly */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="flex flex-col items-center text-center px-6 pt-8 pb-6 border-b border-gray-100 bg-gray-50/60">
              <span className="text-4xl mb-3 leading-none">📚</span>
              <h3 className="text-lg font-extrabold text-gray-900 tracking-tight">Yearly Results</h3>
              <p className="text-xs text-gray-500 mt-1.5">{activeSession.name}</p>
            </div>
            <div className="px-6 py-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  {yearlyAC ? (
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${yearlyAC.printingEnabled ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {yearlyAC.printingEnabled ? '✓ Printing Enabled' : '✕ Printing Disabled'}
                    </span>
                  ) : (
                    <span className="text-xs text-gray-400">Not initialized</span>
                  )}
                </div>
                {yearlyAC ? (
                  <Toggle ac={yearlyAC} loading={loading}
                    onToggle={() => setConfirm({ ac: yearlyAC, enable: !yearlyAC.printingEnabled })} />
                ) : (
                  <button onClick={() => createAC("Yearly")} disabled={loading}
                    className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all disabled:opacity-50">
                    Initialize
                  </button>
                )}
              </div>
              {yearlyAC && (
                <button onClick={() => openEditor(yearlyAC)}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 underline">
                  Edit signatures & teacher names
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Signature Editor */}
      {editing && (
        <SectionCard icon="✍️" title={`Signatures & Names — ${editing.resultType}`} subtitle="Set principal and class teacher details">
          {/* Principal */}
          <div className="mb-8 p-5 bg-blue-50/60 rounded-2xl border border-blue-100">
            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Principal</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Principal Name</label>
                <input type="text" value={principalName} onChange={e => setPrincipalName(e.target.value)}
                  placeholder="Enter principal name" className={inputCls} />
              </div>
              <SigUpload label="Principal Signature" currentUrl={editing.principalSignatureUrl}
                fieldName="principalSignature"
                onChange={(field, file) => setPendingFiles(p => ({ ...p, [field]: file }))} />
            </div>
          </div>

          {/* Class Teachers */}
          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">Class Teachers</h4>
          <div className="space-y-4">
            {classes.map(cls => {
              const info = editing.classTeacherInfo?.[cls._id] || {};
              return (
                <div key={cls._id} className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                  <p className="text-sm font-bold text-gray-800 mb-4">{cls.name}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Teacher Name</label>
                      <input type="text" value={teacherNames[cls._id] || ""}
                        onChange={e => setTeacherNames(p => ({ ...p, [cls._id]: e.target.value }))}
                        placeholder="Enter class teacher name" className={inputCls} />
                    </div>
                    <SigUpload label="Teacher Signature" currentUrl={info.teacherSignatureUrl}
                      fieldName={`teacherSignature_${cls._id}`}
                      onChange={(field, file) => setPendingFiles(p => ({ ...p, [field]: file }))} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-100">
            <button onClick={() => setEditing(null)}
              className="px-5 py-2.5 border border-gray-200 text-gray-700 hover:bg-gray-50 rounded-xl text-sm font-semibold transition-all">
              Cancel
            </button>
            <button onClick={handleSaveSignatures} disabled={loading}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold transition-all disabled:opacity-50 min-w-[120px]">
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </SectionCard>
      )}

      <ConfirmModal
        open={!!confirm}
        title={confirm?.enable ? "Enable Result Printing?" : "Disable Result Printing?"}
        message={confirm?.enable
          ? "When enabled, students will be able to view and print their results on their portal."
          : "Students will no longer be able to print their results from the portal."}
        onConfirm={handleToggleConfirm}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
};

export default ResultAccessControl;
