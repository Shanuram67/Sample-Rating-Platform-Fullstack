// src/components/Admin/CreateStoreForm.jsx
import React, { useState, useEffect } from 'react';
import api from '../../lib/api';               // <-- fixed path to lib
import StarRating from '../StarRating';       // <-- fixed path to component
import { FaTimes, FaPlus } from 'react-icons/fa';

// Simple spinner (keeps your previous SVG)
const Spinner = ({ size = 'h-5 w-5', color = 'text-white' }) => (
  <svg className={`animate-spin ${size} ${color}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

/**
 * Props:
 * - onClose()
 * - onCreated(store, opts)
 */
export default function CreateStoreForm({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', email: '', address: '', owner_id: '' });
  const [errors, setErrors] = useState({});
  const [general, setGeneral] = useState('');
  const [loading, setLoading] = useState(false);
  const [owners, setOwners] = useState([]);
  const [loadingOwners, setLoadingOwners] = useState(true);

  useEffect(() => {
    // load owners so admin can assign owner (optional)
    (async () => {
      try {
        const { ok, status, data } = await api.get('/api/admin/users?role=OWNER');
        if (ok && Array.isArray(data)) setOwners(data);
        else {
          // if 401/403, the global api may handle; still keep owners empty
          console.warn('Could not load owners:', status, data);
        }
      } catch (err) {
        console.error('Error loading owners:', err);
      } finally {
        setLoadingOwners(false);
      }
    })();
  }, []);

  const validate = () => {
    const fe = {};
    if (!form.name || form.name.trim().length < 3) fe.name = 'Store name required (min 3 chars)';
    if (!form.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) fe.email = 'Invalid email format';
    if (form.address && form.address.length > 400) fe.address = 'Address cannot exceed 400 characters';
    return fe;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setGeneral('');
    const fe = validate();
    if (Object.keys(fe).length) { setErrors(fe); return; }

    setLoading(true);

    // Optimistic Update Setup
    const tempId = `temp-store-${Date.now()}`;
    const optimisticStore = {
      id: tempId,
      name: form.name,
      email: form.email,
      address: form.address,
      avg_rating: null,
      rating_count: 0,
      optimistic: true,
    };
    if (typeof onCreated === 'function') onCreated(optimisticStore);

    try {
      const { ok, status, data } = await api.post('/api/admin/stores', {
        name: form.name.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        owner_id: form.owner_id || null,
      });

      if (ok) {
        // Success: Replace temp item with real data (backend should return storeId or full store)
        const createdStore = (data && data.storeId)
          ? { ...optimisticStore, id: data.storeId, optimistic: false }
          : { ...optimisticStore, optimistic: false, ...((data && data.store) ? data.store : {}) };

        if (typeof onCreated === 'function') onCreated(createdStore, { replaceId: tempId });
        onClose();
      } else {
        // Failure: Remove temp item
        if (typeof onCreated === 'function') onCreated(null, { removeId: tempId });

        if (status === 422 && data && Array.isArray(data.errors)) {
          const servFe = {};
          data.errors.forEach(er => { if (er.param) servFe[er.param] = er.msg; });
          setErrors(servFe);
          setGeneral('Validation failed on server.');
        } else {
          setGeneral((data && data.message) ? data.message : 'Failed to create store.');
        }
      }
    } catch (err) {
      if (typeof onCreated === 'function') onCreated(null, { removeId: tempId });
      setGeneral(err.message || 'Network error.');
    } finally {
      setLoading(false);
    }
  };

  // Input Field Helper
  const FormInput = ({ label, id, isTextarea = false, isSelect = false, ...props }) => (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>

      {isTextarea ? (
        <textarea
          id={id}
          name={id}
          value={form[id] || ''}
          onChange={e => setForm({ ...form, [id]: e.target.value })}
          rows={2}
          className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 ${errors[id] ? 'border-red-500' : 'border-gray-300'}`}
          {...props}
        />
      ) : isSelect ? (
        <select
          id={id}
          name={id}
          value={form[id] || ''}
          onChange={e => setForm({ ...form, [id]: e.target.value })}
          className="w-full px-3 py-2 border rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white border-gray-300"
          {...props}
        >
          <option value="">-- no owner --</option>
          {loadingOwners ? (
            <option disabled>Loading owners...</option>
          ) : owners.length === 0 ? (
            <option disabled>No Store Owners found</option>
          ) : (
            owners.map(o => <option key={o.id} value={o.id}>{o.name} ({o.email})</option>)
          )}
        </select>
      ) : (
        <input
          id={id}
          name={id}
          value={form[id] || ''}
          onChange={e => setForm({ ...form, [id]: e.target.value })}
          className={`w-full px-3 py-2 border rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 ${errors[id] ? 'border-red-500' : 'border-gray-300'}`}
          {...props}
        />
      )}

      {errors[id] && <div className="text-xs text-red-600 mt-1 font-medium">{errors[id]}</div>}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose}></div>

      {/* Modal Content */}
      <div className="relative bg-white w-full max-w-lg rounded-xl shadow-2xl p-6 z-10 transform transition-all duration-300 scale-100 opacity-100">
        <div className="flex justify-between items-center border-b pb-3 mb-4">
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <FaPlus className="text-indigo-600 text-lg" /> Create New Store
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 transition-colors">
            <FaTimes size={20} />
          </button>
        </div>

        {general && (
          <div className="p-3 mb-4 text-sm text-red-700 bg-red-100 rounded-lg border border-red-300">
            {general}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <FormInput label="Store Name" id="name" required />
          <FormInput label="Email" id="email" type="email" required />
          <FormInput label="Address" id="address" isTextarea rows={2} />

          <FormInput
            label="Owner (Optional)"
            id="owner_id"
            isSelect
            disabled={loadingOwners || loading}
          />

          <div className="flex gap-3 justify-end pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-colors shadow-sm"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-md disabled:bg-indigo-400"
            >
              {loading && <Spinner />}
              {loading ? 'Creating...' : 'Create Store'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
