
const prisma = require('../prismaClient');

// ======================================
// 1. DOCTOR: CREATE A LAB TEST
// ======================================
const createLabTest = async (req, res) => {
    try {
        const { patientId, testName, description } = req.body;

        if (!patientId || !testName) {
            return res.status(400).json({
                success: false,
                message: 'Patient ID and test name are required.'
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

        const labTest = await prisma.labTest.create({
            data: {
                patientId: patient.id,
                doctorId: doctor.id,
                testName,
                description
            }
        });

        res.status(201).json({
            success: true,
            message: 'Laboratory test requested successfully.',
            labTest
        });

    } catch (error) {
        console.error('Create Lab Test Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while creating laboratory test.'
        });
    }
};


// ======================================
// 2. GET LAB TESTS
// ======================================
const getLabTests = async (req, res) => {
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
        }

        const labTests = await prisma.labTest.findMany({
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

        res.json({
            success: true,
            labTests
        });

    } catch (error) {
        console.error('Get Lab Tests Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching laboratory tests.'
        });
    }
};


// ======================================
// 3. LAB STAFF: UPDATE TEST RESULT
// ======================================
const updateLabResult = async (req, res) => {
    try {
        const { result } = req.body;
        const testId = Number(req.params.id);

        if (!result || !result.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Test result is required.'
            });
        }

        const existingTest = await prisma.labTest.findUnique({
            where: { id: testId }
        });

        if (!existingTest) {
            return res.status(404).json({
                success: false,
                message: 'Laboratory test not found.'
            });
        }

        const updatedTest = await prisma.labTest.update({
            where: { id: testId },
            data: {
                result: result.trim(),
                status: 'COMPLETED'
            }
        });

        res.json({
            success: true,
            message: 'Laboratory result updated successfully.',
            labTest: updatedTest
        });

    } catch (error) {
        console.error('Update Lab Result Error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating laboratory result.'
        });
    }
};


module.exports = {
    createLabTest,
    getLabTests,
    updateLabResult
};
