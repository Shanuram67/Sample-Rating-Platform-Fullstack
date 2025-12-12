import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth } from '../lib/auth'; // Assuming auth.js has getUser and clear methods

// Helper component for desktop navigation links
function NavLink({ to, children }) {
  // Use primary color and better hover state (assuming 'primary' is defined in Tailwind config)
  return <Link to={to} className="text-sm text-gray-700 hover:text-indigo-600 transition-colors">{children}</Link>;
}

export default function Header() {
  // Assuming auth.getUser() returns { name, email, role, ... } or null
  const user = auth.getUser();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const logout = () => {
    auth.clear();
    navigate('/login');
  };

  // Determine the primary dashboard link based on the user's role
  let roleDashboardLink = null;
  let roleSpecificLinks = [];

  if (user) {
    switch (user.role) {
      case 'ADMIN':
        roleDashboardLink = { to: '/admin/dashboard', text: 'Admin Dashboard' };
        roleSpecificLinks = [
          { to: '/admin/stores', text: 'Manage Stores' },
          { to: '/admin/users', text: 'Manage Users' },
        ];
        break;
      case 'OWNER':
        roleDashboardLink = { to: '/owner/dashboard', text: 'My Store Dashboard' };
        // Owners don't need to see the public /stores list for their primary task
        break;
      case 'USER':
        roleDashboardLink = { to: '/stores', text: 'View Stores' };
        // Normal users already have the /stores link as part of standard nav
        break;
      default:
        break;
    }
  }

  // Common links available to all authenticated users
  const commonUserLinks = [
    { to: '/change-password', text: 'Change Password' }
  ];

  return (
    <header className="w-full border-b bg-white sticky top-0 z-10">
      <div className="app-container flex items-center justify-between py-4">
        {/* Logo and Title */}
        <div className="flex items-center gap-2">
          {/* Using primary color as indigo-600 for visibility, adjust 'primary' as needed */}
          <div className="w-8 h-8 rounded-md bg-indigo-600 flex items-center justify-center text-white font-bold text-sm">R</div>
          <h1 className="text-lg font-semibold text-gray-900">Rating Platform</h1>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/docs">API Docs</NavLink>
          
          {/* Authenticated/Role-Based Links */}
          {user ? (
            <>
              {roleDashboardLink && <NavLink to={roleDashboardLink.to}>{roleDashboardLink.text}</NavLink>}
              {roleSpecificLinks.map(link => (
                <NavLink key={link.to} to={link.to}>{link.text}</NavLink>
              ))}
              
              {user.role === 'USER' && <NavLink to="/stores">Stores</NavLink>}
              
              <NavLink to="/change-password">Change Password</NavLink>

              <div className="flex items-center gap-3 ml-2">
                <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs font-medium">
                  {user.name || user.email} ({user.role})
                </span>
                <button 
                  onClick={logout} 
                  className="px-3 py-1 rounded border border-red-400 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            // Unauthenticated Links
            <>
              <NavLink to="/stores">Stores</NavLink>
              <NavLink to="/signup">Sign up</NavLink>
              <NavLink to="/login">Login</NavLink>
            </>
          )}
        </nav>

        {/* Mobile Menu */}
        <div className="md:hidden relative">
          <button 
            onClick={() => setOpen(!open)} 
            className="p-2 border rounded text-gray-700 hover:bg-gray-50"
          >
            {open ? 'Close' : 'Menu'}
          </button>
          
          {open && (
            // Dropdown menu content
            <div 
              className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-xl p-3 z-20 space-y-2"
              // Optional: Add an overlay to close the menu when clicking outside
              onBlur={() => setTimeout(() => setOpen(false), 100)} // Delay for click actions
              tabIndex={-1}
            >
              <Link className="block py-1 text-gray-700 hover:text-indigo-600" to="/" onClick={()=>setOpen(false)}>Home</Link>
              <Link className="block py-1 text-gray-700 hover:text-indigo-600" to="/docs" onClick={()=>setOpen(false)}>API Docs</Link>
              <hr className="my-1"/>

              {user ? (
                // Authenticated Mobile Links
                <>
                  <p className="px-1 text-xs text-gray-500 border-b pb-1">Logged in as: {user.role}</p>
                  
                  {roleDashboardLink && (
                    <Link className="block py-1 text-indigo-600 font-medium" to={roleDashboardLink.to} onClick={()=>setOpen(false)}>
                      {roleDashboardLink.text}
                    </Link>
                  )}
                  {roleSpecificLinks.map(link => (
                    <Link key={link.to} className="block py-1 text-gray-700 hover:text-indigo-600" to={link.to} onClick={()=>setOpen(false)}>
                      {link.text}
                    </Link>
                  ))}

                  {user.role === 'USER' && <Link className="block py-1 text-gray-700 hover:text-indigo-600" to="/stores" onClick={()=>setOpen(false)}>Stores</Link>}
                  
                  {commonUserLinks.map(link => (
                    <Link key={link.to} className="block py-1 text-gray-700 hover:text-indigo-600" to={link.to} onClick={()=>setOpen(false)}>
                      {link.text}
                    </Link>
                  ))}

                  <button 
                    className="w-full text-left py-1 mt-2 text-red-600 hover:bg-red-50 rounded" 
                    onClick={()=>{ logout(); setOpen(false); }}
                  >
                    Logout
                  </button>
                </>
              ) : (
                // Unauthenticated Mobile Links
                <>
                  <Link className="block py-1 text-gray-700 hover:text-indigo-600" to="/stores" onClick={()=>setOpen(false)}>Stores</Link>
                  <Link className="block py-1 font-medium text-indigo-600" to="/login" onClick={()=>setOpen(false)}>Login</Link>
                  <Link className="block py-1 text-gray-700 hover:text-indigo-600" to="/signup" onClick={()=>setOpen(false)}>Sign up</Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}