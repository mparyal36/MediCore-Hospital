
const bcrypt = require('bcryptjs');
const prisma = require('../prismaClient');

const createStaff = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            role,
            specialization,
            qualification,
            experience,
            consultationFee
        } = req.body;

        const allowedRoles = [
            'DOCTOR',
            'RECEPTIONIST',
            'LAB_STAFF'
        ];

        if (!name || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                message: 'Name, email, password and role are required.'
            });
        }

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid staff role.'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters.'
            });
        }

        if (role === 'DOCTOR' && !specialization?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Doctor specialization is required.'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await prisma.user.findUnique({
            where: { email: normalizedEmail }
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'This email is already registered.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const staff = await prisma.user.create({
            data: {
                name: name.trim(),
                email: normalizedEmail,
                password: hashedPassword,
                role,

                ...(role === 'DOCTOR' && {
                    doctor: {
                        create: {
                            specialization: specialization.trim(),
                            qualification: qualification || null,
                            experience: experience ?? null,
                            consultationFee: consultationFee ?? 0
                        }
                    }
                })
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                doctor: true
            }
        });

        return res.status(201).json({
            success: true,
            message: 'Staff account created successfully.',
            staff
        });

    } catch (error) {
        console.error('Staff creation error:', error);

        return res.status(500).json({
            success: false,
            message: 'Staff account creation failed.'
        });
    }
};

// Get all registered doctors
const getAllDoctors = async (req, res) => {
    try {
        const doctors = await prisma.doctor.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        createdAt: true
                    }
                }
            },
            orderBy: {
                id: 'desc'
            }
        });

        res.status(200).json({
            success: true,
            total: doctors.length,
            doctors
        });

    } catch (error) {
        console.error('Get doctors error:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to retrieve doctors.'
        });
    }
};
// Get all registered staff members
const getAllStaff = async (req, res) => {
    try {
        const staff = await prisma.user.findMany({
            where: {
                role: {
                    in: ['DOCTOR', 'RECEPTIONIST', 'LAB_STAFF']
                }
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true
            },
            orderBy: {
                id: 'desc'
            }
        });

        return res.status(200).json({
            success: true,
            total: staff.length,
            staff
        });

    } catch (error) {
        console.error('Get staff error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve staff members.'
        });
    }
};

// Doctor updates their own availability
const updateDoctorAvailability = async (req, res) => {
    try {
        const { availabilityStatus, availabilityNote } = req.body;

        const allowedStatuses = [
            'AVAILABLE',
            'UNAVAILABLE',
            'ON_LEAVE'
        ];

        if (!allowedStatuses.includes(availabilityStatus)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid availability status.'
            });
        }

        const doctor = await prisma.doctor.findUnique({
            where: {
                userId: req.user.userId
            }
        });

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor profile not found.'
            });
        }

        const updatedDoctor = await prisma.doctor.update({
            where: {
                id: doctor.id
            },
            data: {
                availabilityStatus,
                availabilityNote: availabilityNote || null
            }
        });

        return res.status(200).json({
            success: true,
            message: 'Doctor availability updated successfully.',
            doctor: updatedDoctor
        });

    } catch (error) {
        console.error('Update availability error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to update doctor availability.'
        });
    }
};

module.exports = {
    createStaff,
    getAllDoctors,
    getAllStaff,
    updateDoctorAvailability
};
