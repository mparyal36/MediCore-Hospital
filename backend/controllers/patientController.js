
const bcrypt = require('bcryptjs');
const prisma = require('../prismaClient');

// Register a new patient
const createPatient = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            phone,
            cnic,
            gender,
            dateOfBirth,
            address,
            bloodGroup
        } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Name, email and password are required.'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters.'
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

        const patient = await prisma.user.create({
            data: {
                name: name.trim(),
                email: normalizedEmail,
                password: hashedPassword,
                role: 'PATIENT',

                patient: {
                    create: {
                        phone: phone || null,
                        cnic: cnic ? cnic.trim() : null,
                        gender: gender || null,
                        dateOfBirth: dateOfBirth
                            ? new Date(dateOfBirth)
                            : null,
                        address: address || null,
                        bloodGroup: bloodGroup || null
                    }
                }
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                patient: true
            }
        });

        return res.status(201).json({
            success: true,
            message: 'Patient registered successfully.',
            patient
        });

    } catch (error) {
        console.error('Patient registration error:', error);

        return res.status(500).json({
            success: false,
            message: 'Patient registration failed.'
        });
    }
};

// Get all registered patients
const getAllPatients = async (req, res) => {
    try {
        const patients = await prisma.patient.findMany({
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
            total: patients.length,
            patients
        });

    } catch (error) {
        console.error('Get patients error:', error);

        res.status(500).json({
            success: false,
            message: 'Unable to retrieve patients.'
        });
    }
};

// Update existing patient details
const updatePatient = async (req, res) => {
    try {
        const patientId = parseInt(req.params.id, 10);

        const {
            name,
            email,
            phone,
            cnic,
            gender,
            dateOfBirth,
            address,
            bloodGroup
        } = req.body;

        if (!Number.isInteger(patientId) || patientId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid patient ID.'
            });
        }

        const existingPatient = await prisma.patient.findUnique({
            where: { id: patientId },
            include: { user: true }
        });

        if (!existingPatient) {
            return res.status(404).json({
                success: false,
                message: 'Patient not found.'
            });
        }

        if (name !== undefined && !name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Patient name cannot be empty.'
            });
        }

        const normalizedEmail = email?.trim().toLowerCase();

        if (normalizedEmail && normalizedEmail !== existingPatient.user.email) {
            const emailExists = await prisma.user.findUnique({
                where: { email: normalizedEmail }
            });

            if (emailExists) {
                return res.status(409).json({
                    success: false,
                    message: 'This email is already registered.'
                });
            }
        }

        const normalizedCnic = cnic?.trim() || null;

        if (normalizedCnic) {
            const cnicExists = await prisma.patient.findFirst({
                where: {
                    cnic: normalizedCnic,
                    id: { not: patientId }
                }
            });

            if (cnicExists) {
                return res.status(409).json({
                    success: false,
                    message: 'This CNIC is already registered.'
                });
            }
        }

        const updatedPatient = await prisma.patient.update({
            where: { id: patientId },
            data: {
                phone: phone ?? null,
                cnic: normalizedCnic,
                gender: gender ?? null,
                dateOfBirth: dateOfBirth
                    ? new Date(dateOfBirth)
                    : null,
                address: address ?? null,
                bloodGroup: bloodGroup ?? null,
                user: {
                    update: {
                        ...(name !== undefined && { name: name.trim() }),
                        ...(normalizedEmail && { email: normalizedEmail })
                    }
                }
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });

        return res.status(200).json({
            success: true,
            message: 'Patient details updated successfully.',
            patient: updatedPatient
        });

    } catch (error) {
        console.error('Update patient error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to update patient details.'
        });
    }
};

module.exports = {
    createPatient,
    getAllPatients,
    updatePatient
};