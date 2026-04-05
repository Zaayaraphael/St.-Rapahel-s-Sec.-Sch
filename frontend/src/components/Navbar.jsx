import { useState } from 'react';
import { Link } from 'react-router-dom';
import StaffLoginModal from './StaffLoginModal';
import StudentLoginModal from './StudentLoginModal';
import { LogoBadge } from './SchoolLogo';

/* ── Reusable desktop nav link ── */
const NavLink = ({ href, to, onClick, children }) => {
  const cls = `text-base font-medium text-gray-700 hover:text-blue-700 transition-colors duration-150 whitespace-nowrap`;
  if (to) return <Link to={to} className={cls}>{children}</Link>;
  if (href) return <a href={href} className={cls}>{children}</a>;
  return <button onClick={onClick} className={cls}>{children}</button>;
};

const Navbar = ({ onAdmissionClick, onVacancyClick }) => {
  const [showLoginDropdown, setShowLoginDropdown] = useState(false);
  const [showStaffLogin, setShowStaffLogin] = useState(false);
  const [showStudentLogin, setShowStudentLogin] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const closeAll = () => setMobileMenuOpen(false);

  return (
    <>
      <nav className="bg-white border-b border-gray-200 
      shadow-sm fixed w-full top-0 z-50">
        <div className="max-w-7xl mx-auto px-6
         lg:px-10">

          {/* ── Single row: logo-left | nav-spread | login-right ── */}
          <div className="hidden md:flex items-center
           justify-between h-24">

            {/* Logo + School name — LEFT */}
            <Link to="/" className="flex items-center gap-4 
            flex-shrink-0 group">
              <LogoBadge size="md" />
              <div>
                <p className="text-lg font-bold text-gray-900
                 group-hover:text-blue-700 transition-colors
                  leading-tight">
                  Raphael's Academy School
                </p>
                <p className="text-xs text-gray-400 tracking-wide">Excellence in Education</p>
              </div>
            </Link>

            {/* Nav links — SPREAD across the middle */}
            <div className="flex items-center gap-8 xl:gap-10">
              <NavLink to="/">Home</NavLink>
              <NavLink href="#contact">Contact</NavLink>
              <NavLink href="#staff">Our Staff</NavLink>
              <NavLink onClick={onAdmissionClick}>Admission</NavLink>
              <NavLink onClick={onVacancyClick}>Vacancy</NavLink>
            </div>

            {/* Login button — RIGHT */}
            <div className="relative flex-shrink-0"
              onMouseEnter={() => setShowLoginDropdown(true)}
              onMouseLeave={() => setShowLoginDropdown(false)}
            >
              <button className="flex items-center gap-2 
              
              px-5 py-2.5 rounded-xl bg-blue-600 text-white
                text-base font-semibold hover:bg-blue-700
                 transition-colors shadow-sm shadow-blue-200">


                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                Login
                
                <svg className={`w-3.5 h-3.5 transition-transform ${showLoginDropdown ? 'rotate-180' : ''}`}
                  fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />

                </svg>
              </button>

              {showLoginDropdown && (

                <div className="absolute right-0 top-full mt-1
                 w-60 bg-white rounded-2xl shadow-2xl border
                  border-gray-100 py-2 z-50">

                  <button onClick={() => { setShowStaffLogin(true);
                   setShowLoginDropdown(false); }}

                    className="flex items-center gap-3 w-full 
                    px-4 py-3 hover:bg-blue-50 transition-colors group">

                    <div className="w-9 h-9 bg-blue-100 rounded-xl
                     flex items-center justify-center group-hover:bg-blue-200
                      transition-colors flex-shrink-0">


                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-semibold
                       text-gray-800">Staff Login</p>
                      <p className="text-xs text-gray-500">Teachers & Admin</p>
                    </div>
                  </button>
                  <button onClick={() => { setShowStudentLogin(true); setShowLoginDropdown(false); }}
                    className="flex items-center gap-3 w-full px-4 py-3
                     hover:bg-green-50 transition-colors group">

                    <div className="w-9 h-9 bg-green-100 rounded-xl
                     flex items-center justify-center group-hover:bg-green-200 
                     transition-colors flex-shrink-0">
                      <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-semibold
                       text-gray-800"
                       
                       >Student Login</p>

                      <p className="text-xs text-gray-500">Student Portal</p>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>


          {/* ── Mobile row ── */}
          <div className="md:hidden flex items-center
           justify-between h-16">

            <Link to="/" className="flex items-center gap-2">
              <LogoBadge size="sm" />

            </Link>
            <Link to="/" className="absolute left-1/2
             -translate-x-1/2 text-center">

              <p className="text-sm font-bold
               text-gray-900 leading-tight">Raphael's Academy</p>
              <p className="text-xs text-gray-400">School</p>

            </Link>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
              </svg>
            </button>
          </div>

          {/* Mobile menu */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-gray-100 
            px-2 py-4 space-y-1">
              {[
                { label: 'Home', to: '/' },
              ].map(({ label, to }) => (
                <Link key={label} to={to} onClick={closeAll}
                  className="block px-4 py-3 rounded-xl text-base 
                  
                  font-medium text-gray-700 hover:bg-gray-50 
                  transition-colors">
                  {label}
                </Link>
              ))}
              <a href="#contact" onClick={closeAll}
                className="block px-4 py-3 rounded-xl text-base 
                font-medium text-gray-700 hover:bg-gray-50 
                transition-colors">
                Contact
              </a>
              <a href="#staff" onClick={closeAll}
                className="block px-4 py-3 rounded-xl text-base 
                font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                Our Staff
              </a>
              <button onClick={() => { onAdmissionClick(); closeAll(); }}
                className="w-full text-left px-4 py-3 rounded-xl text-base
                 font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                Admission
              </button>

              <button onClick={() => { onVacancyClick(); closeAll(); }}
                className="w-full text-left px-4 py-3 rounded-xl text-base
                 font-medium text-gray-700 hover:bg-gray-50 
                 transition-colors">
                Vacancy
              </button>
              <div className="pt-3 mt-2 border-t
               border-gray-100 space-y-2">

                <button onClick={() => { setShowStaffLogin(true); closeAll(); }}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-xl
                   bg-blue-50 hover:bg-blue-100 transition-colors
                    text-base font-medium text-blue-800">


                  <div className="w-8 h-8 bg-blue-100 
                  rounded-lg flex items-center justify-center flex-shrink-0">

                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  Staff Login
                </button>
                <button onClick={() => { setShowStudentLogin(true); closeAll(); }}
                  className="flex items-center gap-3 w-full px-4 py-3
                   rounded-xl bg-green-50 hover:bg-green-100
                    transition-colors text-base font-medium text-green-800">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex
                   items-center justify-center flex-shrink-0">

                    
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  Student Login
                </button>
              </div>
            </div>
          )}
        </div>
      </nav>

      <StaffLoginModal isOpen={showStaffLogin} onClose={() => setShowStaffLogin(false)} />
      <StudentLoginModal isOpen={showStudentLogin} onClose={() => setShowStudentLogin(false)} />
    </>
  );
};

export default Navbar;
