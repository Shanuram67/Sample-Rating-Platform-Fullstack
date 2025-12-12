import React from 'react';

// This is a minimal representation of the endpoints for display purposes, 
// using the sections from your API specification.
const ENDPOINTS_SECTIONS = [
  { 
    title: '1. Auth Endpoints', 
    endpoints: [
      { method: 'POST', url: '/api/auth/signup', desc: 'Register a Normal User' },
      { method: 'POST', url: '/api/auth/login', desc: 'Authenticate user & get JWT' },
      { method: 'POST', url: '/api/auth/change-password', desc: 'Change password for logged-in user' },
    ],
    bgColor: 'bg-indigo-50',
    borderColor: 'border-indigo-200'
  },
  {
    title: '2. Admin Endpoints (ADMIN Role)',
    endpoints: [
      { method: 'GET', url: '/api/admin/dashboard', desc: 'Get total stats' },
      { method: 'POST', url: '/api/admin/users', desc: 'Create a new user (any role)' },
      { method: 'GET', url: '/api/admin/users', desc: 'List users (supports filter/sort)' },
      { method: 'GET', url: '/api/admin/users/:id', desc: 'Get user details (includes store rating for OWNER)' },
      { method: 'POST', url: '/api/admin/stores', desc: 'Create a new store' },
      { method: 'GET', url: '/api/admin/stores', desc: 'List stores (supports filter/sort)' },
    ],
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200'
  },
  {
    title: '3. Normal User Endpoints (USER Role)',
    endpoints: [
      { method: 'GET', url: '/api/stores', desc: "List stores with user's personal rating & overall rating" },
      { method: 'POST', url: '/api/stores/:storeId/rating', desc: 'Submit or modify your rating (1-5)' },
    ],
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200'
  },
  {
    title: '4. Store Owner Endpoints (OWNER Role)',
    endpoints: [
      { method: 'GET', url: '/api/owner/my-store/stats', desc: "Get owner's store average rating and count" },
      { method: 'GET', url: '/api/owner/my-store/ratings', desc: 'List all user ratings for the owner\'s store(s)' },
    ],
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200'
  },
];

const HttpMethodTag = ({ method }) => {
  let colorClass = 'text-xs font-bold px-2 py-0.5 rounded-full';
  
  switch (method) {
    case 'GET':
      colorClass += ' bg-green-200 text-green-800';
      break;
    case 'POST':
      colorClass += ' bg-blue-200 text-blue-800';
      break;
    case 'PUT':
    case 'PATCH':
      colorClass += ' bg-yellow-200 text-yellow-800';
      break;
    case 'DELETE':
      colorClass += ' bg-red-200 text-red-800';
      break;
    default:
      colorClass += ' bg-gray-200 text-gray-800';
      break;
  }
  
  return (
    <span className={colorClass}>{method}</span>
  );
};


const CodeBlock = ({ children, className = '' }) => (
    <pre className={`overflow-x-auto p-3 text-sm rounded-lg ${className}`}>
        <code>{children}</code>
    </pre>
);

