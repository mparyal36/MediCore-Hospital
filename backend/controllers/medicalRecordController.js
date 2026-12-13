
const prisma = require('../prismaClient');

// Create a medical record (Doctor only)
const createMedicalRecord = async (req, res) => {
    try {
        const {
            patientId,
            appointmentId,
            symptoms,
            diagnosis,
            notes,
            treatment
        } = req.body;

        if (!patientId || !symptoms || !diagnosis) {
            return res.status(400).json({
                success: false,
                message: 'Patient ID, symptoms and diagnosis are required.'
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

        if (appointmentId) {
            const appointment = await prisma.appointment.findFirst({
                where: {
                    id: Number(appointmentId),
                    patientId: Number(patientId),
                    doctorId: doctor.id
                }
            });

            if (!appointment) {
                return res.status(400).json({
                    success: false,
                    message: 'Appointment does not match this patient and doctor.'
                });
            }

            const existingRecord = await prisma.medicalRecord.findUnique({
                where: { appointmentId: Number(appointmentId) }
            });

            if (existingRecord) {
                return res.status(409).json({
                    success: false,
                    message: 'A medical record already exists for this appointment.'
                });
            }
        }

        const record = await prisma.medicalRecord.create({
            data: {
                patientId: Number(patientId),
                doctorId: doctor.id,
                appointmentId: appointmentId ? Number(appointmentId) : null,
                symptoms,
                diagnosis,
                notes: notes || null,
                treatment: treatment || null
            }
        });

        return res.status(201).json({
            success: true,
            message: 'Medical record created successfully.',
            record
        });

    } catch (error) {
        console.error('Medical record creation error:', error);

        return res.status(500).json({
            success: false,
            message: 'Medical record creation failed.'
        });
    }
};

// Get medical records
const getMedicalRecords = async (req, res) => {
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
        }

        if (req.user.role === 'PATIENT') {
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
            where.isReleased = true;
        }

        const records = await prisma.medicalRecord.findMany({
            where,
            include: {
                patient: {
                    include: {
                        user: {
                            select: {
                                name: true,
                                email: true
                            }
                        }
                    }
                },
                doctor: {
                    include: {
                        user: {
                            select: {
                                name: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        return res.json({
            success: true,
            records
        });

    } catch (error) {
        console.error('Medical records fetch error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to fetch medical records.'
        });
    }
};


// Release a medical record (Doctor only)
const releaseMedicalRecord = async (req, res) => {
    try {
        const recordId = Number(req.params.id);

        if (!Number.isInteger(recordId) || recordId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid medical record ID.'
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

        const record = await prisma.medicalRecord.findFirst({
            where: {
                id: recordId,
                doctorId: doctor.id
            }
        });

        if (!record) {
            return res.status(404).json({
                success: false,
                message: 'Medical record not found.'
            });
        }

        const updatedRecord = await prisma.medicalRecord.update({
            where: { id: recordId },
            data: { isReleased: true }
        });

        return res.json({
            success: true,
            message: 'Medical record released successfully.',
            record: updatedRecord
        });

    } catch (error) {
        console.error('Medical record release error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to release medical record.'
        });
    }
};

const updateMedicalRecord = async (req, res) => {
    try {
        const recordId = Number(req.params.id);
        const { symptoms, diagnosis, notes, treatment } = req.body;

        if (!Number.isInteger(recordId) || recordId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid medical record ID.'
            });
        }

        if (
            symptoms === undefined &&
            diagnosis === undefined &&
            notes === undefined &&
            treatment === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: 'Provide at least one field to update.'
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

        const record = await prisma.medicalRecord.findFirst({
            where: {
                id: recordId,
                doctorId: doctor.id
            }
        });

        if (!record) {
            return res.status(404).json({
                success: false,
                message: 'Medical record not found.'
            });
        }

        const updatedRecord = await prisma.medicalRecord.update({
            where: { id: recordId },
            data: {
                ...(symptoms !== undefined && { symptoms }),
                ...(diagnosis !== undefined && { diagnosis }),
                ...(notes !== undefined && { notes }),
                ...(treatment !== undefined && { treatment }),
                isReleased: false
            }
        });

        return res.json({
            success: true,
            message: 'Medical record updated successfully. Patient access has been paused until the doctor releases it again.',
            record: updatedRecord
        });

    } catch (error) {
        console.error('Medical record update error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to update medical record.'
        });
    }
};

module.exports = {
    createMedicalRecord,
    getMedicalRecords,
    releaseMedicalRecord,
    updateMedicalRecord
};