// src/components/Admin/CreateUserForm.jsx
import React, { useState } from 'react';
import api from '../../lib/api';

/**
 * Props:
 * - onClose(): called to close modal
 * - onCreated(user): called with created user object (optimistic update committed or confirmed)
 */
export default function CreateUserForm({ onClose, onCreated }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    address: '',
    password: '',
    role: 'USER',
  });
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const fe = {};
    if (form.name.trim().length < 20 || form.name.trim().length > 60) {
      fe.name = 'Name must be 20–60 characters.';
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) {
      fe.email = 'Invalid email address.';
    }
    if (form.address && form.address.length > 400) {
      fe.address = 'Address max 400 characters.';
    }
    if (form.password.length < 8 || form.password.length > 16) {
      fe.password = 'Password must be 8–16 characters.';
    } else {
      if (!/[A-Z]/.test(form.password)) {
        fe.password = (fe.password || '') + ' Must include an uppercase letter.';
      }
      if (!/[!@#$%^&*(),.?":{}|<>_\-]/.test(form.password)) {
        fe.password = (fe.password || '') + ' Must include a special character.';
      }
    }
    if (!['ADMIN', 'USER', 'OWNER'].includes(String(form.role).toUpperCase())) {
      fe.role = 'Invalid role';
    }
    return fe;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setGeneral('');
    const fe = validate();
    if (Object.keys(fe).length) {
      setErrors(fe);
      return;
    }

    setLoading(true);

    // optimistic user object (id is temporary)
    const tempId = `temp-${Date.now()}`;
    const optimisticUser = {
      id: tempId,
      name: form.name,
      email: form.email,
      address: form.address,
      role: form.role,
      optimistic: true,
    };

    // notify parent to add optimistic item
    if (typeof onCreated === 'function') onCreated(optimisticUser);

    try {
      const { ok, status, data } = await api.post('/api/admin/users', {
        name: form.name.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        password: form.password,
        role: form.role,
      });

      if (ok) {
        // server returns created id — fetch latest user list on parent or patch item
        // If backend returns full user object, use it. Otherwise parent can refresh.
        const createdUser = data.userId ? { ...optimisticUser, id: data.userId, optimistic: false } : { ...optimisticUser, optimistic: false };
        if (typeof onCreated === 'function') onCreated(createdUser, { replaceId: tempId });
        onClose();
      } else {
        // rollback: parent should remove optimistic item; signal via onCreated with error flag
        if (typeof onCreated === 'function') onCreated(null, { removeId: tempId });
        // handle validation array from backend
        if (status === 422 && data && Array.isArray(data.errors)) {
          const backendFieldErrors = {};
          data.errors.forEach(e => { if (e.param) backendFieldErrors[e.param] = e.msg; });
          setErrors(backendFieldErrors);
        } else {
          setGeneral(data?.message || 'Failed to create user');
        }
      }
    } catch (err) {
      if (typeof onCreated === 'function') onCreated(null, { removeId: tempId });
      setGeneral(err.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>
      <div className="relative bg-white w-full max-w-lg rounded shadow-lg p-6 z-10">
        <h3 className="text-lg font-semibold mb-3">Create User</h3>

        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="block text-sm">Name</label>
            <input value={form.name} onChange={e=>setForm({...form, name: e.target.value})} className={`w-full p-2 border rounded ${errors.name ? 'border-red-500' : ''}`} />
            {errors.name && <div className="text-xs text-red-600 mt-1">{errors.name}</div>}
          </div>

          <div>
            <label className="block text-sm">Email</label>
            <input value={form.email} onChange={e=>setForm({...form, email: e.target.value})} className={`w-full p-2 border rounded ${errors.email ? 'border-red-500' : ''}`} />
            {errors.email && <div className="text-xs text-red-600 mt-1">{errors.email}</div>}
          </div>

          <div>
            <label className="block text-sm">Address</label>
            <textarea value={form.address} onChange={e=>setForm({...form, address: e.target.value})} rows={2} className={`w-full p-2 border rounded ${errors.address ? 'border-red-500' : ''}`} />
            {errors.address && <div className="text-xs text-red-600 mt-1">{errors.address}</div>}
          </div>

          <div>
            <label className="block text-sm">Password</label>
            <input type="password" value={form.password} onChange={e=>setForm({...form, password: e.target.value})} className={`w-full p-2 border rounded ${errors.password ? 'border-red-500' : ''}`} />
            {errors.password && <div className="text-xs text-red-600 mt-1">{errors.password}</div>}
          </div>

          <div>
            <label className="block text-sm">Role</label>
            <select value={form.role} onChange={e=>setForm({...form, role: e.target.value})} className={`w-full p-2 border rounded ${errors.role ? 'border-red-500' : ''}`}>
              <option value="USER">USER</option>
              <option value="OWNER">OWNER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            {errors.role && <div className="text-xs text-red-600 mt-1">{errors.role}</div>}
          </div>

          {general && <div className="text-sm text-red-600">{general}</div>}

          <div className="flex gap-2 justify-end">
            <button type="button" onClick={onClose} className="px-3 py-1 border rounded">Cancel</button>
            <button type="submit" disabled={loading} className="px-4 py-1 rounded bg-primary text-white">{loading ? 'Creating...' : 'Create'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
