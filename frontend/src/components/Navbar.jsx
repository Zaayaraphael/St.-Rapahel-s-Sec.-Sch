import { useState } from 'react';
import { Link } from 'react-router-dom';
import StaffLoginModal from './StaffLoginModal';
import StudentLoginModal from './StudentLoginModal';

const Navbar = ({ onAdmissionClick, onVacancyClick }) => {
  const [showLoginDropdown, setShowLoginDropdown] = useState(false);
  const [showStaffLogin, setShowStaffLogin] = useState(false);
  const [showStudentLogin, setShowStudentLogin] = useState(false);

  return (
    <>
      <nav className="bg-blue-900 text-white shadow-lg fixed w-full top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="text-xl font-bold">
              St. Raphael's Secondary School
            </Link>
            
            <div className="hidden md:flex space-x-6">
              <Link to="/" className="hover:text-blue-200 transition">
                Home
              </Link>
              <Link to="/contact" className="hover:text-blue-200 transition">
                Contact
              </Link>
              <a href="#staff" className="hover:text-blue-200 transition">
                Our Staff
              </a>
              <button
                onClick={onAdmissionClick}
                className="hover:text-blue-200 transition"
              >
                Admission
              </button>
              <button
                onClick={onVacancyClick}
                className="hover:text-blue-200 transition"
              >
                Vacancy
              </button>
              
              <div className="relative">
                <button
                  onMouseEnter={() => setShowLoginDropdown(true)}
                  onMouseLeave={() => setShowLoginDropdown(false)}
                  className="hover:text-blue-200 transition"
                >
                  Login
                </button>
                
                {showLoginDropdown && (
                  <div
                    onMouseEnter={() => setShowLoginDropdown(true)}
                    onMouseLeave={() => setShowLoginDropdown(false)}
                    className="absolute right-0 mt-2 w-48 bg-white text-gray-800 rounded-md shadow-lg py-2"
                  >
                    <button
                      onClick={() => {
                        setShowStaffLogin(true);
                        setShowLoginDropdown(false);
                      }}
                      className="block w-full text-left px-4 py-2 hover:bg-blue-50"
                    >
                      Login as Staff
                    </button>
                    <button
                      onClick={() => {
                        setShowStudentLogin(true);
                        setShowLoginDropdown(false);
                      }}
                      className="block w-full text-left px-4 py-2 hover:bg-blue-50"
                    >
                      Login as Student
                    </button>
                  </div>
                )}
              </div>
            </div>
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
