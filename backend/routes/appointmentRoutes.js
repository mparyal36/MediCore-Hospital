const express = require('express');
const router = express.Router();

const {
    authenticateToken,
    authorizeRoles
} = require('../middleware/authMiddleware');

const {
    createAppointment,
    getAppointments,
    updateAppointmentStatus
} = require('../controllers/appointmentController');

// Book appointment (Patient, Receptionist & Admin)
router.post(
    '/create',
    authenticateToken,
    authorizeRoles('PATIENT', 'RECEPTIONIST', 'ADMIN'),
    createAppointment
);

// View appointments
router.get(
    '/all',
    authenticateToken,
    authorizeRoles('PATIENT', 'DOCTOR', 'ADMIN', 'RECEPTIONIST'),
    getAppointments
);

// Update appointment status
router.patch(
    '/:id/status',
    authenticateToken,
    authorizeRoles('PATIENT', 'DOCTOR', 'ADMIN', 'RECEPTIONIST'),
    updateAppointmentStatus
);

module.exports = router;