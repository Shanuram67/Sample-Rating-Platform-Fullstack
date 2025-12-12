// src/pages/AdminDashboard.jsx
import React, { useEffect, useState } from 'react';
import api from '../lib/api';
import CreateUserForm from '../components/Admin/CreateUserForm';
import CreateStoreForm from '../components/Admin/CreateStoreForm';
import StarRating from '../components/StarRating';
import StatCard from '../components/StatCard';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');

  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);

  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingStores, setLoadingStores] = useState(false);

  const [showCreateUser, setShowCreateUser] = useState(false);
  const [showCreateStore, setShowCreateStore] = useState(false);

  // Load top-level stats
  const loadStats = async () => {
    try {
      const { ok, data } = await api.get('/api/admin/dashboard');
      if (ok) setStats(data);
    } catch (err) {
      console.error('loadStats error', err);
    }
  };

  const loadUsers = async () => {
    setLoadingUsers(true);
    try {
      const qs = new URLSearchParams();
      if (filters.name) qs.set('name', filters.name);
      if (filters.email) qs.set('email', filters.email);
      if (filters.address) qs.set('address', filters.address);
      if (filters.role) qs.set('role', filters.role);
      qs.set('sortBy', sortBy);
      qs.set('sortOrder', order);

      const { ok, data } = await api.get('/api/admin/users?' + qs.toString());
      if (ok && Array.isArray(data)) setUsers(data);
      else setUsers([]);
    } catch (err) {
      console.error('loadUsers error', err);
      setUsers([]);
    } finally {
      setLoadingUsers(false);
    }
  };

  const loadStores = async () => {
    setLoadingStores(true);
    try {
      const qs = new URLSearchParams();
      if (filters.name) qs.set('name', filters.name);
      if (filters.address) qs.set('address', filters.address);
      qs.set('sortBy', sortBy);
      qs.set('sortOrder', order);

      const { ok, data } = await api.get('/api/admin/stores?' + qs.toString());
      if (ok && Array.isArray(data)) setStores(data);
      else setStores([]);
    } catch (err) {
      console.error('loadStores error', err);
      setStores([]);
    } finally {
      setLoadingStores(false);
    }
  };

  useEffect(() => {
    loadStats();
    loadUsers();
    loadStores();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortBy, order]);

  // Optimistic callbacks for CreateUserForm
  const handleUserCreated = (user, opts) => {
    // 1) optimistic insert: user provided, no opts
    if (user && !opts) {
      setUsers(prev => [user, ...prev]);
      return;
    }
    // 2) replace optimistic id with real item
    if (user && opts?.replaceId) {
      setUsers(prev => prev.map(u => (u.id === opts.replaceId ? user : u)));
      return;
    }
    // 3) rollback: remove optimistic item
    if (!user && opts?.removeId) {
      setUsers(prev => prev.filter(u => u.id !== opts.removeId));
    }
  };

  // Optimistic callbacks for CreateStoreForm
  const handleStoreCreated = (store, opts) => {
    if (store && !opts) {
      setStores(prev => [store, ...prev]);
      return;
    }
    if (store && opts?.replaceId) {
      setStores(prev => prev.map(s => (s.id === opts.replaceId ? store : s)));
      return;
    }
    if (!store && opts?.removeId) {
      setStores(prev => prev.filter(s => s.id !== opts.removeId));
    }
  };

  // Small helper to refresh everything
  const refreshAll = async () => {
    await Promise.all([loadStats(), loadUsers(), loadStores()]);
  };

  return (
    <main className="app-container py-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold">Admin Dashboard</h2>
        <div className="flex gap-2">
          <button onClick={() => setShowCreateUser(true)} className="px-3 py-2 rounded bg-primary text-white">Create User</button>
          <button onClick={() => setShowCreateStore(true)} className="px-3 py-2 rounded border">Create Store</button>
          <button onClick={refreshAll} className="px-3 py-2 rounded border">Refresh</button>
        </div>
      </div>

      <div className="grid grid-cols-1 mdlg:grid-cols-3 gap-4 mb-6">
        <StatCard title="Total Users" value={stats?.total_users ?? '-'} />
        <StatCard title="Total Stores" value={stats?.total_stores ?? '-'} />
        <StatCard title="Total Ratings" value={stats?.total_ratings ?? '-'} />
      </div>

      <div className="mb-6 border rounded p-4 bg-white">
        <h3 className="font-semibold mb-3">Filters</h3>
        <div className="flex flex-wrap gap-2 items-center">
          <input placeholder="Name" value={filters.name} onChange={e => setFilters({...filters, name: e.target.value})} className="p-2 border rounded" />
          <input placeholder="Email" value={filters.email} onChange={e => setFilters({...filters, email: e.target.value})} className="p-2 border rounded" />
          <input placeholder="Address" value={filters.address} onChange={e => setFilters({...filters, address: e.target.value})} className="p-2 border rounded" />
          <select value={filters.role} onChange={e => setFilters({...filters, role: e.target.value})} className="p-2 border rounded">
            <option value="">Any role</option>
            <option value="ADMIN">ADMIN</option>
            <option value="OWNER">OWNER</option>
            <option value="USER">USER</option>
          </select>
          <button onClick={() => { loadUsers(); loadStores(); }} className="px-3 py-2 border rounded">Apply</button>
        </div>
      </div>

      <section className="mb-8">
        <h3 className="text-lg font-semibold mb-3">Users {loadingUsers && '(loading...)'}</h3>
        <div className="overflow-auto border rounded bg-white">
          <table className="min-w-full text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Address</th>
                <th className="p-3">Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className={`border-t ${u.optimistic ? 'opacity-70' : ''}`}>
                  <td className="p-3">{u.name}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3">{u.address}</td>
                  <td className="p-3">{String(u.role || '').toUpperCase()}</td>
                </tr>
              ))}
              {users.length === 0 && !loadingUsers && (
                <tr><td className="p-4 text-sm text-gray-500" colSpan={4}>No users found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold">Stores {loadingStores && '(loading...)'}</h3>
          <div className="text-sm text-gray-500">Showing {stores.length} stores</div>
        </div>

        <div className="grid grid-cols-1 mdlg:grid-cols-2 lg:grid-cols-3 gap-4">
          {stores.map(s => (
            <div key={s.id} className={`p-4 border rounded bg-white ${s.optimistic ? 'opacity-70' : ''}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="text-lg font-semibold">{s.name}</div>
                  <div className="text-sm text-gray-600">{s.address}</div>
                  {s.email && <div className="text-xs text-gray-500">{s.email}</div>}
                </div>

                <div className="text-right">
                  <StarRating value={(s.avg_rating ?? s.overall_rating ?? 0)} size="md" />
                  <div className="text-sm text-gray-500 mt-1">{(s.rating_count ?? 0)} ratings</div>
                </div>
              </div>
            </div>
          ))}

          {stores.length === 0 && !loadingStores && (
            <div className="p-4 text-sm text-gray-500 col-span-full">No stores found.</div>
          )}
        </div>
      </section>

      {/* Modals */}
      {showCreateUser && (
        <CreateUserForm
          onClose={() => setShowCreateUser(false)}
          onCreated={handleUserCreated}
        />
      )}

      {showCreateStore && (
        <CreateStoreForm
          onClose={() => setShowCreateStore(false)}
          onCreated={handleStoreCreated}
        />
      )}
    </main>
  );
}
