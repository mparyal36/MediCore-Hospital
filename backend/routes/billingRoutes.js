
const express = require('express');
const router = express.Router();

const {
    authenticateToken,
    authorizeRoles
} = require('../middleware/authMiddleware');

const {
    createBill,
    getBills,
    recordPayment
} = require('../controllers/billingController');

// Admin and Receptionist create bills
router.post(
    '/create',
    authenticateToken,
    authorizeRoles('ADMIN', 'RECEPTIONIST'),
    createBill
);

// Admin, Receptionist and Patient view bills
router.get(
    '/all',
    authenticateToken,
    authorizeRoles('ADMIN', 'RECEPTIONIST', 'PATIENT'),
    getBills
);

// Admin and Receptionist record payments
router.post(
    '/:id/payment',
    authenticateToken,
    authorizeRoles('ADMIN', 'RECEPTIONIST'),
    recordPayment
);

module.exports = router;
