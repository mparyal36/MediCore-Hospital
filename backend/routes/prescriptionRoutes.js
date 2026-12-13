
const express = require('express');
const router = express.Router();

const {
    authenticateToken,
    authorizeRoles
} = require('../middleware/authMiddleware');

const {
    createPrescription,
    getPrescriptions
} = require('../controllers/prescriptionController');

// Doctor can create prescriptions
router.post(
    '/create',
    authenticateToken,
    authorizeRoles('DOCTOR'),
    createPrescription
);

// Admin, Doctor and Patient can view prescriptions
router.get(
    '/all',
    authenticateToken,
    authorizeRoles('ADMIN', 'DOCTOR', 'PATIENT'),
    getPrescriptions
);

module.exports = router;
