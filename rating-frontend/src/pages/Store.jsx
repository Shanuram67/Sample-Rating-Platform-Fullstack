// src/pages/Stores.jsx
import React, { useEffect, useState, useCallback } from 'react';
import api from '../lib/api'; 
import StoreCard from '../components/StoreCard';
import { FaSearch, FaArrowUp, FaArrowDown } from 'react-icons/fa'; 

// Helper component for loading spinner
const Spinner = () => (
    <svg className="animate-spin h-5 w-5 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const demoStores = [
    { id: 'demo-1', name: 'Demo Corner Shop', address: 'Market Road, Village', email: 'demo1@shop.com', avg_rating: 4.2, rating_count: 12, user_rating: null },
    { id: 'demo-2', name: 'Green Grocery', address: 'Station Street', email: 'demo2@shop.com', avg_rating: 3.8, rating_count: 7, user_rating: 4 },
    { id: 'demo-3', name: 'Bakery Delight', address: 'Main Bazaar', email: 'demo3@shop.com', avg_rating: 4.6, rating_count: 25, user_rating: null },
];

export default function Stores() {
  // Use a simulated loading and filtering mechanism with local data
  const [stores, setStores] = useState(demoStores);
  const [q, setQ] = useState({ name: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [debouncedQ, setDebouncedQ] = useState(q);
// inside StoreCard component

// small helper to detect demo/local IDs
const isDemoStore = (id) => {
  if (id == null) return true;
  // numeric IDs (numbers or numeric strings) are considered real
  if (typeof id === 'number') return false;
  if (/^\d+$/.test(String(id))) return false;
  // otherwise treat as demo/local
  return String(id).startsWith('demo-') || true;
};

const submitRating = async () => {
  setLoading(true);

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

  // Save existing values to rollback if needed
  const prevUserRating = store.user_rating;
  const prevAvg = store.avg_rating;
  const prevCount = store.rating_count;

  // Optimistic local update:
  let newAvg = prevAvg;
  let newCount = prevCount;
  if (prevUserRating == null) {
    newCount = (Number(prevCount) || 0) + 1;
    newAvg = prevAvg != null ? ((Number(prevAvg) * (newCount - 1) + n) / newCount) : n;
  } else {
    newAvg = prevAvg != null ? ((Number(prevAvg) * prevCount - prevUserRating + n) / prevCount) : n;
  }

  optimisticSet({ user_rating: n, avg_rating: Number(newAvg.toFixed(2)), rating_count: Number(newCount) });

  // If this is a demo/local store, do NOT call backend — just notify user and keep local change
  if (isDemoStore(store.id)) {
    toast.info('Demo mode — rating saved locally (backend).');
    setLoading(false);
    return;
  }

  // Real store: call API (ensure numeric id)
  try {
    const storeIdNum = Number(store.id);
    const { ok, status, data } = await api.post(`/api/stores/${storeIdNum}/rating`, { rating: n });

    if (ok) {
      toast.success('Rating saved');
      if (typeof refresh === 'function') refresh();
    } else {
      // rollback optimistic update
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
  if (!store.user_rating) return toast.info('You have no rating for this store.');
  if (!window.confirm('Remove your rating for this store?')) return;

  setLoading(true);

  const prevUserRating = store.user_rating;
  const prevAvg = store.avg_rating;
  const prevCount = store.rating_count;
  let newCount = (Number(prevCount) || 0) - 1;
  newCount = newCount < 0 ? 0 : newCount;
  let newAvg = null;
  if (newCount === 0) newAvg = null;
  else {
    newAvg = prevAvg != null ? ((Number(prevAvg) * prevCount - prevUserRating) / newCount) : null;
  }

  optimisticSet({ user_rating: null, avg_rating: newAvg != null ? Number(newAvg.toFixed(2)) : null, rating_count: newCount });

  // Demo/local store -> don't call API
  if (isDemoStore(store.id)) {
    toast.info('Demo mode — rating removed locally (no backend).');
    setLoading(false);
    return;
  }

  try {
    const storeIdNum = Number(store.id);
    const { ok, status, data } = await api.delete(`/api/stores/${storeIdNum}/rating`);
    if (ok) {
      toast.success('Rating removed');
      if (typeof refresh === 'function') refresh();
    } else {
      // rollback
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

  // --- DEMO-ONLY LOAD FUNCTION ---
  const load = useCallback(() => {
    setLoading(true);
    setError('');
    
    // Simulate network delay
    setTimeout(() => {
      let filteredStores = demoStores.filter(store => {
        const nameMatch = store.name.toLowerCase().includes(debouncedQ.name.toLowerCase());
        const addressMatch = store.address.toLowerCase().includes(debouncedQ.address.toLowerCase());
        return nameMatch && addressMatch;
      });

      // Simple local sort implementation for the demo
      filteredStores.sort((a, b) => {
        const aVal = a[sortBy] ?? '';
        const bVal = b[sortBy] ?? '';
        
        let comparison = 0;
        if (typeof aVal === 'number' && typeof bVal === 'number') {
            comparison = aVal - bVal;
        } else if (aVal > bVal) {
            comparison = 1;
        } else if (aVal < bVal) {
            comparison = -1;
        }

        return order === 'ASC' ? comparison : comparison * -1;
      });

      setStores(filteredStores);
      setLoading(false);
    }, 300); // 300ms simulated delay

  }, [debouncedQ, sortBy, order]);

  // 1. Debouncing Effect
  useEffect(() => {
    if (q === null) return;
    const handler = setTimeout(() => {
      setDebouncedQ(q);
    }, 300); // Shorter debounce for demo responsiveness
    return () => {
      clearTimeout(handler);
    };
  }, [q]);

  // 2. Data Loading Effect: Triggers when debouncedQ, sortBy, or order changes
  useEffect(() => { 
    load(); 
  }, [load]); 

  // Handler for form submission
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setDebouncedQ(q); // Force immediate search on button click
  };
  
  // Helper to get sort icon
  const getSortIcon = () => {
    if (order === 'ASC') {
      return <FaArrowUp className="ml-2 h-4 w-4" />;
    }
    return <FaArrowDown className="ml-2 h-4 w-4" />;
  };


  return (
    <main className="app-container py-10">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Explore Registered Stores</h2>

      {/* --- Search, Filter & Sort Bar --- */}
      <form onSubmit={handleSearchSubmit} className="mb-8 p-4 bg-white rounded-xl shadow-lg border border-gray-100 flex flex-wrap gap-4 items-center">
        
        {/* Search Inputs */}
        <div className="flex flex-col sm:flex-row gap-4 flex-grow">
            <input 
                type="text"
                placeholder="Search by Store Name" 
                value={q.name} 
                onChange={e => setQ({ ...q, name: e.target.value })} 
                className="p-2.5 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 w-full sm:flex-1 shadow-sm transition-colors"
                disabled={loading}
            />
            <input 
                type="text"
                placeholder="Search by Address" 
                value={q.address} 
                onChange={e => setQ({ ...q, address: e.target.value })} 
                className="p-2.5 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 w-full sm:flex-1 shadow-sm transition-colors"
                disabled={loading}
            />
        </div>
        
        {/* Search Button (Mostly for mobile or users who expect an explicit button) */}
        <button 
          type="submit"
          className="px-5 py-2.5 bg-indigo-600 text-white font-medium rounded-lg shadow-md hover:bg-indigo-700 transition duration-150 flex items-center justify-center disabled:bg-indigo-400"
          disabled={loading}
        >
          <FaSearch className="h-4 w-4 mr-2" />
          Search
        </button>

        {/* Sorting Controls */}
        <div className="flex items-center gap-2 ml-auto">
          <label htmlFor="sort-select" className="text-sm font-medium text-gray-700 hidden sm:block">Sort By:</label>
          <select 
            id="sort-select"
            value={sortBy} 
            onChange={e => setSortBy(e.target.value)} 
            className="p-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-sm bg-white"
            disabled={loading}
          >
            <option value="name">Name</option>
            <option value="address">Address</option>
            <option value="avg_rating">Rating</option> 
          </select>
          
          <button 
            type="button"
            onClick={() => setOrder(order === 'ASC' ? 'DESC' : 'ASC')} 
            className="px-3 py-2 border border-gray-300 text-gray-700 rounded-lg bg-gray-50 hover:bg-gray-100 transition duration-150 text-sm font-medium flex items-center disabled:opacity-50"
            disabled={loading}
          >
            {getSortIcon()}
            {order}
          </button>
        </div>
      </form>

      {/* --- Status Messages --- */}
      {error && (
        <div className="p-4 mb-4 text-sm text-red-700 bg-red-100 rounded-lg border border-red-300" role="alert">
          **Error:** {error}
        </div>
      )}
      
      {/* --- Store Listings --- */}
      {loading ? (
        <div className="flex justify-center items-center py-12 text-lg text-indigo-600">
          <Spinner />
          <span className="ml-3">Loading stores...</span>
        </div>
      ) : (
        <>
          {/* Mapping area using the robust filter/map logic */}
          {stores.filter(Boolean).length === 0 && !error ? (
            <div className="p-10 text-center bg-gray-50 rounded-xl border border-gray-200 text-gray-600">
              No demo stores found matching your search criteria.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {stores
                .map((s, idx) => {
                  // Defensive logging (optional, but good practice for debugging unexpected falsy elements)
                  if (!s) {
                    console.warn(`stores[${idx}] is falsy`, stores);
                  }
                  return s; 
                })
                .filter(Boolean) // Remove undefined/null/false elements
                .map(s => (
                  <StoreCard key={s.id ?? `store-${Math.random()}`} store={s ?? {}} refresh={load} />
                ))
              }
            </div>
          )}
        </>
      )}
    </main>
  );
}