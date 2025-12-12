import React, { useState } from 'react';
import api from '../lib/api';
import { useNavigate, Link } from 'react-router-dom';
import { auth } from '../lib/auth';
// Import the eye icons from react-icons/fa (Font Awesome)
import { FaEye, FaEyeSlash } from 'react-icons/fa';

export default function Login(){
  const [form, setForm] = useState({ email: '', password: '' });
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false); // State for password visibility
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault(); 
    setErr(null);
    setLoading(true);

    // Basic client-side validation check
    if (!form.email || !form.password) {
      setErr('Please enter both email and password.');
      setLoading(false);
      return;
    }

    const { ok, data } = await api.post('/api/auth/login', form);
    
    // inside Login.jsx after response data is returned
if (ok) {
  // normalize role to uppercase so role comparisons are consistent
  const user = { ...data.user, role: String(data.user.role || 'USER').toUpperCase() };
  auth.setToken(data.token);
  auth.setUser(user);
  // route based on role
  if (user.role === 'ADMIN') navigate('/admin');
  else if (user.role === 'OWNER') navigate('/owner');
  else navigate('/stores');
}
else {
      // Use common error message or specific backend message
      setErr(data?.message || data?.errors?.map(e => e.msg).join(', ') || 'Login failed. Check your credentials.');
    }
    
    setLoading(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  return (
    <main className="app-container py-12">
      <div className="max-w-md mx-auto p-8 rounded-xl shadow-2xl bg-white border border-gray-100">
        
        {/* Title */}
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Welcome Back!</h2>
        
        {/* Error Message */}
        {err && (
          <div className="p-3 mb-4 text-sm text-red-700 bg-red-100 rounded-lg border border-red-300" role="alert">
            {err}
          </div>
        )}

        <form onSubmit={submit} className="space-y-6">
          
          {/* Email Input */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <input 
              id="email" 
              name="email"
              type="email" 
              value={form.email} 
              onChange={handleInputChange} 
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 shadow-sm"
              required
              disabled={loading}
            />
          </div>
          
          {/* Password Input with Toggle */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
              <input 
                id="password" 
                name="password"
                type={showPassword ? 'text' : 'password'} // Toggle type
                value={form.password} 
                onChange={handleInputChange} 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 pr-10 transition duration-150 shadow-sm"
                required
                disabled={loading}
              />
              <button
                type="button" // Important to prevent form submission
                onClick={() => setShowPassword(prev => !prev)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-indigo-600 transition-colors"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                disabled={loading}
              >
                {/* Conditional rendering of the eye icon */}
                {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
              </button>
            </div>
          </div>

          {/* Login Button */}
          <div>
            <button 
              type="submit"
              className="w-full flex justify-center items-center gap-2 px-4 py-2 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150 disabled:bg-indigo-400"
              disabled={loading}
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Logging in...
                </>
              ) : 'Log In'}
            </button>
          </div>
          
          {/* Signup Link */}
          <div className="text-sm text-center pt-2">
            <p className="text-gray-600">
              Don't have an account?{' '}
              <Link to="/signup" className="font-medium text-indigo-600 hover:text-indigo-500">
                Sign up here
              </Link>
            </p>
          </div>
        </form>
      </div>
    </main>
  );
}