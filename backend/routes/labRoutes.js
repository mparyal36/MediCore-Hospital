
const express = require('express');
const router = express.Router();

const {
    authenticateToken,
    authorizeRoles
} = require('../middleware/authMiddleware');

const {
    createLabTest,
    getLabTests,
    updateLabResult
} = require('../controllers/labController');

// Doctor creates a laboratory test request
router.post(
    '/create',
    authenticateToken,
    authorizeRoles('DOCTOR'),
    createLabTest
);

// Admin, Doctor, Lab Staff and Patient view tests
router.get(
    '/all',
    authenticateToken,
    authorizeRoles('ADMIN', 'DOCTOR', 'LAB_STAFF', 'PATIENT','RECEPTIONIST'),
    getLabTests
);

// Lab Staff enters laboratory results
router.patch(
    '/:id/result',
    authenticateToken,
    authorizeRoles('LAB_STAFF'),
    updateLabResult
);

module.exports = router;
