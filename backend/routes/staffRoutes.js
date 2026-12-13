
const express = require('express');
const router = express.Router();

const {
    authenticateToken,
    authorizeRoles
} = require('../middleware/authMiddleware');

const {
    createStaff,
    getAllDoctors,
    getAllStaff,
    updateDoctorAvailability
} = require('../controllers/staffController');

router.post(
    '/create',
    authenticateToken,
    authorizeRoles('ADMIN'),
    createStaff
);
// Admin can view all registered doctors
router.get(
    '/doctors',
    authenticateToken,
    authorizeRoles('ADMIN','PATIENT', 'RECEPTIONIST'),
    getAllDoctors
);
// Admin can view all staff members
router.get(
    '/all',
    authenticateToken,
    authorizeRoles('ADMIN','PATIENT'),
    getAllStaff
);
// Doctor updates their own availability
router.put(
    '/availability',
    authenticateToken,
    authorizeRoles('DOCTOR'),
    updateDoctorAvailability
);
module.exports = router;
