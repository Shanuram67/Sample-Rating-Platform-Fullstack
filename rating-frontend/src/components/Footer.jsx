import React from 'react';

export default function Footer(){
  return (
    // Apply padding, border, and background color
    <footer className="mt-auto border-t border-gray-200 bg-white p-4">
      {/* Container to apply max-width/centering for the content block */}
      <div className="app-container text-center text-sm text-gray-600">
        
        {/* Centered Content */}
        <div>
          © {new Date().getFullYear()} Rating Platform. All rights reserved.
        </div>
 
      </div>
    </footer>
  );
}