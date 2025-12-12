// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Helper: safe getter for role
const normRole = (r) => (r ? String(r).toUpperCase() : '');

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.status(401).json({ message: 'No token provided' });

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({ message: 'Invalid authorization format' });
    }

    const token = parts[1];
    if (!token) return res.status(401).json({ message: 'Invalid token' });

    jwt.verify(token, process.env.JWT_SECRET, (err, payload) => {
      if (err) {
        // Token invalid or expired -> 401 (unauthenticated)
        return res.status(401).json({ message: 'Invalid or expired token' });
      }

      // Normalize payload to expected shape: { id, email, role }
      // Token creators should include these fields when signing the JWT.
      const user = {
        id: payload.id ?? payload.userId ?? payload.sub ?? null,
        email: payload.email ?? payload.mail ?? null,
        role: normRole(payload.role ?? payload.userRole ?? payload.roleName ?? 'USER'),
      };

      req.user = user;
      next();
    });
  } catch (err) {
    console.error('authMiddleware unexpected error', err);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// requireRole accepts one or more allowed roles
const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

  const normalizedAllowed = allowedRoles.map(r => normRole(r));
  const userRole = normRole(req.user.role);

  if (!normalizedAllowed.includes(userRole)) {
    return res.status(403).json({ message: 'Forbidden. Insufficient permissions.' });
  }

  return next();
};

module.exports = { authMiddleware, requireRole };
