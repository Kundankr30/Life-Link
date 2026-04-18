import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import LocationSelector from './LocationSelector'

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, [location]); // Re-check when location changes (after login redirect)

  const handleNavClick = (path, isAnchor = false) => {
    if (user?.role === 'admin' && path === '/') {
      navigate('/admin');
      setShowDropdown(false);
      return;
    }
    
    if (user?.role === 'patient' && path === '/') {
      navigate('/dashboard');
      setShowDropdown(false);
      return;
    }

    if (isAnchor) {
      if (location.pathname === '/') {
        const element = document.getElementById(path.substring(1));
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      } else {
        navigate('/' + path);
      }
    } else {
      navigate(path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setShowDropdown(false);
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setShowDropdown(false);
    navigate('/');
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-10">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleNavClick('/')}>
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              </div>
              <span className="text-2xl font-bold text-primary">LifeLink</span>
            </div>
            
            <div className="hidden lg:block">
              <LocationSelector isCompact={true} />
            </div>
          </div>

          <div className="flex items-center gap-8">
            <nav className="hidden md:flex gap-6 items-center">
              <span onClick={() => handleNavClick('/')} className="text-gray-700 hover:text-primary transition-colors font-medium cursor-pointer">
                {user?.role === 'admin' ? 'Dashboard' : (user?.role === 'patient' ? 'My Terminal' : 'Home')}
              </span>
              <span onClick={() => handleNavClick('/about')} className="text-gray-700 hover:text-primary transition-colors font-medium cursor-pointer">About Us</span>
              
              {user?.role !== 'admin' && (
                <>
                  <span onClick={() => handleNavClick('#donate', true)} className="text-gray-700 hover:text-primary transition-colors font-medium text-nowrap cursor-pointer">Donate Blood</span>
                  <span onClick={() => handleNavClick('#donate', true)} className="text-gray-700 hover:text-primary transition-colors font-medium text-nowrap cursor-pointer">Find Blood</span>
                  <span onClick={() => handleNavClick('#doctors', true)} className="text-gray-700 hover:text-primary transition-colors font-medium cursor-pointer">Doctors</span>
                </>
              )}
              
              <span onClick={() => handleNavClick('#contact', true)} className="text-gray-700 hover:text-primary transition-colors font-medium cursor-pointer">Contact</span>
            </nav>

            {user ? (
              <div className="relative">
                <div 
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold cursor-pointer hover:bg-red-700 transition-colors shadow-md border-2 border-white"
                  title={user.name}
                >
                  {getInitials(user.name)}
                </div>
                
                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-2 border-b border-gray-50">
                      <p className="text-sm font-bold text-gray-900 truncate">{user.name}</p>
                      <p className="text-xs text-gray-500 truncate">{user.email || user.phone}</p>
                      <p className="text-[10px] mt-1 inline-block px-2 py-0.5 bg-gray-100 rounded-full text-gray-600 uppercase font-semibold">
                        {user.role}
                      </p>
                    </div>
                    {user.role === 'admin' && (
                      <button 
                        onClick={() => { navigate('/admin'); setShowDropdown(false); }}
                        className="w-full text-left px-4 py-2 text-sm text-primary font-bold hover:bg-gray-50 transition-colors"
                      >
                        Admin Dashboard
                      </button>
                    )}
                    {user.role === 'patient' && (
                      <button 
                        onClick={() => { navigate('/dashboard'); setShowDropdown(false); }}
                        className="w-full text-left px-4 py-2 text-sm text-primary font-bold hover:bg-gray-50 transition-colors"
                      >
                        My Dashboard
                      </button>
                    )}
                    <button 
                      onClick={() => { navigate('/profile'); setShowDropdown(false); }}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      My Profile
                    </button>
                    <button 
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors font-medium"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button 
                onClick={() => navigate('/login')}
                className="bg-primary hover:bg-red-700 text-white font-bold py-2.5 px-8 rounded-full transition-all duration-300 transform hover:scale-105 shadow-md text-sm"
              >
                Login
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
