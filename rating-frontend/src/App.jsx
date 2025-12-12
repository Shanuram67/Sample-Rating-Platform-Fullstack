import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Header from './components/Header';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Stores from './pages/Store';
import AdminDashboard from './pages/AdminDashboard';
import OwnerDashboard from './pages/OwnerDashboard';
import ChangePassword from './pages/ChangePassword';

import APIDocs from './pages/APIDocs';
import { auth } from './lib/auth';

export default function App(){
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <Routes>
 
        <Route path="/" element={<Home />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />

        <Route path="/stores" element={
          <ProtectedRoute role={'USER'}>
            <Stores />
          </ProtectedRoute>
        } />
          <Route
  path="/change-password"
  element={
    <ProtectedRoute>
      <ChangePassword />
    </ProtectedRoute>
  }
/>

        <Route path="/owner" element={
          <ProtectedRoute role={'OWNER'}>
            <OwnerDashboard />
          </ProtectedRoute>
        } />

        <Route path="/admin" element={
          <ProtectedRoute role={'ADMIN'}>
            <AdminDashboard />
          </ProtectedRoute>
        } />

        <Route path="/docs" element={<APIDocs />} />
        <Route path="*" element={<div className="app-container py-8">404 - Not Found</div>} />
      </Routes>
    <ToastContainer
      position="top-right"
      autoClose={3000}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      pauseOnFocusLoss
      draggable
      pauseOnHover
    />
      <Footer />
    </div>
  );
}
