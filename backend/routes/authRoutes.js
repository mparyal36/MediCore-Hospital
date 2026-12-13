
const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');

const {
    authenticateToken,
    authorizeRoles
} = require('../middleware/authMiddleware');

// Patient registration
router.post('/register', authController.register);

// User login
router.post('/login', authController.login);

// Admin and Receptionist reset user passwords
router.put(
    '/reset-password/:userId',
    authenticateToken,
    authorizeRoles('ADMIN', 'RECEPTIONIST'),
    authController.resetUserPassword
);

module.exports = router;
