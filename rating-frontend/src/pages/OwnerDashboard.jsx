// src/pages/OwnerDashboard.jsx
import React, { useEffect, useState } from 'react';
import api from '../lib/api';

export default function OwnerDashboard() {
  const [stats, setStats] = useState(null);
  const [ratings, setRatings] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    setError('');
    try {
      const { ok: ok1, status: s1, data: d1 } = await api.get('/api/owner/my-store/stats');
      if (ok1) setStats(d1); else {
        if (s1 === 404) setError('No store assigned to this owner yet.');
        else setError(d1?.message || 'Failed to load owner stats');
      }

      const { ok: ok2, status: s2, data: d2 } = await api.get('/api/owner/my-store/ratings');
      if (ok2) setRatings(d2);
      else {
        if (!error) setError(d2?.message || 'Failed to load ratings');
      }
    } catch (e) {
      setError(e.message || 'Network error');
    }
  };

  useEffect(()=>{ load(); }, []);

  return (
    <main className="app-container py-8">
      <h2 className="text-2xl font-semibold mb-4">Owner Dashboard</h2>

      {error && <div className="mb-4 text-red-600">{error}</div>}

      <div className="grid grid-cols-1 mdlg:grid-cols-2 gap-4">
        <div className="p-4 border rounded bg-white">
          <h3 className="font-medium">My Store</h3>
          {stats ? (
            <>
              <div className="mt-2 text-lg font-semibold">{stats.name}</div>
              <div className="text-sm text-gray-600">{stats.address}</div>
              <div className="mt-2">Average rating: <strong>{stats.avg_rating !== null && stats.avg_rating !== undefined ? Number(stats.avg_rating).toFixed(2) : 'N/A'}</strong></div>
              <div>Ratings count: {stats.rating_count ?? 0}</div>
            </>
          ) : <div className="mt-2">Loading...</div>}
        </div>

        <div className="p-4 border rounded bg-white">
          <h3 className="font-medium">Users who rated my store</h3>
          <div className="mt-3 space-y-2 max-h-72 overflow-auto">
            {ratings.length === 0 && <div className="text-sm text-gray-500">No ratings yet</div>}
            {ratings.map(r => (
              <div key={r.user_id + '-' + r.rating} className="p-3 border rounded">
                <div className="font-medium">{r.user_name}</div>
                <div className="text-sm text-gray-600">{r.email}</div>
                <div className="text-sm mt-1">Rating: <strong>{r.rating}</strong></div>
                <div className="text-xs text-gray-500 mt-1">{new Date(r.created_at).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
