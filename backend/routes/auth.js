const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

// Helper: sign JWT
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });

// Helper: send validation errors
const validate = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ message: errors.array()[0].msg, errors: errors.array() });
  }
  return null;
};

// ─────────────────────────────────────────────────────
//  POST /api/auth/register
// ─────────────────────────────────────────────────────
router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
    body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').isIn(['student', 'recruiter']).withMessage('Role must be student or recruiter')
  ],
  async (req, res) => {
    const err = validate(req, res);
    if (err) return;

    try {
      const { name, email, password, role, company } = req.body;

      // Check for existing user
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({ message: 'Email already registered. Please log in.' });
      }

      const userData = { name, email, password, role };
      if (role === 'recruiter' && company) userData.company = company;

      const user = await User.create(userData);
      const token = signToken(user._id);

      res.status(201).json({
        message: 'Registration successful!',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          company: user.company
        }
      });
    } catch (error) {
      console.error('Register error:', error);
      res.status(500).json({ message: 'Registration failed. Please try again.' });
    }
  }
);

// ─────────────────────────────────────────────────────
//  POST /api/auth/login
// ─────────────────────────────────────────────────────
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please provide a valid email').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required')
  ],
  async (req, res) => {
    const err = validate(req, res);
    if (err) return;

    try {
      const { email, password } = req.body;

      // Include password in this query (it's excluded by default)
      const user = await User.findOne({ email }).select('+password');
      if (!user) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      const token = signToken(user._id);

      res.json({
        message: 'Login successful!',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          company: user.company
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Login failed. Please try again.' });
    }
  }
);

// ─────────────────────────────────────────────────────
//  GET /api/auth/me  (get current user)
// ─────────────────────────────────────────────────────
router.get('/me', require('../middleware/auth').protect, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
