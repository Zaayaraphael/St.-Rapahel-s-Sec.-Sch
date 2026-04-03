import { useState } from 'react';
import { Link } from 'react-router-dom';
import StaffLoginModal from './StaffLoginModal';
import StudentLoginModal from './StudentLoginModal';
import SchoolBadge from './SchoolBadge';

const Navbar = ({ onAdmissionClick, onVacancyClick }) => {
  const [showLoginDropdown, setShowLoginDropdown] = useState(false);
  const [showStaffLogin, setShowStaffLogin] = useState(false);
  const [showStudentLogin, setShowStudentLogin] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleMobileLoginClick = (type) => {
    if (type === 'staff') {
      setShowStaffLogin(true);
    } else {
      setShowStudentLogin(true);
    }
    setMobileMenuOpen(false);
  };

  const handleMobileMenuClick = (action) => {
    if (action) action();
    setMobileMenuOpen(false);
  };

  return (
    <>
      <nav className="bg-white shadow-md fixed w-full top-0 z-50 border-b-4 border-blue-600">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Desktop/Tablet Layout (md and up) */}
          <div className="hidden md:flex flex-col items-center py-4 space-y-4">
            {/* Logo and School Name - Centered */}
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="transform transition-transform group-hover:scale-110">
                <SchoolBadge size="sm" />
              </div>
              <div className="text-center">
                <span className="text-xl lg:text-2xl font-bold text-gray-800 group-hover:text-blue-600 transition-colors block">
                  St. Patrick's Secondary School
                </span>
                <p className="text-xs text-gray-500">Excellence Through Knowledge</p>
              </div>
            </Link>

            {/* Navigation Links - Centered */}
            <div className="flex items-center justify-center space-x-2 lg:space-x-3">
              <Link 
                to="/" 
                className="flex items-center space-x-2 px-3 lg:px-4 py-2 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 font-medium"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
                <span>Home</span>
              </Link>

              <Link 
                to="/contact" 
                className="flex items-center space-x-2 px-3 lg:px-4 py-2 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 font-medium"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <span>Contact</span>
              </Link>

              <a 
                href="#staff" 
                className="flex items-center space-x-2 px-3 lg:px-4 py-2 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 font-medium"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <span>Our Staff</span>
              </a>

              <button
                onClick={onAdmissionClick}
                className="flex items-center space-x-2 px-3 lg:px-4 py-2 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 font-medium"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>Admission</span>
              </button>

              <button
                onClick={onVacancyClick}
                className="flex items-center space-x-2 px-3 lg:px-4 py-2 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200 font-medium"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <span>Vacancy</span>
              </button>
              
              <div className="relative">
                <button
                  onMouseEnter={() => setShowLoginDropdown(true)}
                  onMouseLeave={() => setShowLoginDropdown(false)}
                  className="flex items-center space-x-2 px-3 lg:px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                  <span>Login</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                {showLoginDropdown && (
                  <div
                    onMouseEnter={() => setShowLoginDropdown(true)}
                    onMouseLeave={() => setShowLoginDropdown(false)}
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl py-2 border border-gray-100 animate-fade-in"
                  >
                    <button
                      onClick={() => {
                        setShowStaffLogin(true);
                        setShowLoginDropdown(false);
                      }}
                      className="flex items-center space-x-3 w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors group"
                    >
                      <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">Staff Login</p>
                        <p className="text-xs text-gray-500">Teachers & Admin</p>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        setShowStudentLogin(true);
                        setShowLoginDropdown(false);
                      }}
                      className="flex items-center space-x-3 w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors group"
                    >
                      <div className="p-2 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors">
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">Student Login</p>
                        <p className="text-xs text-gray-500">Student Portal</p>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Layout (below md) */}
          <div className="md:hidden">
            {/* Top Row: Badge (left), School Name (center), Menu Button (right) */}
            <div className="flex items-center justify-between h-16">
              {/* Badge - Left */}
              <Link to="/" className="flex-shrink-0">
                <SchoolBadge size="sm" />
              </Link>

              {/* School Name - Center */}
              <Link to="/" className="flex-1 flex justify-center px-2">
                <div className="text-center">
                  <span className="text-sm font-bold text-gray-800 block leading-tight">
                    St. Patrick's
                  </span>
                  <span className="text-xs text-gray-600 block leading-tight">
                    Secondary School
                  </span>
                </div>
              </Link>

              {/* Menu Button - Right */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="flex-shrink-0 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Toggle menu"
              >
                <svg
                  className="w-6 h-6 text-gray-700"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  {mobileMenuOpen ? (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  ) : (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  )}
                </svg>
              </button>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
              <div className="py-4 border-t border-gray-100 animate-fade-in">
                <div className="flex flex-col space-y-2">
                  <Link
                    to="/"
                    onClick={() => handleMobileMenuClick()}
                    className="flex items-center space-x-3 px-4 py-3 hover:bg-blue-50 rounded-lg transition-colors text-gray-700"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                    <span className="font-medium">Home</span>
                  </Link>

                  <Link
                    to="/contact"
                    onClick={() => handleMobileMenuClick()}
                    className="flex items-center space-x-3 px-4 py-3 hover:bg-blue-50 rounded-lg transition-colors text-gray-700"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span className="font-medium">Contact</span>
                  </Link>

                  <a
                    href="#staff"
                    onClick={() => handleMobileMenuClick()}
                    className="flex items-center space-x-3 px-4 py-3 hover:bg-blue-50 rounded-lg transition-colors text-gray-700"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    <span className="font-medium">Our Staff</span>
                  </a>

                  <button
                    onClick={() => handleMobileMenuClick(onAdmissionClick)}
                    className="flex items-center space-x-3 text-left px-4 py-3 hover:bg-blue-50 rounded-lg transition-colors text-gray-700"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span className="font-medium">Admission</span>
                  </button>

                  <button
                    onClick={() => handleMobileMenuClick(onVacancyClick)}
                    className="flex items-center space-x-3 text-left px-4 py-3 hover:bg-blue-50 rounded-lg transition-colors text-gray-700"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span className="font-medium">Vacancy</span>
                  </button>

                  <div className="pt-4 mt-4 border-t border-gray-200">
                    <p className="text-sm font-semibold text-gray-500 px-4 mb-3">Login Portal</p>
                    <button
                      onClick={() => handleMobileLoginClick('staff')}
                      className="flex items-center space-x-3 w-full text-left px-4 py-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors mb-2"
                    >
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">Staff Login</p>
                        <p className="text-xs text-gray-500">Teachers & Admin</p>
                      </div>
                    </button>
                    <button
                      onClick={() => handleMobileLoginClick('student')}
                      className="flex items-center space-x-3 w-full text-left px-4 py-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
                    >
                      <div className="p-2 bg-green-100 rounded-lg">
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">Student Login</p>
                        <p className="text-xs text-gray-500">Student Portal</p>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      <StaffLoginModal
        isOpen={showStaffLogin}
        onClose={() => setShowStaffLogin(false)}
      />
      <StudentLoginModal
        isOpen={showStudentLogin}
        onClose={() => setShowStudentLogin(false)}
      />
    </>
  );
};

export default Navbar;
