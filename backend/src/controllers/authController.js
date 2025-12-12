// src/controllers/authController.js
const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'please_set_a_real_secret';
const TOKEN_EXPIRES = '1d';

// Helper to normalize role and create token
function normRole(r) {
  return r ? String(r).toUpperCase() : 'USER';
}
function createTokenForUser(user) {
  const payload = {
    id: user.id,
    email: user.email,
    role: normRole(user.role),
  };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRES });
}

// SIGNUP - normal user signup
// expects { name, email, address, password }
async function signup(req, res) {
  try {
    const { name, email, address, password } = req.body || {};
    if (!name || !email || !password) {
      return res.status(422).json({ message: 'name, email and password are required' });
    }

    // basic rules - controller-level (validationMiddleware should also run)
    if (name.length < 20 || name.length > 60) {
      return res.status(422).json({ message: 'Name must be 20-60 characters' });
    }
    if (password.length < 8 || password.length > 16) {
      return res.status(422).json({ message: 'Password must be 8-16 characters' });
    }

    // check existing email
    db.get('SELECT id FROM users WHERE email = ?', [email.trim()], async (err, row) => {
      if (err) {
        console.error('signup db.get error:', err);
        return res.status(500).json({ message: 'DB error' });
      }
      if (row) return res.status(409).json({ message: 'Email already in use' });

      try {
        const hash = await bcrypt.hash(password, 10);
        const sql = `INSERT INTO users (name, email, password_hash, address, role, created_at) VALUES (?, ?, ?, ?, 'USER', CURRENT_TIMESTAMP)`;
        db.run(sql, [name.trim(), email.trim(), hash, address || ''], function (ierr) {
          if (ierr) {
            console.error('signup insert error:', ierr);
            return res.status(500).json({ message: 'DB error' });
          }
          const userId = this.lastID;
          // Return created user id (do not return password hash)
          return res.status(201).json({ message: 'User created', userId });
        });
      } catch (hashErr) {
        console.error('bcrypt.hash error:', hashErr);
        return res.status(500).json({ message: 'Server error' });
      }
    });
  } catch (outerErr) {
    console.error('signup unexpected error:', outerErr);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

// LOGIN - all roles
// expects { email, password }
function login(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(422).json({ message: 'Email and password required' });

    const sql = 'SELECT id, name, email, password_hash, address, role FROM users WHERE email = ? LIMIT 1';
    db.get(sql, [email.trim()], async (err, user) => {
      if (err) {
        console.error('login db.get error:', err);
        return res.status(500).json({ message: 'DB error' });
      }
      if (!user) return res.status(401).json({ message: 'Invalid credentials' });

      try {
        const match = await bcrypt.compare(password, user.password_hash);
        if (!match) return res.status(401).json({ message: 'Invalid credentials' });

        const token = createTokenForUser(user);
        const safeUser = {
          id: user.id,
          name: user.name,
          email: user.email,
          address: user.address,
          role: normRole(user.role),
        };
        return res.json({ message: 'OK', token, user: safeUser });
      } catch (cmpErr) {
        console.error('bcrypt.compare error:', cmpErr);
        return res.status(500).json({ message: 'Server error' });
      }
    });
  } catch (outerErr) {
    console.error('login unexpected error:', outerErr);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

// CHANGE PASSWORD - authenticated
// expects { oldPassword, newPassword }, authMiddleware should set req.user.id
async function changePassword(req, res) {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { oldPassword, newPassword } = req.body || {};
    if (!oldPassword || !newPassword) return res.status(422).json({ message: 'oldPassword and newPassword required' });
    if (newPassword.length < 8 || newPassword.length > 16) return res.status(422).json({ message: 'New password 8-16 chars' });

    db.get('SELECT id, password_hash FROM users WHERE id = ? LIMIT 1', [userId], async (err, user) => {
      if (err) {
        console.error('changePassword db.get error:', err);
        return res.status(500).json({ message: 'DB error' });
      }
      if (!user) return res.status(404).json({ message: 'User not found' });

      try {
        const ok = await bcrypt.compare(oldPassword, user.password_hash);
        if (!ok) return res.status(401).json({ message: 'Old password is incorrect' });

        const newHash = await bcrypt.hash(newPassword, 10);
        db.run('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, userId], function (uerr) {
          if (uerr) {
            console.error('changePassword update error:', uerr);
            return res.status(500).json({ message: 'DB error' });
          }
          return res.json({ message: 'Password updated' });
        });
      } catch (cmpErr) {
        console.error('changePassword bcrypt error:', cmpErr);
        return res.status(500).json({ message: 'Server error' });
      }
    });
  } catch (outerErr) {
    console.error('changePassword unexpected error:', outerErr);
    return res.status(500).json({ message: 'Internal server error' });
  }
}

module.exports = {
  signup,
  login,
  changePassword,
};
