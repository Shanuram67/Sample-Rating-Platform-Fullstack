// src/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { auth } from '../lib/auth';

export default function ProtectedRoute({ role, children }) {
  const user = auth.getUser();
  if (!auth.isLoggedIn()) return <Navigate to="/login" replace />;

  if (role) {
    const allowed = Array.isArray(role) ? role : [role];
    const normalizedAllowed = allowed.map(r => String(r).toUpperCase());
    const userRole = String(user?.role || '').toUpperCase();
    if (!normalizedAllowed.includes(userRole)) {
      return <div className="app-container py-8">Forbidden — not authorized for role: {allowed.join(', ')}</div>;
    }
  }

  return children;
}
