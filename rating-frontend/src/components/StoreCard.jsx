// src/components/StoreCard.jsx
import React, { useEffect, useState } from 'react';
import api from '../lib/api';
import StarRating from './StarRating';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

/**
 * StoreCard
 * Props:
 *  - store: { id, name, address, email, avg_rating, rating_count, user_rating }
 *  - refresh: optional function to reload parent list
 *
 * Behavior:
 *  - If store.id is non-numeric (eg "demo-1"), treat as demo/local and DO NOT call backend.
 *  - If store.id is numeric (or numeric-string), call backend endpoints:
 *      POST /api/stores/:storeId/rating
 *      DELETE /api/stores/:storeId/rating
 */
export default function StoreCard({ store: initialStore = {}, refresh }) {
  const navigate = useNavigate();

  // Defensive safe defaults
  const safeInitial = {
    id: initialStore.id ?? null,
    name: initialStore.name ?? 'Untitled Store',
    address: initialStore.address ?? '',
    email: initialStore.email ?? '',
    avg_rating: initialStore.avg_rating ?? null,
    rating_count: initialStore.rating_count ?? 0,
    user_rating: initialStore.user_rating ?? null,
  };

  const [store, setStore] = useState(safeInitial);
  const [selected, setSelected] = useState(safeInitial.user_rating ?? '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!initialStore || Object.keys(initialStore).length === 0) {
      console.warn('StoreCard received empty store prop.', initialStore);
    }
    const u = {
      id: initialStore?.id ?? null,
      name: initialStore?.name ?? 'Untitled Store',
      address: initialStore?.address ?? '',
      email: initialStore?.email ?? '',
      avg_rating: initialStore?.avg_rating ?? null,
      rating_count: initialStore?.rating_count ?? 0,
      user_rating: initialStore?.user_rating ?? null,
    };
    setStore(u);
    setSelected(u.user_rating ?? '');
  }, [initialStore]);

  const optimisticSet = (patch) => setStore(prev => ({ ...prev, ...patch }));

  const isDemoId = (id) => {
    if (id == null) return true;
    // numeric or numeric-string -> not demo
    if (typeof id === 'number') return false;
    if (/^\d+$/.test(String(id))) return false;
    // anything else treat as demo / local-only
    return true;
  };

  const handleApiError = (status, data) => {
    if (status === 401) {
      toast.error('Please log in to submit a rating.');
    } else if (status === 403) {
      toast.error('You are not allowed to perform this action.');
    } else {
      toast.error(data?.message || 'Request failed.');
    }
  };

  const submitRating = async () => {
    setLoading(true);
    // validation
    if (!selected) {
      toast.error('Please select a rating (1–5).');
      setLoading(false);
      return;
    }
    const n = Number(selected);
    if (!Number.isInteger(n) || n < 1 || n > 5) {
      toast.error('Rating must be an integer between 1 and 5.');
      setLoading(false);
      return;
    }

    const prevUserRating = store.user_rating;
    const prevAvg = store.avg_rating;
    const prevCount = store.rating_count;

    // optimistic local update (approximate)
    let newAvg = prevAvg;
    let newCount = prevCount;
    if (prevUserRating == null) {
      newCount = (Number(prevCount) || 0) + 1;
      newAvg = prevAvg != null ? ((Number(prevAvg) * (newCount - 1) + n) / newCount) : n;
    } else {
      newAvg = prevAvg != null ? ((Number(prevAvg) * prevCount - prevUserRating + n) / prevCount) : n;
    }

    optimisticSet({ user_rating: n, avg_rating: Number(newAvg?.toFixed?.(2) ?? newAvg), rating_count: Number(newCount) });

    // If demo store, do not call backend — inform user and keep local change
    if (isDemoId(store.id)) {
      toast.info('Demo mode — rating saved locally (backend call).');
      setLoading(false);
      return;
    }

    // Real store -> call API (use numeric id)
    try {
      const idNum = Number(store.id);
      console.debug('Calling API: POST /api/stores/' + idNum + '/rating', { rating: n });
      const { ok, status, data } = await api.post(`/api/stores/${idNum}/rating`, { rating: n });
      if (ok) {
        toast.success('Rating saved');
        if (typeof refresh === 'function') refresh();
      } else {
        optimisticSet({ user_rating: prevUserRating, avg_rating: prevAvg, rating_count: prevCount });
        handleApiError(status, data);
      }
    } catch (err) {
      optimisticSet({ user_rating: prevUserRating, avg_rating: prevAvg, rating_count: prevCount });
      toast.error(err.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  const removeRating = async () => {
    if (!store.user_rating) {
      toast.info('You have no rating for this store.');
      return;
    }
    if (!window.confirm('Remove your rating for this store?')) return;

    setLoading(true);
    const prevUserRating = store.user_rating;
    const prevAvg = store.avg_rating;
    const prevCount = store.rating_count;
    let newCount = (Number(prevCount) || 0) - 1;
    newCount = Math.max(0, newCount);
    let newAvg = null;
    if (newCount === 0) newAvg = null;
    else newAvg = prevAvg != null ? ((Number(prevAvg) * prevCount - prevUserRating) / newCount) : null;

    optimisticSet({ user_rating: null, avg_rating: newAvg != null ? Number(newAvg.toFixed(2)) : null, rating_count: newCount });

    if (isDemoId(store.id)) {
      toast.info('Demo mode — rating removed locally ( backend call).');
      setLoading(false);
      return;
    }

    try {
      const idNum = Number(store.id);
      console.debug('Calling API: DELETE /api/stores/' + idNum + '/rating');
      const { ok, status, data } = await api.delete(`/api/stores/${idNum}/rating`);
      if (ok) {
        toast.success('Rating removed');
        if (typeof refresh === 'function') refresh();
      } else {
        optimisticSet({ user_rating: prevUserRating, avg_rating: prevAvg, rating_count: prevCount });
        handleApiError(status, data);
      }
    } catch (err) {
      optimisticSet({ user_rating: prevUserRating, avg_rating: prevAvg, rating_count: prevCount });
      toast.error(err.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  // Render skeleton if no store.id
  if (!store.id) {
    return (
      <div className="p-4 bg-white rounded-lg shadow-sm border opacity-80">
        <div className="text-lg font-semibold text-gray-600">{store.name}</div>
        <div className="text-sm text-gray-500 mt-1">{store.address}</div>
        <div className="mt-4 text-sm text-gray-500">No store data available.</div>
      </div>
    );
  }

  return (
    <div className="p-4 bg-white rounded-lg shadow-sm border">
      <div className="flex items-start justify-between">
        <div className="flex-1 pr-3">
          <div className="text-lg font-semibold text-gray-800">{store.name}</div>
          <div className="text-sm text-gray-600 mt-1">{store.address}</div>
          {store.email && <div className="text-xs text-gray-500 mt-1">{store.email}</div>}
        </div>

        <div className="text-right">
          <StarRating value={store.avg_rating ?? 0} size={18} readOnly showCount={store.rating_count ?? 0} />
        </div>
      </div>

      <div className="mt-4 border-t pt-3 flex items-center justify-between gap-3">
        <div>
          <div className="text-sm text-gray-700">Your rating: <span className="font-medium">{store.user_rating ?? 'Not rated'}</span></div>
        </div>

        <div className="flex items-center gap-2">
          <select value={selected} onChange={e => setSelected(e.target.value)} className="p-2 border rounded">
            <option value="">Rate</option>
            {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
          </select>

          <button onClick={submitRating} disabled={loading} className="px-3 py-1 rounded bg-indigo-600 text-white text-sm">
            {loading ? 'Saving...' : (store.user_rating ? 'Update' : 'Save')}
          </button>

          {store.user_rating && (
            <button onClick={removeRating} disabled={loading} className="px-2 py-1 text-sm rounded border text-gray-700 bg-white">
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
