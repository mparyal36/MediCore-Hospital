const prisma = require('../prismaClient');

// ======================================
// 1. BOOK AN APPOINTMENT
// ======================================
const createAppointment = async (req, res) => {
    try {
        const { doctorId, date, reason, patientId } = req.body;

        if (!doctorId || !date) {
            return res.status(400).json({
                success: false,
                message: 'Doctor ID and appointment date are required.'
            });
        }

        const appointmentDate = new Date(date);
        const selectedDoctorId = Number(doctorId);

        if (
            !Number.isInteger(selectedDoctorId) ||
            selectedDoctorId <= 0 ||
            Number.isNaN(appointmentDate.getTime()) ||
            appointmentDate <= new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid doctor ID and future appointment date.'
            });
        }

        // Determine patient based on logged-in user role
        let targetPatient = null;

        if (req.user.role === 'PATIENT') {
            targetPatient = await prisma.patient.findUnique({
                where: { userId: req.user.userId }
            });
        } else if (['ADMIN', 'RECEPTIONIST'].includes(req.user.role)) {
            if (!patientId) {
                return res.status(400).json({
                    success: false,
                    message: 'Patient ID is required when booking on behalf of a patient.'
                });
            }
            targetPatient = await prisma.patient.findUnique({
                where: { id: Number(patientId) }
            });
        } else {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to book appointments.'
            });
        }

        if (!targetPatient) {
            return res.status(404).json({
                success: false,
                message: 'Patient profile not found.'
            });
        }

        const doctor = await prisma.doctor.findUnique({
            where: { id: selectedDoctorId }
        });

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: 'Doctor not found.'
            });
        }

        // FIXED: Check doctor's availability here during booking
        if (doctor.availabilityStatus !== 'AVAILABLE') {
            return res.status(409).json({
                success: false,
                message: doctor.availabilityNote
                    ? `Doctor is ${doctor.availabilityStatus}. ${doctor.availabilityNote}`
                    : `Doctor is currently ${doctor.availabilityStatus}. Please select another doctor.`
            });
        }

        const existingAppointment = await prisma.appointment.findFirst({
            where: {
                doctorId: selectedDoctorId,
                date: appointmentDate,
                status: { not: 'CANCELLED' }
            }
        });

        if (existingAppointment) {
            return res.status(409).json({
                success: false,
                message: 'This appointment slot is already booked.'
            });
        }

        const appointment = await prisma.appointment.create({
            data: {
                patientId: targetPatient.id,
                doctorId: selectedDoctorId,
                date: appointmentDate,
                reason: reason || null
            }
        });

        return res.status(201).json({
            success: true,
            message: 'Appointment booked successfully.',
            appointment
        });

    } catch (error) {
        console.error('Appointment booking error:', error);

        if (error.code === 'P2002') {
            return res.status(409).json({
                success: false,
                message: 'This time slot is unavailable for the selected doctor.'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Appointment booking failed.'
        });
    }
};


// ======================================
// 2. VIEW APPOINTMENTS
// ======================================
const getAppointments = async (req, res) => {
    try {
        let where = {};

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

        } else if (req.user.role === 'DOCTOR') {
            const doctor = await prisma.doctor.findUnique({
                where: { userId: req.user.userId }
            });

            if (!doctor) {
                return res.status(404).json({
                    success: false,
                    message: 'Doctor profile not found.'
                });
            }

            // FIXED: Removed availabilityStatus block so doctors on leave can still view their schedule
            where.doctorId = doctor.id;

        } else if (!['ADMIN', 'RECEPTIONIST'].includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Unauthorized access.'
            });
        }

        const appointments = await prisma.appointment.findMany({
            where,
            include: {
                patient: {
                    include: {
                        user: {
                            select: {
                                id: true,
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
                                id: true,
                                name: true,
                                email: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                date: 'asc'
            }
        });

        return res.json({
            success: true,
            total: appointments.length,
            appointments
        });

    } catch (error) {
        console.error('View appointments error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve appointments.'
        });
    }
};


// ======================================
// 3. UPDATE APPOINTMENT STATUS
// ======================================
const updateAppointmentStatus = async (req, res) => {
    try {
        const appointmentId = Number(req.params.id);
        const { status } = req.body;

        const allowedStatuses = [
            'CONFIRMED',
            'COMPLETED',
            'CANCELLED'
        ];

        if (
            !Number.isInteger(appointmentId) ||
            appointmentId <= 0 ||
            !allowedStatuses.includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid appointment ID or status.'
            });
        }

        const appointment = await prisma.appointment.findUnique({
            where: { id: appointmentId }
        });

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found.'
            });
        }

        // Patient can only cancel their own pending appointment
        if (req.user.role === 'PATIENT') {
            const patient = await prisma.patient.findUnique({
                where: { userId: req.user.userId }
            });

            if (
                !patient ||
                appointment.patientId !== patient.id ||
                status !== 'CANCELLED' ||
                appointment.status !== 'PENDING'
            ) {
                return res.status(403).json({
                    success: false,
                    message: 'You can only cancel your own pending appointment.'
                });
            }
        }

        // Doctor can update their own appointments
        else if (req.user.role === 'DOCTOR') {
            const doctor = await prisma.doctor.findUnique({
                where: { userId: req.user.userId }
            });

            if (
                !doctor ||
                appointment.doctorId !== doctor.id ||
                !['CONFIRMED', 'COMPLETED'].includes(status) ||
                appointment.status === 'CANCELLED' ||
                appointment.status === 'COMPLETED'
            ) {
                return res.status(403).json({
                    success: false,
                    message: 'You are not authorized to make this update.'
                });
            }
        }

        const updatedAppointment = await prisma.appointment.update({
            where: { id: appointmentId },
            data: { status }
        });

        return res.json({
            success: true,
            message: 'Appointment status updated successfully.',
            appointment: updatedAppointment
        });

    } catch (error) {
        console.error('Appointment update error:', error);

        return res.status(500).json({
            success: false,
            message: 'Appointment update failed.',
            error: error.message
        });
    }
};


// ======================================
// EXPORT FUNCTIONS
// ======================================
module.exports = {
    createAppointment,
    getAppointments,
    updateAppointmentStatus
};