
const prisma = require('../prismaClient');

// ======================================
// 1. CREATE PRESCRIPTION (DOCTOR ONLY)
// ======================================
const createPrescription = async (req, res) => {
    try {
        const {
            patientId,
            medicineName,
            dosage,
            frequency,
            duration,
            instructions
        } = req.body;

        if (
            !patientId ||
            !medicineName ||
            !dosage ||
            !frequency ||
            !duration
        ) {
            return res.status(400).json({
                success: false,
                message: 'Patient and all required medicine details are required.'
            });
        }

        const doctor = await prisma.doctor.findUnique({
            where: { userId: req.user.userId }
        });

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor profile not found.'
            });
        }

        const patient = await prisma.patient.findUnique({
            where: { id: Number(patientId) }
        });

        if (!patient) {
            return res.status(404).json({
                success: false,
                message: 'Patient not found.'
            });
        }

        const prescription = await prisma.prescription.create({
            data: {
                patientId: patient.id,
                doctorId: doctor.id,
                medicineName: medicineName.trim(),
                dosage: dosage.trim(),
                frequency: frequency.trim(),
                duration: duration.trim(),
                instructions: instructions?.trim() || null
            },
            include: {
                patient: {
                    include: { user: true }
                },
                doctor: {
                    include: { user: true }
                }
            }
        });

        res.status(201).json({
            success: true,
            message: 'Prescription created successfully.',
            prescription
        });

    } catch (error) {
        console.error('Create Prescription Error:', error);
        res.status(500).json({
            success: false,
            message: 'Unable to create prescription.'
        });
    }
};

// ======================================
// 2. GET PRESCRIPTIONS
// ======================================
const getPrescriptions = async (req, res) => {
    try {
        let where = {};

        if (req.user.role === 'DOCTOR') {
            const doctor = await prisma.doctor.findUnique({
                where: { userId: req.user.userId }
            });

            if (!doctor) {
                return res.status(404).json({
                    success: false,
                    message: 'Doctor profile not found.'
                });
            }

            where.doctorId = doctor.id;

        } else if (req.user.role === 'PATIENT') {
            const patient = await prisma.patient.findUnique({
                where: { userId: req.user.userId }
            });

            if (!patient) {
                return res.status(404).json({
                    success: false,
                    message: 'Patient profile not found.'
                });
            }

            where.patientId = patient.id;
        }

        const prescriptions = await prisma.prescription.findMany({
            where,
            include: {
                patient: {
                    include: { user: true }
                },
                doctor: {
                    include: { user: true }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        res.status(200).json({
            success: true,
            prescriptions
        });

    } catch (error) {
        console.error('Get Prescriptions Error:', error);
        res.status(500).json({
            success: false,
            message: 'Unable to load prescriptions.'
        });
    }
};

module.exports = {
    createPrescription,
    getPrescriptions
};
