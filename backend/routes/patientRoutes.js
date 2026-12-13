
const express = require('express');
const router = express.Router();

const {
    authenticateToken,
    authorizeRoles
} = require('../middleware/authMiddleware');

const {
    createPatient,
    getAllPatients,
    updatePatient
} = require('../controllers/patientController');

// Admin and Receptionist can register new patients
router.post(
    '/create',
    authenticateToken,
    authorizeRoles('ADMIN', 'RECEPTIONIST'),
    createPatient
);
// Admin and Receptionist can update patient details
router.put(
    '/update/:id',
    authenticateToken,
    authorizeRoles('ADMIN', 'RECEPTIONIST'),
    updatePatient
);

// Admin, Doctor and Receptionist can view all patients
router.get(
    '/all',
    authenticateToken,
    authorizeRoles('ADMIN', 'DOCTOR', 'RECEPTIONIST'),
    getAllPatients
);

module.exports = router;
