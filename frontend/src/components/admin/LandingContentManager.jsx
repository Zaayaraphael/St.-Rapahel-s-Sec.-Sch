import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { API_ENDPOINTS, API_BASE_URL, getFileUrl } from '../../config/api';

/* ─── shared primitives ─────────────────────────────────────────────────── */

const Label = ({ children, required }) => (
  <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
    {children}
    {required && <span className="text-red-500 ml-1">*</span>}
  </label>
);

const Field = ({ label, required, children }) => (
  <div className="flex flex-col gap-2">
    <Label required={required}>{label}</Label>
    {children}
  </div>
);

const inputCls = `
  w-full px-4 py-3 text-sm bg-white border border-gray-200 rounded-xl
  text-gray-800 placeholder:text-gray-400
  focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500
  hover:border-gray-300 transition-all duration-150
`;

const Input = (props) => (
  <input {...props} className={`${inputCls} ${props.className || ''}`} />
);

const Textarea = (props) => (
  <textarea {...props} className={`${inputCls} resize-none ${props.className || ''}`} />
);

const Select = ({ children, ...props }) => (
  <select {...props} className={`${inputCls} ${props.className || ''}`}>
    {children}
  </select>
);

const Btn = ({ loading, variant = 'primary', children, className = '', ...props }) => {
  const base = 'inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold rounded-xl transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed';
  const variants = {
    primary: 'bg-blue-600 hover:bg-blue-700 active:scale-95 text-white shadow-sm shadow-blue-200',
    danger:  'border border-red-200 text-red-600 hover:bg-red-50 active:scale-95',
  };
  return (
    <button {...props} disabled={loading || props.disabled} className={`${base} ${variants[variant]} ${className}`}>
      {loading && (
        <svg className="animate-spin h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  );
};

const Toast = ({ msg, type }) => {
  if (!msg) return null;
  const ok = type !== 'error';
  return (
    <div className={`flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-semibold shadow-lg
      ${ok ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0
        ${ok ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
        {ok ? '✓' : '✕'}
      </span>
      {msg}
    </div>
  );
};

/* section card — centered, generous padding */
const Card = ({ icon, title, subtitle, children }) => (
  <div className="w-full bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
    {/* card header */}
    <div className="flex flex-col items-center text-center px-6 pt-8 pb-6 border-b border-gray-100 bg-gray-50/60">
      <span className="text-4xl mb-3 leading-none">{icon}</span>
      <h3 className="text-lg font-extrabold text-gray-900 tracking-tight">{title}</h3>
      {subtitle && <p className="text-xs text-gray-500 mt-1.5 max-w-sm leading-relaxed">{subtitle}</p>}
    </div>
    {/* card body */}
    <div className="px-6 sm:px-10 py-8 sm:py-10">{children}</div>
  </div>
);

/* upload zone */
const UploadZone = ({ label, children }) => (
  <div className="rounded-2xl border-2 border-dashed border-blue-100 bg-blue-50/40 px-6 py-7 space-y-5">
    {label && (
      <p className="text-xs font-bold text-blue-600 uppercase tracking-widest text-center">{label}</p>
    )}
    {children}
  </div>
);

/* ─── main ──────────────────────────────────────────────────────────────── */
const LandingContentManager = () => {
  const [staff, setStaff]                     = useState([]);
  const [galleryImages, setGalleryImages]     = useState([]);
  const [schoolHistory, setSchoolHistory]     = useState('');
  const [statistics, setStatistics]           = useState({ graduatedStudentsCount: 0, totalStudentsCount: 0, totalStaffCount: 0 });
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [portalSettings, setPortalSettings]   = useState({ jobApplicationOpen: false, admissionOpen: false });
  const [galleryFile, setGalleryFile]         = useState(null);
  const [galleryCaption, setGalleryCaption]   = useState('');
  const [bgFile, setBgFile]                   = useState(null);
  const [busy, setBusy]                       = useState({});
  const [toast, setToast]                     = useState({ msg: '', type: '' });

  const fileRef = useRef();
  const bgRef   = useRef();
  const token   = localStorage.getItem('token');
  const config  = { headers: { Authorization: `Bearer ${token}` } };

  const notify     = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast({ msg: '', type: '' }), 3500); };
  const setBusyKey = (k, v) => setBusy(b => ({ ...b, [k]: v }));

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = () => Promise.all([fetchContent(), fetchStaff(), fetchGalleryImages()]);

  const fetchContent = async () => {
    try {
      const d = (await axios.get(API_ENDPOINTS.landing.info)).data?.data || (await axios.get(API_ENDPOINTS.landing.info)).data;
      setSchoolHistory(d.schoolHistory || '');
      setStatistics({ graduatedStudentsCount: d.graduatedStudentsCount || 0, totalStudentsCount: d.totalStudentsCount || 0, totalStaffCount: d.totalStaffCount || 0 });
      setPortalSettings({ jobApplicationOpen: d.jobApplicationOpen ?? false, admissionOpen: d.admissionOpen ?? false });
    } catch { /* silent */ }
  };

  const fetchStaff = async () => {
    try { const d = (await axios.get(API_ENDPOINTS.admin.staff, config)).data; setStaff(Array.isArray(d) ? d : (d?.staff || d?.data || [])); }
    catch { setStaff([]); }
  };

  const fetchGalleryImages = async () => {
    try { const d = (await axios.get(API_ENDPOINTS.landing.gallery)).data; setGalleryImages(Array.isArray(d) ? d : (d?.images || d?.data || [])); }
    catch { setGalleryImages([]); }
  };

  const handleTogglePortal = async (field) => {
    const updated = { ...portalSettings, [field]: !portalSettings[field] };
    setPortalSettings(updated);
    try { await axios.put(API_ENDPOINTS.admin.portalSettings, { [field]: updated[field] }, config); notify('Setting updated'); }
    catch { setPortalSettings(portalSettings); notify('Update failed', 'error'); }
  };

  const handleUpdateHistory = async () => {
    setBusyKey('history', true);
    try { await axios.put(API_ENDPOINTS.admin.history, { schoolHistory }, config); notify('School history saved'); }
    catch { notify('Failed to save history', 'error'); }
    finally { setBusyKey('history', false); }
  };

  const handleUpdateStats = async () => {
    setBusyKey('stats', true);
    try { await axios.put(API_ENDPOINTS.admin.statistics, statistics, config); notify('Statistics saved'); }
    catch { notify('Failed to save statistics', 'error'); }
    finally { setBusyKey('stats', false); }
  };

  const handleUploadGallery = async () => {
    if (!galleryFile) return notify('Please select an image', 'error');
    setBusyKey('gallery', true);
    try {
      const fd = new FormData(); fd.append('image', galleryFile); fd.append('caption', galleryCaption);
      await axios.post(API_ENDPOINTS.admin.gallery, fd, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } });
      notify('Image uploaded'); setGalleryFile(null); setGalleryCaption('');
      if (fileRef.current) fileRef.current.value = '';
      fetchGalleryImages();
    } catch { notify('Upload failed', 'error'); }
    finally { setBusyKey('gallery', false); }
  };

  const handleUploadBackground = async () => {
    if (!bgFile) return notify('Please select an image', 'error');
    setBusyKey('bg', true);
    try {
      const fd = new FormData(); fd.append('image', bgFile);
      await axios.post(`${API_BASE_URL}/api/admin/landing/background`, fd, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } });
      notify('Background uploaded'); setBgFile(null);
      if (bgRef.current) bgRef.current.value = '';
    } catch { notify('Upload failed', 'error'); }
    finally { setBusyKey('bg', false); }
  };

  const handleDeleteGallery = async (id) => {
    if (!confirm('Remove this image?')) return;
    try { await axios.delete(`${API_BASE_URL}/api/admin/landing/gallery/${id}`, config); notify('Image removed'); fetchGalleryImages(); }
    catch { notify('Failed to remove image', 'error'); }
  };

  const handleAddStaff = async () => {
    if (!selectedStaffId) return notify('Please select a staff member', 'error');
    setBusyKey('addStaff', true);
    try { await axios.post(API_ENDPOINTS.admin.staffProfile, { staffId: selectedStaffId }, config); notify('Staff added'); setSelectedStaffId(''); fetchStaff(); }
    catch { notify('Failed to add staff', 'error'); }
    finally { setBusyKey('addStaff', false); }
  };

  const handleRemoveStaff = async (id) => {
    try { await axios.delete(`${API_ENDPOINTS.admin.staffProfile}/${id}`, config); notify('Staff removed'); fetchStaff(); }
    catch { notify('Failed to remove', 'error'); }
  };

  const displayedStaff = staff.filter(s => s.displayOnLanding);
  const availableStaff = staff.filter(s => !s.displayOnLanding);

  const statFields = [
    { key: 'graduatedStudentsCount', label: 'Graduated Students', icon: '🎓' },
    { key: 'totalStudentsCount',     label: 'Total Students',     icon: '👨‍🎓' },
    { key: 'totalStaffCount',        label: 'Total Staff',        icon: '👨‍🏫' },
  ];

  const fileCls = `w-full text-sm text-gray-600 cursor-pointer
    file:mr-4 file:py-3 file:px-5 file:rounded-xl file:border-0
    file:text-sm file:font-bold file:bg-blue-600 file:text-white
    hover:file:bg-blue-700 file:transition-colors file:cursor-pointer`;

  return (
    /* outer wrapper — fills the layout's centered column, matches header width */
    <div className="w-full flex flex-col gap-10 pb-16">

      {/* ── toast ── */}
      {toast.msg && (
        <div className="sticky top-2 z-20 px-1">
          <Toast msg={toast.msg} type={toast.type} />
        </div>
      )}

      {/* ══ 1. Portal Settings ══ */}
      <Card icon="⚙️" title="Portal Settings" subtitle="Control which public forms are open for submissions on the landing page.">
        <div className="flex flex-col gap-4">
          {[
            { field: 'jobApplicationOpen', label: 'Job Applications',  desc: 'Allow visitors to submit job applications' },
            { field: 'admissionOpen',      label: 'Admission Requests', desc: 'Allow visitors to request admission' },
          ].map(({ field, label, desc }) => (
            <div key={field}
              className="flex items-center justify-between gap-6 px-5 py-5 rounded-2xl bg-gray-50 border border-gray-100">
              <div>
                <p className="text-sm font-bold text-gray-800">{label}</p>
                <p className="text-xs text-gray-500 mt-1">{desc}</p>
              </div>
              <button
                onClick={() => handleTogglePortal(field)}
                className={`relative flex-shrink-0 w-14 h-7 rounded-full transition-colors duration-200
                  ${portalSettings[field] ? 'bg-green-500' : 'bg-gray-300'}`}
              >
                <span className={`absolute top-1 left-1 h-5 w-5 bg-white rounded-full shadow-sm
                  transition-transform duration-200
                  ${portalSettings[field] ? 'translate-x-7' : 'translate-x-0'}`} />
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* ══ 2. School History ══ */}
      <Card icon="📜" title="School History" subtitle="This text appears in the About Us section of the landing page.">
        <div className="flex flex-col gap-6">
          <Field label="History Text">
            <Textarea
              rows={7}
              value={schoolHistory}
              onChange={e => setSchoolHistory(e.target.value)}
              placeholder="Write a brief history of the school…"
            />
          </Field>
          <div className="flex justify-center">
            <Btn loading={busy.history} onClick={handleUpdateHistory} className="w-full sm:w-auto min-w-[180px]">
              Save History
            </Btn>
          </div>
        </div>
      </Card>

      {/* ══ 3. Statistics ══ */}
      <Card icon="📊" title="Statistics" subtitle="Numbers shown on the landing page with animated counting effects.">
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {statFields.map(({ key, label, icon }) => (
              <Field key={key} label={`${icon} ${label}`}>
                <Input
                  type="number"
                  min="0"
                  value={statistics[key]}
                  onChange={e => setStatistics({ ...statistics, [key]: +e.target.value })}
                  placeholder="0"
                />
              </Field>
            ))}
          </div>
          <div className="flex justify-center">
            <Btn loading={busy.stats} onClick={handleUpdateStats} className="w-full sm:w-auto min-w-[180px]">
              Save Statistics
            </Btn>
          </div>
        </div>
      </Card>

      {/* ══ 4. Photo Gallery ══ */}
      <Card icon="🖼️" title="Photo Gallery" subtitle="Images displayed in the gallery section of the landing page.">
        <div className="flex flex-col gap-8">

          {/* upload zone */}
          <UploadZone label="Upload New Image">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="Image File" required>
                <input ref={fileRef} type="file" accept="image/*"
                  onChange={e => setGalleryFile(e.target.files[0])}
                  className={fileCls} />
              </Field>
              <Field label="Caption">
                <Input
                  type="text"
                  value={galleryCaption}
                  onChange={e => setGalleryCaption(e.target.value)}
                  placeholder="Optional caption…"
                />
              </Field>
            </div>
            <div className="flex justify-center pt-2">
              <Btn loading={busy.gallery} onClick={handleUploadGallery} className="w-full sm:w-auto min-w-[180px]">
                Upload Image
              </Btn>
            </div>
          </UploadZone>

          {/* gallery grid */}
          {galleryImages.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {galleryImages.map(img => (
                <div key={img._id} className="group relative rounded-2xl overflow-hidden aspect-square bg-gray-100 shadow-sm">
                  <img src={getFileUrl(img.imageUrl) || img.imageUrl} alt={img.caption || ''} className="w-full h-full object-cover" />
                  {img.caption && (
                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent px-3 py-2">
                      <p className="text-white text-xs font-medium truncate">{img.caption}</p>
                    </div>
                  )}
                  <button
                    onClick={() => handleDeleteGallery(img._id)}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-600 text-white text-xs
                      flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                    title="Remove"
                  >✕</button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-gray-400">
              <p className="text-3xl mb-2">🖼️</p>
              <p className="text-sm">No gallery images yet.</p>
            </div>
          )}
        </div>
      </Card>

      {/* ══ 5. Background Carousel ══ */}
      <Card icon="🌅" title="Background Carousel" subtitle="Hero images that auto-slide on the landing page.">
        <UploadZone label="Upload Background Image">
          <Field label="Background Image" required>
            <input ref={bgRef} type="file" accept="image/*"
              onChange={e => setBgFile(e.target.files[0])}
              className={fileCls} />
          </Field>
          <div className="flex justify-center pt-2">
            <Btn loading={busy.bg} onClick={handleUploadBackground} className="w-full sm:w-auto min-w-[180px]">
              Upload Background
            </Btn>
          </div>
        </UploadZone>
      </Card>

      {/* ══ 6. Staff on Landing Page ══ */}
      <Card icon="👨‍🏫" title="Staff on Landing Page" subtitle="Select staff members to feature in the Our Staff section.">
        <div className="flex flex-col gap-8">

          {/* add zone */}
          <UploadZone label="Add Staff Member">
            <Field label="Select Staff">
              <Select value={selectedStaffId} onChange={e => setSelectedStaffId(e.target.value)}>
                <option value="">— Choose a staff member —</option>
                {availableStaff.map(s => (
                  <option key={s._id} value={s._id}>
                    {s.firstName} {s.lastName}{s.department ? ` · ${s.department}` : ''}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="flex justify-center pt-2">
              <Btn loading={busy.addStaff} onClick={handleAddStaff} className="w-full sm:w-auto min-w-[180px]">
                Add to Landing Page
              </Btn>
            </div>
          </UploadZone>

          {/* displayed list */}
          {displayedStaff.length > 0 ? (
            <div className="flex flex-col gap-3">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest text-center">
                Currently Featured — {displayedStaff.length} member{displayedStaff.length !== 1 ? 's' : ''}
              </p>
              {displayedStaff.map(s => (
                <div key={s._id}
                  className="flex items-center justify-between gap-4 px-5 py-4
                    bg-white border border-gray-100 rounded-2xl hover:border-gray-200 hover:shadow-sm transition-all">
                  <div className="flex items-center gap-4 min-w-0">
                    {s.photo ? (
                      <img src={getFileUrl(s.photo) || s.photo} alt=""
                        className="w-11 h-11 rounded-full object-cover flex-shrink-0 ring-2 ring-gray-100" />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 ring-2 ring-blue-50">
                        <span className="text-blue-700 text-sm font-black">{s.firstName?.[0]}{s.lastName?.[0]}</span>
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-800 truncate">{s.firstName} {s.lastName}</p>
                      {s.department && <p className="text-xs text-gray-500 mt-0.5 truncate">{s.department}</p>}
                    </div>
                  </div>
                  <Btn variant="danger" onClick={() => handleRemoveStaff(s._id)} className="flex-shrink-0 text-xs px-4 py-2">
                    Remove
                  </Btn>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">
              <p className="text-3xl mb-2">👤</p>
              <p className="text-sm">No staff featured yet.</p>
            </div>
          )}
        </div>
      </Card>

    </div>
  );
};

export default LandingContentManager;
