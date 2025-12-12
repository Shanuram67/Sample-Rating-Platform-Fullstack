// src/pages/Home.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { FaStore, FaChartLine, FaUserLock, FaFileCode, FaSignInAlt, FaUserPlus } from 'react-icons/fa';

// --- FeatureCard Component ---
function FeatureCard({ title, desc, to, Icon }) {
  return (
    <div className="p-6 border border-gray-200 rounded-xl shadow-lg bg-white flex flex-col justify-between transition-transform duration-300 hover:shadow-xl hover:-translate-y-1">
      <div>
        <Icon className="text-4xl text-indigo-600 mb-3" />
        <h3 className="text-xl font-bold text-gray-800 mb-2">{title}</h3>
        <p className="text-base text-gray-600 mt-2">{desc}</p>
      </div>
      <Link 
        to={to} 
        className="mt-6 inline-flex items-center text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
      >
        Go to {title} 
        <svg xmlns="http://www.w3.org/2000/svg" className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </Link>
    </div>
  );
}

// --- Home Component ---
export default function Home() {
  return (
    <main className="app-container py-12 bg-gray-50 min-h-screen">
      
      {/* 1. Hero Section */}
      <section className="text-center mb-16 p-10 bg-white rounded-2xl shadow-2xl border border-indigo-100">
        <h1 className="text-5xl font-extrabold text-gray-900 mb-4">
          Rate & Review Local Stores
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
          Welcome to the Rating Platform. Submit your feedback, view average ratings, and help the community discover great services.
        </p>
        <Link 
          to="/stores" 
          className="inline-flex items-center px-8 py-3 border border-transparent text-base font-medium rounded-lg shadow-lg text-white bg-indigo-600 hover:bg-indigo-700 transition duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <FaStore className="mr-2" />
          View All Stores
        </Link>
      </section>

      {/* 2. Key Features Section */}
      <section className="mb-16">
        <h2 className="text-3xl font-bold text-gray-800 text-center mb-8">Platform Features by Role</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          
          <FeatureCard 
            title="Normal User Access" 
            desc="Browse the full list of stores, search by name/address, and submit or modify your personal rating (1 to 5) for any store." 
            to="/stores" 
            Icon={FaChartLine} 
          />
          
          <FeatureCard 
            title="Store Owner Dashboard" 
            desc="Log in to see your store's average rating, total ratings count, and a full list of users who have submitted reviews." 
            to="/login" 
            Icon={FaUserLock} 
          />
          
          <FeatureCard 
            title="System Administrator Tools" 
            desc="Full control over users (Admin, Owner, Normal) and stores. View dashboard statistics on totals, and manage all listings." 
            to="/login" 
            Icon={FaUserLock} 
          />
          
          <FeatureCard 
            title="API Documentation" 
            desc="Access the complete API reference, including all endpoints, request/response schemas, and authentication requirements." 
            to="/docs" 
            Icon={FaFileCode} 
          />
          
        </div>
      </section>

      {/* 3. Call to Action / Authentication Section */}
      <section className="text-center p-8 bg-indigo-50 rounded-xl border border-indigo-200 shadow-md">
        <h2 className="text-3xl font-bold text-indigo-800 mb-4">Ready to Get Started?</h2>
        <p className="text-lg text-indigo-600 mb-8">
          Log in if you already have an account, or sign up now to submit your first rating.
        </p>
        
        <div className="flex justify-center space-x-6">
          <Link 
            to="/login" 
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-indigo-600 bg-white hover:bg-gray-50 transition duration-150 ring-2 ring-indigo-600"
          >
            <FaSignInAlt className="mr-2" />
            Log In
          </Link>
          <Link 
            to="/signup" 
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 transition duration-150"
          >
            <FaUserPlus className="mr-2" />
            Sign Up (Normal User)
          </Link>
        </div>
      </section>
    </main>
  );
}