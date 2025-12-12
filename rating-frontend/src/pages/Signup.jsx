import React, { useState } from 'react';
import api from '../lib/api';
import { useNavigate, Link } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa'; // Import the eye icons

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [errors, setErrors] = useState([]); // general / server messages
  const [fieldErrors, setFieldErrors] = useState({}); // field-specific messages
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false); // State for password visibility
  const navigate = useNavigate();

  // Unified change handler
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    // Clear the error for the field being typed into
    setFieldErrors(prev => ({ ...prev, [name]: '' })); 
  };

  const validateClient = () => {
    const errs = [];
    const fe = {};
    
    // Name validation
    if (form.name.trim().length < 20 || form.name.trim().length > 60) {
      errs.push('Full name must be between 20 and 60 characters.');
      fe.name = 'Must be 20-60 characters.';
    }

    // Email validation
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) {
      errs.push('Please enter a valid email address.');
      fe.email = 'Invalid email format.';
    }

    // Address validation
    if (form.address.length > 400) {
      errs.push('Address cannot exceed 400 characters.');
      fe.address = 'Cannot exceed 400 characters.';
    }

    // Password validation
    if (form.password.length < 8 || form.password.length > 16) {
      errs.push('Password must be 8-16 characters.');
      fe.password = 'Length must be 8-16 characters.';
    } else {
      if (!/[A-Z]/.test(form.password)) {
        const msg = 'Needs at least one uppercase letter.';
        errs.push(`Password ${msg.toLowerCase()}`);
        fe.password = fe.password ? fe.password + ' / ' + msg : msg;
      }
      if (!/[!@#$%^&*(),.?":{}|<>_\-]/.test(form.password)) {
        const msg = 'Needs at least one special character.';
        errs.push(`Password ${msg.toLowerCase()}`);
        fe.password = fe.password ? fe.password + ' / ' + msg : msg;
      }
    }
    return { errs, fe };
  };

  const submit = async (e) => {
    e.preventDefault();
    setErrors([]);
    setFieldErrors({});

    const { errs, fe } = validateClient();
    if (errs.length) {
      setErrors(['Please correct the errors below before submitting.']);
      setFieldErrors(fe);
      return;
    }

    setLoading(true);
    try {
      const { ok, status, data } = await api.post('/api/auth/signup', {
        name: form.name.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        password: form.password,
      });

      if (ok) {
        // Success (201) — redirect to login
        alert('Registration successful. Please log in.');
        navigate('/login');
        return;
      }

      // Handle server validation errors (422)
      if (status === 422 && data && Array.isArray(data.errors)) {
        const serverFieldErrors = {};
        const serverMessages = data.errors.map(er => {
          if (er.param) serverFieldErrors[er.param] = er.msg;
          return er.msg;
        });
        setFieldErrors(serverFieldErrors);
        // Display a general summary message and individual field errors
        setErrors(['Validation failed on the server.']);
        setLoading(false);
        return;
      }

      // Handle other server-side messages (e.g., 400 - email already registered)
      if (data && data.message) {
        setErrors([data.message]);
      } else {
        setErrors(['Signup failed. Please try again.']);
      }

    } catch (err) {
      console.error('Signup exception', err);
      setErrors(['A network or unexpected error occurred.']);
    } finally {
      setLoading(false);
    }
  };

  // Helper component for input field rendering
  const FormInput = ({ id, label, type = 'text', isPassword = false, rows = 1, ...props }) => (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      
      <div className={isPassword ? 'relative' : ''}>
        {rows > 1 ? (
          <textarea
            id={id}
            name={id}
            rows={rows}
            onChange={handleInputChange}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 shadow-sm ${fieldErrors[id] ? 'border-red-500' : 'border-gray-300'}`}
            {...props}
          />
        ) : (
          <input
            id={id}
            name={id}
            type={isPassword ? (showPassword ? 'text' : 'password') : type}
            onChange={handleInputChange}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 shadow-sm ${fieldErrors[id] ? 'border-red-500' : 'border-gray-300'} ${isPassword ? 'pr-10' : ''}`}
            {...props}
          />
        )}

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(prev => !prev)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-indigo-600 transition-colors"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            disabled={loading}
          >
            {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
          </button>
        )}
      </div>

      {/* Field-specific error message */}
      {fieldErrors[id] && (
        <div className="text-xs text-red-600 mt-1 font-medium">{fieldErrors[id]}</div>
      )}
    </div>
  );

  return (
    <main className="app-container py-12">
      <div className="max-w-xl mx-auto p-8 rounded-xl shadow-2xl bg-white border border-gray-100">
        
        {/* Title */}
        <h2 className="text-3xl font-bold text-gray-800 mb-2 text-center">Create Your Account</h2>
        <p className="text-center text-gray-600 mb-6">Join to start rating stores!</p>
        
        {/* General Error Message Area */}
        {errors.length > 0 && (
          <div className="p-3 mb-4 text-sm text-red-700 bg-red-100 rounded-lg border border-red-300" role="alert">
            {errors.map((err, i) => <div key={i}>{err}</div>)}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4" noValidate>
          
          <FormInput 
            id="name" 
            label="Full Name (Min 20, Max 60 chars)"
            value={form.name}
            required
            disabled={loading}
          />

          <FormInput 
            id="email" 
            label="Email Address"
            type="email"
            value={form.email}
            required
            disabled={loading}
          />

          <FormInput 
            id="address" 
            label="Address (Max 400 chars, Optional)"
            value={form.address}
            rows={2}
            disabled={loading}
          />

          <FormInput 
            id="password" 
            label="Password (8-16 chars, 1 Uppercase, 1 Special Char)"
            value={form.password}
            isPassword={true}
            required
            disabled={loading}
          />

          {/* Submit Button */}
          <div className="pt-4">
            <button 
              type="submit"
              className="w-full flex justify-center items-center gap-2 px-4 py-3 border border-transparent text-base font-medium rounded-lg shadow-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150 disabled:bg-indigo-400"
              disabled={loading}
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating Account...
                </>
              ) : 'Create Account'}
            </button>
          </div>
          
          {/* Login Link */}
          <div className="text-sm text-center pt-2">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
                Log in here
              </Link>
            </p>
          </div>
        </form>
      </div>
    </main>
  );
}