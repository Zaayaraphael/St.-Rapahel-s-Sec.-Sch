import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { API_ENDPOINTS, API_BASE_URL } from "../../config/api";

const getToken = () => localStorage.getItem("token");
const cfg = () => ({ headers: { Authorization: `Bearer ${getToken()}` } });

const ConfirmModal = ({ open, title, message, onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
        <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 text-sm mb-6">{message}</p>
        <div className="flex gap-3 justify-center">
          <button onClick={onCancel} className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm">Cancel</button>
          <button onClick={onConfirm} className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm">Confirm</button>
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
    <div>
      <p className="text-xs font-medium text-gray-600 mb-1">{label}</p>
      {preview && <img src={preview} alt="sig" className="h-12 mb-2 border rounded object-contain bg-white" />}
      <button type="button" onClick={() => ref.current.click()} className="text-xs px-3 py-1.5 border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700">
        {preview ? "Change" : "Upload Signature"}
      </button>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  );
};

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

  const Toggle = ({ ac, disabled }) => (
    <button onClick={() => !disabled && setConfirm({ ac, enable: !ac.printingEnabled })}
      disabled={loading || disabled}
      className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors ${disabled ? "bg-gray-200 cursor-not-allowed" : ac.printingEnabled ? "bg-green-500" : "bg-gray-300"}`}>
      <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${ac.printingEnabled ? "translate-x-8" : "translate-x-1"}`} />
    </button>
  );

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Result Access Control</h2>
      {message && <div className={`p-4 rounded-md ${message.includes("Error") ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>{message}</div>}
      <div className="bg-white p-5 rounded-lg shadow-sm border border-gray-200">
        <h3 className="font-semibold text-gray-800 mb-3">Current Academic Status</h3>
        {activeSession ? (
          <div className="flex flex-wrap gap-4 text-sm">
            <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-green-500" />Active Session: <strong>{activeSession.name}</strong></span>
            {activeTerm
              ? <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-blue-500" />Active Term: <strong>{activeTerm.name}</strong></span>
              : <span className="flex items-center gap-2 text-yellow-700"><span className="w-2 h-2 rounded-full bg-yellow-500" />No active term</span>}
          </div>
        ) : <p className="text-red-600 text-sm">No active session. Please activate a session first.</p>}
      </div>
      {activeSession && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-semibold text-gray-900">Termly Results</h3>
                <p className="text-xs text-gray-500 mt-0.5">{activeTerm ? `${activeTerm.name} - ${activeSession.name}` : "No active term"}</p>
              </div>
              {activeTerm
                ? (termlyAC ? <Toggle ac={termlyAC} /> : <button onClick={() => createAC("Termly", activeTerm._id)} className="text-xs px-3 py-1.5 bg-blue-600 text-white rounded-md">Initialize</button>)
                : <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1.5 rounded-md">Term not active</span>}
            </div>
            {termlyAC && (
              <div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full inline-block mb-3 ${termlyAC.printingEnabled ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                  {termlyAC.printingEnabled ? "Printing Enabled" : "Printing Disabled"}
                </span>
                <button onClick={() => openEditor(termlyAC)} className="block text-xs text-blue-600 hover:underline mt-1">Edit signatures and teacher names</button>
              </div>
            )}
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-semibold text-gray-900">Yearly Results</h3>
                <p className="text-xs text-gray-500 mt-0.5">{activeSession.name}</p>
              </div>
              {yearlyAC ? <Toggle ac={yearlyAC} /> : <button onClick={() => createAC("Yearly")} className="text-xs px-3 py-1.5 bg-blue-600 text-white rounded-md">Initialize</button>}
            </div>
            {yearlyAC && (
              <div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-full inline-block mb-3 ${yearlyAC.printingEnabled ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                  {yearlyAC.printingEnabled ? "Printing Enabled" : "Printing Disabled"}
                </span>
                <button onClick={() => openEditor(yearlyAC)} className="block text-xs text-blue-600 hover:underline mt-1">Edit signatures and teacher names</button>
              </div>
            )}
          </div>
        </div>
      )}
      {editing && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Signatures and Names - {editing.resultType}</h3>
            <button onClick={() => setEditing(null)} className="text-gray-400 hover:text-gray-600 text-xl">x</button>
          </div>
          <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
            <h4 className="font-medium text-blue-900 mb-3">Principal</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Principal Name</label>
                <input type="text" value={principalName} onChange={e => setPrincipalName(e.target.value)} placeholder="Enter principal name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <SigUpload label="Principal Signature" currentUrl={editing.principalSignatureUrl} fieldName="principalSignature"
                onChange={(field, file) => setPendingFiles(p => ({ ...p, [field]: file }))} />
            </div>
          </div>
          <h4 className="font-medium text-gray-800 mb-3">Class Teachers</h4>
          <div className="space-y-4">
            {classes.map(cls => {
              const info = editing.classTeacherInfo?.[cls._id] || {};
              return (
                <div key={cls._id} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="font-medium text-gray-800 text-sm mb-3">{cls.name}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1 block">Class Teacher Name</label>
                      <input type="text" value={teacherNames[cls._id] || ""} onChange={e => setTeacherNames(p => ({ ...p, [cls._id]: e.target.value }))}
                        placeholder="Enter class teacher name"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <SigUpload label="Class Teacher Signature" currentUrl={info.teacherSignatureUrl}
                      fieldName={`teacherSignature_${cls._id}`}
                      onChange={(field, file) => setPendingFiles(p => ({ ...p, [field]: file }))} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button onClick={() => setEditing(null)} className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm">Cancel</button>
            <button onClick={handleSaveSignatures} disabled={loading} className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm disabled:opacity-50">
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      )}
      <ConfirmModal
        open={!!confirm}
        title={confirm?.enable ? "Enable Result Printing?" : "Disable Result Printing?"}
        message={confirm?.enable ? "When enabled, students will be able to view and print their results on their portal." : "Students will no longer be able to print their results from the portal."}
        onConfirm={handleToggleConfirm}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
};

export default ResultAccessControl;