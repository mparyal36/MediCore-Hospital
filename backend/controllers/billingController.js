
const prisma = require('../prismaClient');

// ======================================
// 1. CREATE A BILL
// Admin and Receptionist
// ======================================

const createBill = async (req, res) => {
    try {
        const {
            patientId,
            description,
            totalAmount,
            labTestId,
            appointmentId
        } = req.body;

        if (!patientId || !description) {
            return res.status(400).json({
                success: false,
                message: 'Patient ID and description are required.'
            });
        }

        const parsedPatientId = Number(patientId);
        const parsedAppointmentId = appointmentId
            ? Number(appointmentId)
            : null;
        const parsedLabTestId = labTestId
            ? Number(labTestId)
            : null;

        if (
            !Number.isInteger(parsedPatientId) ||
            parsedPatientId <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please enter a valid patient ID.'
            });
        }

        // A bill must be for either an appointment or a lab test.
        if (
            (parsedAppointmentId && parsedLabTestId) ||
            (!parsedAppointmentId && !parsedLabTestId)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Select either an appointment or a laboratory test.'
            });
        }

        const patient = await prisma.patient.findUnique({
            where: { id: parsedPatientId }
        });

        if (!patient) {
            return res.status(404).json({
                success: false,
                message: 'Patient not found.'
            });
        }

        let parsedAmount;

        // Consultation bill: get fee from the appointment's doctor.
        if (parsedAppointmentId) {
            if (
                !Number.isInteger(parsedAppointmentId) ||
                parsedAppointmentId <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please select a valid appointment.'
                });
            }

            const appointment = await prisma.appointment.findUnique({
                where: { id: parsedAppointmentId },
                include: {
                    doctor: true
                }
            });

            if (
                !appointment ||
                appointment.patientId !== parsedPatientId
            ) {
                return res.status(404).json({
                    success: false,
                    message: 'Appointment not found for this patient.'
                });
            }

            const existingBill = await prisma.bill.findUnique({
                where: {
                    appointmentId: parsedAppointmentId
                }
            });

            if (existingBill) {
                return res.status(409).json({
                    success: false,
                    message: 'A bill already exists for this appointment.'
                });
            }

            parsedAmount = Number(
                appointment.doctor.consultationFee
            );

            if (
                !Number.isFinite(parsedAmount) ||
                parsedAmount <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'The selected doctor has no valid consultation fee.'
                });
            }
        }

        // Laboratory bill: keep the existing amount entry behavior.
        if (parsedLabTestId) {
            parsedAmount = Number(totalAmount);

            if (
                !Number.isInteger(parsedLabTestId) ||
                parsedLabTestId <= 0 ||
                !Number.isFinite(parsedAmount) ||
                parsedAmount <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Please enter a valid laboratory bill amount.'
                });
            }

            const test = await prisma.labTest.findUnique({
                where: { id: parsedLabTestId }
            });

            if (
                !test ||
                test.patientId !== parsedPatientId
            ) {
                return res.status(404).json({
                    success: false,
                    message: 'Laboratory test not found for this patient.'
                });
            }

            const existingBill = await prisma.bill.findUnique({
                where: {
                    labTestId: parsedLabTestId
                }
            });

            if (existingBill) {
                return res.status(409).json({
                    success: false,
                    message: 'A bill already exists for this laboratory test.'
                });
            }
        }

        const bill = await prisma.bill.create({
            data: {
                patientId: parsedPatientId,
                createdById: req.user.userId,
                appointmentId: parsedAppointmentId,
                labTestId: parsedLabTestId,
                billNumber: `BILL-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                description,
                totalAmount: parsedAmount
            },
            include: {
                patient: {
                    include: {
                        user: true
                    }
                },
                createdBy: true
            }
        });

        return res.status(201).json({
            success: true,
            message: 'Bill created successfully.',
            bill
        });

    } catch (error) {
        console.error('Create Bill Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to create bill.'
        });
    }
};


// ======================================
// 2. GET BILLS
// Admin and Receptionist see all bills.
// Patient sees own bills.
// ======================================

const getBills = async (req, res) => {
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
        }

        const bills = await prisma.bill.findMany({
            where,
            include: {
                patient: {
                    include: {
                        user: true
                    }
                },
                createdBy: true,
                payments: {
                    include: {
                        receivedBy: true
                    },
                    orderBy: {
                        createdAt: 'desc'
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        return res.status(200).json({
            success: true,
            bills
        });

    } catch (error) {
        console.error('Get Bills Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to load bills.'
        });
    }
};


// ======================================
// 3. RECORD A PAYMENT
// Admin and Receptionist
// ======================================

const recordPayment = async (req, res) => {
    try {
        const billId = Number(req.params.id);
        const { amount, paymentMethod, transactionReference } = req.body;

        const paymentAmount = Number(amount);

        if (
            !Number.isInteger(billId) ||
            billId <= 0 ||
            !Number.isFinite(paymentAmount) ||
            paymentAmount <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid bill ID and payment amount.'
            });
        }

        const bill = await prisma.bill.findUnique({
            where: { id: billId }
        });

        if (!bill) {
            return res.status(404).json({
                success: false,
                message: 'Bill not found.'
            });
        }

        const total = Number(bill.totalAmount);
        const alreadyPaid = Number(bill.paidAmount);
        const remaining = total - alreadyPaid;

        if (paymentAmount > remaining) {
            return res.status(400).json({
                success: false,
                message: `Payment cannot exceed remaining balance of Rs. ${remaining.toFixed(2)}.`
            });
        }

        const newPaidAmount = Number((alreadyPaid + paymentAmount).toFixed(2));

        const newStatus =
            newPaidAmount >= total
                ? 'PAID'
                : 'PARTIAL';

        const result = await prisma.$transaction(async (tx) => {
            const updatedBill = await tx.bill.update({
                where: { id: billId },
                data: {
                    paidAmount: newPaidAmount,
                    status: newStatus
                }
            });

            const payment = await tx.payment.create({
                data: {
                    billId,
                    amount: paymentAmount,
                    paymentMethod: paymentMethod || 'CASH',
                    transactionReference: transactionReference || null,
                    receivedById: req.user.userId
                }
            });

            return { updatedBill, payment };
        });

        return res.status(201).json({
            success: true,
            message: 'Payment recorded successfully.',
            bill: result.updatedBill,
            payment: result.payment
        });

    } catch (error) {
        console.error('Record Payment Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to record payment.'
        });
    }
};


module.exports = {
    createBill,
    getBills,
    recordPayment
};
