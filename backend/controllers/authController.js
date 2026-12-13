
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prismaClient');

// USER REGISTRATION
const register = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            phone,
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
                message: 'Email is already registered.'
            });
        }

        let parsedDateOfBirth = null;

        if (dateOfBirth) {
            parsedDateOfBirth = new Date(dateOfBirth);

            if (Number.isNaN(parsedDateOfBirth.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid date of birth.'
                });
            }
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await prisma.user.create({
            data: {
                name: name.trim(),
                email: normalizedEmail,
                password: hashedPassword,
                role: 'PATIENT',
                patient: {
                    create: {
                        phone: phone || null,
                        gender: gender || null,
                        dateOfBirth: parsedDateOfBirth,
                        address: address || null,
                        bloodGroup: bloodGroup || null
                    }
                }
            },
            include: {
                patient: true
            }
        });

        return res.status(201).json({
            success: true,
            message: 'Patient registered successfully.',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            patient: user.patient
        });

    } catch (error) {
        console.error('Registration error:', error);

        return res.status(500).json({
            success: false,
            message: 'Registration failed.'
        });
    }
};


// USER LOGIN
const login = async (req, res) => {
    try {
        console.log('LOGIN REQUEST RECEIVED');
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required.'
            });
        }

        const user = await prisma.user.findUnique({
            where: {
                email: email.trim().toLowerCase()
            }
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );
        console.log('Login Debug:', {
            email: user.email,
            role: user.role,
            passwordValid: isPasswordValid
        });

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password.'
            });
        }

        // Create JWT token
        const token = jwt.sign(
            {
                userId: user.id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '30d'
            }
        );

        return res.status(200).json({
            success: true,
            message: 'Login successful.',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error);

        return res.status(500).json({
            success: false,
            message: 'Login failed.'
        });
    }
};


// ADMIN and RECEPTIONIST reset user passwords
const resetUserPassword = async (req, res) => {
    try {
        const targetUserId = Number(req.params.userId);
        const { newPassword } = req.body;

        // Validate user ID
        if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user ID.'
            });
        }

        // Validate new password
        if (!newPassword || newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'New password must be at least 8 characters.'
            });
        }

        // Find target user
        const targetUser = await prisma.user.findUnique({
            where: {
                id: targetUserId
            }
        });

        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        const requesterRole = req.user.role;

        // Admin can reset patient and staff passwords
        const adminAllowedRoles = [
            'PATIENT',
            'DOCTOR',
            'RECEPTIONIST',
            'LAB_STAFF'
        ];

        if (
            requesterRole === 'ADMIN' &&
            !adminAllowedRoles.includes(targetUser.role)
        ) {
            return res.status(403).json({
                success: false,
                message: 'Admin can reset patient and staff passwords only.'
            });
        }

        // Receptionist can reset patient passwords only
        if (
            requesterRole === 'RECEPTIONIST' &&
            targetUser.role !== 'PATIENT'
        ) {
            return res.status(403).json({
                success: false,
                message: 'Receptionist can reset patient passwords only.'
            });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 12);

        await prisma.user.update({
            where: {
                id: targetUserId
            },
            data: {
                password: hashedPassword
            }
        });

        return res.status(200).json({
            success: true,
            message: 'Password reset successfully.'
        });

    } catch (error) {
        console.error('Password reset error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to reset password.'
        });
    }
};

module.exports = {
    register,
    login,
    resetUserPassword
};
