// src/pages/ChangePassword.jsx
import React, { useState } from 'react';
import api from '../lib/api';
import { auth } from '../lib/auth';

export default function ChangePassword() {
  const [form, setForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [generalErrors, setGeneralErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const validate = () => {
    const fe = {};
    const ge = [];

    if (!form.oldPassword) {
      fe.oldPassword = 'Please enter your current password';
      ge.push('oldPassword is required');
    }

    if (!form.newPassword) {
      fe.newPassword = 'Please enter a new password';
      ge.push('newPassword is required');
    } else {
      if (form.newPassword.length < 8 || form.newPassword.length > 16) {
        fe.newPassword = 'New password must be 8–16 characters';
        ge.push('New password must be 8–16 characters');
      }
      if (!/[A-Z]/.test(form.newPassword)) {
        fe.newPassword = (fe.newPassword ? fe.newPassword + ' ' : '') + 'Must include an uppercase letter';
        ge.push('New password must include an uppercase letter');
      }
      if (!/[!@#$%^&*(),.?":{}|<>_\-]/.test(form.newPassword)) {
        fe.newPassword = (fe.newPassword ? fe.newPassword + ' ' : '') + 'Must include a special character';
        ge.push('New password must include a special character');
      }
    }

    if (form.confirmNewPassword !== form.newPassword) {
      fe.confirmNewPassword = 'Passwords do not match';
      ge.push('Confirm password does not match new password');
    }

    return { fe, ge };
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setGeneralErrors([]);
    setSuccessMsg('');

    const { fe, ge } = validate();
    if (ge.length) {
      setFieldErrors(fe);
      setGeneralErrors(ge);
      return;
    }

    setLoading(true);
    try {
      // call API: expects { oldPassword, newPassword }
      const payload = {
        oldPassword: form.oldPassword,
        newPassword: form.newPassword,
      };

      const { ok, status, data } = await api.post('/api/auth/change-password', payload);

      // If api.js handles 401/403 it will redirect to login
      if (ok) {
        setSuccessMsg('Password updated successfully. Please login again.');
        // optionally force user to re-login by clearing token after a short delay
        setTimeout(() => {
          auth.clear();
          window.location.href = '/login';
        }, 1400);
        return;
      }

      // handle validation errors from server (express-validator)
      if (status === 422 && data && Array.isArray(data.errors)) {
        const servFieldErrors = {};
        const servMsgs = data.errors.map((er) => {
          if (er.param) servFieldErrors[er.param] = er.msg;
          return er.msg;
        });
        setFieldErrors(servFieldErrors);
        setGeneralErrors(servMsgs);
        return;
      }

      // other server errors
      if (data && data.message) {
        setGeneralErrors([data.message]);
      } else {
        setGeneralErrors(['Failed to change password.']);
      }
    } catch (err) {
      setGeneralErrors([err.message || 'Network error']);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app-container py-8">
      <div className="max-w-lg mx-auto p-6 border rounded bg-white shadow-sm">
        <h2 className="text-2xl font-semibold mb-4">Change Password</h2>

        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Current password</label>
            <input
              type="password"
              value={form.oldPassword}
              onChange={(e) => setForm({ ...form, oldPassword: e.target.value })}
              className={`w-full p-2 border rounded ${fieldErrors.oldPassword ? 'border-red-500' : ''}`}
            />
            {fieldErrors.oldPassword && <div className="text-xs text-red-600 mt-1">{fieldErrors.oldPassword}</div>}
          </div>

          <div>
            <label className="block text-sm mb-1">New password</label>
            <input
              type="password"
              value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              className={`w-full p-2 border rounded ${fieldErrors.newPassword ? 'border-red-500' : ''}`}
            />
            <div className="text-xs text-gray-500 mt-1">
              Password must be 8–16 characters and include at least one uppercase letter and one special character.
            </div>
            {fieldErrors.newPassword && <div className="text-xs text-red-600 mt-1">{fieldErrors.newPassword}</div>}
          </div>

          <div>
            <label className="block text-sm mb-1">Confirm new password</label>
            <input
              type="password"
              value={form.confirmNewPassword}
              onChange={(e) => setForm({ ...form, confirmNewPassword: e.target.value })}
              className={`w-full p-2 border rounded ${fieldErrors.confirmNewPassword ? 'border-red-500' : ''}`}
            />
            {fieldErrors.confirmNewPassword && <div className="text-xs text-red-600 mt-1">{fieldErrors.confirmNewPassword}</div>}
          </div>

          {generalErrors.length > 0 && (
            <div className="text-red-600 text-sm">
              {generalErrors.map((m, i) => <div key={i}>• {m}</div>)}
            </div>
          )}

          {successMsg && (
            <div className="text-green-700 text-sm">
              {successMsg}
            </div>
          )}

          <div className="pt-2">
            <button type="submit" disabled={loading} className="px-4 py-2 rounded bg-primary text-white">
              {loading ? 'Updating...' : 'Update password'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
