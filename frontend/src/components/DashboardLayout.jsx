import { useState } from 'react';
import SchoolBadge from './SchoolBadge';
import { getFileUrl } from '../config/api';

const PAGE_META = {
  tasks:             { title: 'Task Assignment',        welcome: 'Manage and assign tasks to teaching staff.' },
  sessions:          { title: 'Sessions & Terms',       welcome: 'Create and manage academic sessions and terms.' },
  scores:            { title: 'Score Upload',           welcome: 'Upload and manage student scores for each subject.' },
  ratings:           { title: 'Ratings',                welcome: 'Record affective and psychomotor ratings for students.' },
  comments:          { title: 'Teacher Comments',       welcome: 'Enter class teacher remarks for student result sheets.' },
  attendance:        { title: 'Attendance',             welcome: 'Record and manage student attendance for the term.' },
  promotion:         { title: 'Student Promotion',      welcome: 'Review and promote students to the next class.' },
  'ca-sheet':        { title: 'CA Sheet',               welcome: 'Generate and print continuous assessment sheets.' },
  'result-sheet':    { title: 'Result Sheet',           welcome: 'Generate and print individual student result sheets.' },
  broadsheet:        { title: 'Broadsheet',             welcome: 'Generate termly and yearly class broadsheets.' },
  timetable:         { title: 'Timetable',              welcome: 'Create and manage class timetables.' },
  'exam-timetable':  { title: 'Exam Timetable',         welcome: 'Set up and manage examination timetables.' },
  scheme:            { title: 'Scheme of Work',         welcome: 'Create and manage schemes of work for subjects.' },
  analytics:         { title: 'Analytics',              welcome: 'View school-wide statistics and performance data.' },
  landing:           { title: 'Landing Page',           welcome: 'Manage the school website landing page content.' },
  staff:             { title: 'Staff Management',       welcome: 'Register, update and manage all staff members.' },
  students:          { title: 'Student Management',     welcome: 'View and manage all registered students.' },
  subjects:          { title: 'Subjects',               welcome: 'Add and manage school subjects.' },
  classes:           { title: 'Classes',                welcome: 'Create and manage school classes.' },
  access:            { title: 'Result Access',          welcome: 'Control student access to result sheets.' },
  messages:          { title: 'Messages & Applications',welcome: 'View contact messages, admission requests and job applications.' },
  admission:         { title: 'Student Admission',      welcome: 'Admit new students into the school.' },
  management:        { title: 'Student Management',     welcome: 'Manage existing student records.' },
  'class-list':      { title: 'Class Student List',     welcome: 'View the list of students in each class.' },
  graduated:         { title: 'Graduated Students',     welcome: 'View and manage graduated students.' },
  letter:            { title: 'Admission Letter',       welcome: 'Generate and print student admission letters.' },
  requests:          { title: 'Admission Requests',     welcome: 'Review and process admission requests.' },
  timetables:        { title: 'Timetables',             welcome: 'View your assigned class timetables.' },
  schemes:           { title: 'Schemes of Work',        welcome: 'View schemes of work for your subjects.' },
  'exam-timetables': { title: 'Exam Timetables',        welcome: 'View the examination timetable.' },
  password:          { title: 'Change Password',        welcome: 'Update your account password securely.' },
  profile:           { title: 'My Profile',             welcome: 'View your personal and academic profile.' },
  'termly-results':  { title: 'Termly Results',         welcome: 'View your result sheet for the current term.' },
  'yearly-results':  { title: 'Yearly Results',         welcome: 'View your annual academic performance.' },
  execute:           { title: 'Task Execution',         welcome: 'Complete your assigned task.' },
};

