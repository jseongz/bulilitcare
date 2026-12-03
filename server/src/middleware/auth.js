const jwt = require('jsonwebtoken');
const db = require('../config/db');

function auth(req, res, next) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Not authenticated' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}

function staffOnly(req, res, next) {
  if (['superadmin', 'admin', 'health_worker'].includes(req.user.role)) return next();
  res.status(403).json({ message: 'Health workers only' });
}

// Admin and Super Admin (day-to-day management, nurse accounts)
function adminOnly(req, res, next) {
  if (['superadmin', 'admin'].includes(req.user.role)) return next();
  res.status(403).json({ message: 'Admin only' });
}

// Super Admin only (activity logs, health center settings, admin accounts)
function superOnly(req, res, next) {
  if (req.user.role === 'superadmin') return next();
  res.status(403).json({ message: 'Super Admin only' });
}

// Loads the child in :id and makes sure a parent can only see their own child
async function loadChild(req, res, next) {
  try {
    const [rows] = await db.execute('SELECT * FROM children WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Child not found' });
    const child = rows[0];
    if (req.user.role === 'parent' && child.parent_id !== req.user.id) {
      return res.status(403).json({ message: 'Not allowed' });
    }
    req.child = child;
    next();
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
}

module.exports = { auth, staffOnly, adminOnly, superOnly, loadChild };