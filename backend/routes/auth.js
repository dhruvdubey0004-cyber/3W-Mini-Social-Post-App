const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many login attempts. Try again later.' },
});

const cleanText = (str) => (typeof str === 'string' ? str.replace(/<[^>]*>?/gm, '').trim() : '');

// user signup
router.post(
  '/signup',
  [
    body('username').trim().notEmpty().withMessage('Username is required').isLength({ min: 2, max: 30 }),
    body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
      }

      const username = cleanText(req.body.username);
      const email = req.body.email.toLowerCase().trim();
      const { password } = req.body;

      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(409).json({ success: false, message: 'Email already registered.' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await User.create({ username, email, password: hashedPassword });
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

      res.status(201).json({
        success: true,
        token,
        user: { id: user._id, username: user.username, email: user.email },
      });
    } catch (err) {
      next(err);
    }
  }
);

// user login
router.post(
  '/login',
  loginLimiter,
  [
    body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
      }

      const email = req.body.email.toLowerCase().trim();
      const { password } = req.body;

      const user = await User.findOne({ email }).select('+password');
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ success: false, message: 'Invalid email or password.' });
      }

      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
      console.log('User logged in:', user.username);

      res.json({
        success: true,
        token,
        user: { id: user._id, username: user.username, email: user.email },
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/me', protect, (req, res) => {
  res.json({
    success: true,
    user: { id: req.user._id, username: req.user.username, email: req.user.email },
  });
});

module.exports = router;