const DashboardLayout = ({ user, role, tabs, activeTab, onTabChange, onLogout, children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const meta = PAGE_META[activeTab] || { title: activeTab, welcome: '' };
  const currentTab = tabs.find(t => t.id === activeTab);

  return (
    <div className="flex min-h-screen bg-gray-50">

      {/* ── Mobile overlay ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── SIDEBAR ── */}
      <aside
        className={`
          flex-shrink-0 flex flex-col
          bg-gradient-to-b from-blue-800 to-blue-950
          shadow-2xl transition-all duration-300
          fixed inset-y-0 left-0 z-50
          ${collapsed ? 'w-20' : 'w-72'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:static lg:translate-x-0
        `}
      >
        {/* Logo area */}
        <div className={`flex items-center gap-3 px-4 py-4 border-b border-white/10 ${collapsed ? 'justify-center px-0' : ''}`}>
          <SchoolBadge size="sm" className="flex-shrink-0" />
          {!collapsed && (
            <div>
              <p className="text-white font-bold text-sm leading-tight tracking-wide uppercase">Raphael's Academy</p>
              <p className="text-white/60 text-xs mt-0.5">School</p>
            </div>
          )}
        </div>

        {/* User profile */}
        {!collapsed && (
          <div className="px-4 py-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              {user?.photo ? (
                <img src={getFileUrl(user.photo)} alt="" className="w-12 h-12 rounded-full object-cover ring-2 ring-white/30 flex-shrink-0" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 ring-2 ring-white/30">
                  <span className="text-white text-lg font-bold">
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </span>
                </div>
              )}
              <div className="overflow-hidden">
                <p className="text-white font-semibold text-sm leading-tight truncate">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-blue-200 text-xs mt-0.5 truncate">{role?.replace('_', ' ')}</p>
              </div>
            </div>
          </div>
        )}

        {/* Collapsed avatar */}
        {collapsed && (
          <div className="flex justify-center py-4 border-b border-white/10">
            {user?.photo ? (
              <img src={getFileUrl(user.photo)} alt="" className="w-10 h-10 rounded-full object-cover ring-2 ring-white/30" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center ring-2 ring-white/30">
                <span className="text-white text-sm font-bold">{user?.firstName?.[0]}{user?.lastName?.[0]}</span>
              </div>
            )}
          </div>
        )}

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto py-2 space-y-0.5 scrollbar-hide px-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => { onTabChange(tab.id); setMobileOpen(false); }}
              title={collapsed ? tab.label : ''}
              className={`
                w-full flex items-center gap-3 rounded-lg transition-all duration-150
                ${collapsed ? 'justify-center p-3' : 'px-3 py-2.5'}
                ${activeTab === tab.id
                  ? 'bg-white/20 text-white'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
                }
              `}
            >
              <span className="text-xl flex-shrink-0 leading-none w-6 text-center">{tab.icon}</span>
              {!collapsed && (
                <span className="text-sm font-medium truncate flex-1 text-left">{tab.label}</span>
              )}
              {!collapsed && activeTab === tab.id && (
                <span className="w-1.5 h-1.5 rounded-full bg-white flex-shrink-0" />
              )}
            </button>
          ))}
        </nav>

        {/* Bottom: logout + collapse toggle */}
        <div className="border-t border-white/10 p-2 space-y-0.5">
          <button
            onClick={onLogout}
            title={collapsed ? 'Logout' : ''}
            className={`w-full flex items-center gap-3 rounded-lg py-2.5 text-red-300 hover:bg-red-500/20 hover:text-red-200 transition ${collapsed ? 'justify-center px-0' : 'px-3'}`}
          >
            <span className="text-xl w-6 text-center">🚪</span>
            {!collapsed && <span className="text-sm font-medium">Logout</span>}
          </button>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex w-full items-center justify-center gap-2 py-2 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition text-xs"
          >
            <span>{collapsed ? '▶' : '◀'}</span>
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Top bar */}
        <header className="bg-white shadow-sm sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            {/* Hamburger — mobile only */}
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden flex flex-col gap-1.5 p-2 rounded-lg text-gray-600 hover:bg-gray-100"
              aria-label="Open menu"
            >
              <span className="block w-6 h-0.5 bg-gray-600 rounded" />
              <span className="block w-6 h-0.5 bg-gray-600 rounded" />
              <span className="block w-6 h-0.5 bg-gray-600 rounded" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xl">{currentTab?.icon}</span>
              <span className="text-base font-semibold text-gray-800">{meta.title}</span>
            </div>
          </div>
          <span className="text-xs text-gray-400 hidden sm:block">
            {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto py-8 px-6 sm:px-8 lg:px-12">

          {/* Page header: badge + title + welcome */}
          <div className="flex flex-col items-center text-center mb-10 pt-2">
            <SchoolBadge size="md" className="mb-4" />
            <h1 className="text-2xl sm:text-3xl font-bold text-blue-900">{meta.title}</h1>
            {meta.welcome && (
              <p className="text-sm sm:text-base text-gray-500 mt-2 max-w-xl">{meta.welcome}</p>
            )}
            <div className="w-20 h-1 bg-blue-600 rounded-full mt-4" />
          </div>

          {/* Component content - better centered with more spacing */}
          <div className="max-w-6xl mx-auto w-full space-y-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
