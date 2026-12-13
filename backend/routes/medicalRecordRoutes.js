
const express = require('express');
const router = express.Router();

const {
    authenticateToken,
    authorizeRoles
} = require('../middleware/authMiddleware');

const {
    createMedicalRecord,
    getMedicalRecords,
    releaseMedicalRecord,
    updateMedicalRecord
} = require('../controllers/medicalRecordController');

// Create medical record (Doctor only)
router.post(
    '/create',
    authenticateToken,
    authorizeRoles('DOCTOR'),
    createMedicalRecord
);

// Get medical records (Doctor and Patient)
router.get(
    '/all',
    authenticateToken,
    authorizeRoles('DOCTOR', 'PATIENT','ADMIN'),
    getMedicalRecords
);

// Release medical record (Doctor only)
router.patch(
    '/:id/release',
    authenticateToken,
    authorizeRoles('DOCTOR'),
    releaseMedicalRecord
);

// Update medical record (Doctor only)
router.patch(
    '/:id/update',
    authenticateToken,
    authorizeRoles('DOCTOR'),
    updateMedicalRecord
);
module.exports = router;