export default function APIDocs() {
  return (
    <main className="app-container py-8 px-4 sm:px-6 lg:px-8 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-6 border-b pb-2">
        FullStack Rating Platform API Documentation
      </h1>

      {/* --- Authentication Guidance Card --- */}
      <div className="p-6 mb-8 border border-gray-300 rounded-xl shadow-lg bg-white">
        <h2 className="text-xl font-bold text-gray-700 mb-3 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2v5a2 2 0 01-2 2h-5a2 2 0 01-2-2V9a2 2 0 012-2h5z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 12c.552 0 1 .448 1 1s-.448 1-1 1-1-.448-1-1 .448-1 1-1z" />
          </svg>
          Authentication
        </h2>
        <p className="text-gray-600 mb-3">
          All protected endpoints require a JSON Web Token (JWT) provided after successful login.
        </p>
        <p className="font-semibold text-sm mb-1">Required Request Header:</p>
        <CodeBlock className="bg-gray-800 text-yellow-300">
          Authorization: Bearer &lt;JWT_TOKEN&gt;
        </CodeBlock>
        <p className="font-semibold text-sm mt-3 mb-1">Example JWT Payload:</p>
        <CodeBlock className="bg-gray-100 text-gray-700">
{`{
  "id": 12,
  "email": "user@example.com",
  "role": "USER", // "ADMIN" | "USER" | "OWNER"
  "exp": 1700086400
}`}
        </CodeBlock>
      </div>

      {/* --- Common Error Format --- */}
      <div className="p-4 mb-8 border border-gray-300 rounded-xl shadow-md bg-white">
        <h3 className="text-lg font-semibold text-gray-700 mb-2">Common Error Format</h3>
        <p className="text-gray-600 text-sm">HTTP Status Codes like 400, 401, 403, 404, 500 will return this structure:</p>
        <CodeBlock className="bg-red-50 border border-red-200 text-red-800">
{`{
  "message": "Error message here",
  "error": "optional technical message"
}`}
        </CodeBlock>
      </div>

      {/* --- Endpoints by Section --- */}
      <div className="space-y-8">
        {ENDPOINTS_SECTIONS.map((section, sectionIndex) => (
          <div key={sectionIndex} className={`p-6 border ${section.borderColor} rounded-xl shadow-lg ${section.bgColor}`}>
            <h2 className="text-2xl font-bold text-gray-800 mb-4 pb-2 border-b border-gray-300">
              {section.title}
            </h2>
            <div className="space-y-4">
              {section.endpoints.map((endpoint, endpointIndex) => (
                <div key={endpointIndex} className="p-4 bg-white border border-gray-200 rounded-lg transition duration-300 hover:shadow-md">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2">
                    <div className="flex items-center space-x-2 mb-2 sm:mb-0">
                      <HttpMethodTag method={endpoint.method} />
                      <code className="text-lg font-mono text-gray-800 break-all">{endpoint.url}</code>
                    </div>
                    <p className="text-sm text-gray-600">{endpoint.desc}</p>
                  </div>
                  
                  {/* Detailed examples for key endpoints */}
                  {endpoint.url === '/api/auth/signup' && (
                    <div className="mt-3">
                      <p className="text-sm font-semibold mb-1">Request Body (JSON):</p>
                      <CodeBlock className="bg-gray-100 text-gray-700">
{`{
  "name": "Full name at least 20 chars",
  "email": "user@example.com",
  "address": "User address (optional, max 400 chars)",
  "password": "PasswordWithOneUppercase&Symbol1"
}`}
                      </CodeBlock>
                    </div>
                  )}

                  {endpoint.url === '/api/stores' && (
                    <div className="mt-3">
                      <p className="text-sm font-semibold mb-1">Response Example (200):</p>
                      <CodeBlock className="bg-gray-100 text-gray-700 max-h-40">
{`[
  {
    "id": 55,
    "name": "Tasty Snacks Shop",
    "address": "123 Market Road",
    "overall_rating": 3.9, 
    "user_rating": 4 
  },
  ...
]`}
                      </CodeBlock>
                    </div>
                  )}

                  {endpoint.url === '/api/stores/:storeId/rating' && (
                    <div className="mt-3">
                      <p className="text-sm font-semibold mb-1">Request Body (JSON):</p>
                      <CodeBlock className="bg-gray-100 text-gray-700">
{`{
  "rating": 5
}`}
                      </CodeBlock>
                      <p className="text-xs text-gray-500 mt-1">Status 201 for insert, 200 for update.</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* --- Validation Error Example --- */}
      <div className="p-6 mt-8 border border-yellow-300 rounded-xl shadow-lg bg-yellow-50">
        <h3 className="text-lg font-semibold text-yellow-800 mb-2">Detailed Validation Error (422)</h3>
        <p className="text-sm text-yellow-700 mb-3">
          If required fields are missing or fail validation rules, the server responds with a <code className="bg-yellow-100 px-1 py-0.5 rounded">422 Unprocessable Entity</code> and a detailed array of errors.
        </p>
        <CodeBlock className="bg-yellow-100 text-yellow-900">
{`{
  "errors": [
    {
      "msg": "Name must be between 20 and 60 characters.",
      "param": "name",
      "location": "body"
    },
    {
      "msg": "Invalid email format.",
      "param": "email",
      "location": "body"
    }
  ]
}`}
        </CodeBlock>
      </div>

    </main>
  );
}