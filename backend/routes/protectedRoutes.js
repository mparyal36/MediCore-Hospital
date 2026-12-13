
const express = require('express');
const router = express.Router();

const {
    authenticateToken,
    authorizeRoles
} = require('../middleware/authMiddleware');

const prisma = require('../prismaClient');

// Route for all logged-in users
router.get('/profile', authenticateToken, (req, res) => {
    res.json({
        success: true,
        message: 'You have accessed a protected route.',
        user: req.user
    });
});

// Route for Admin only
router.get(
    '/admin',
    authenticateToken,
    authorizeRoles('ADMIN'),
    (req, res) => {
        res.json({
            success: true,
            message: 'Welcome Admin! You have full administrative access.'
        });
    }
);

// Admin dashboard statistics
router.get(
    '/dashboard-stats',
    authenticateToken,
    authorizeRoles('ADMIN'),
    async (req, res) => {
        try {
            const [
                patients,
                doctors,
                staff,
                appointments,
                medicalRecords
            ] = await Promise.all([
                prisma.patient.count(),
                prisma.doctor.count(),
                prisma.user.count({
                    where: {
                        role: {
                            in: ['DOCTOR', 'RECEPTIONIST', 'LAB_STAFF']
                        }
                    }
                }),
                prisma.appointment.count(),
                prisma.medicalRecord.count()
            ]);

            res.json({
                success: true,
                stats: {
                    patients,
                    doctors,
                    staff,
                    appointments,
                    medicalRecords
                }
            });

        } catch (error) {
            console.error('Dashboard statistics error:', error);

            res.status(500).json({
                success: false,
                message: 'Unable to load dashboard statistics.'
            });
        }
    }
);

module.exports = router;
