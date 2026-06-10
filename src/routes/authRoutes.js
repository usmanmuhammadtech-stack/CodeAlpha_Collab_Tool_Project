const express = require('express');
const router = express.Router();
const { register, login, getProfile, findUserByEmail } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// POST /api/auth/register
router.post('/register', register);

// POST /api/auth/login
router.post('/login', login);

// GET /api/auth/profile
router.get('/profile', protect, getProfile);

// GET /api/auth/find?email=...
router.get('/find', protect, findUserByEmail);

module.exports = router;