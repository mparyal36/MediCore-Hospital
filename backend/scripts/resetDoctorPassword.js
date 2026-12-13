require('dotenv').config();

const bcrypt = require('bcryptjs');
const prisma = require('../prismaClient');

async function resetDoctorPassword() {
    const email = 'fatima.doctor@clinic.com';
    const newPassword = 'Doctor@12345';

    try {
        const hashedPassword = await bcrypt.hash(newPassword, 12);

        const result = await prisma.user.updateMany({
            where: {
                email: email,
                role: 'DOCTOR'
            },
            data: {
                password: hashedPassword
            }
        });

        if (result.count === 0) {
            console.log('Doctor account not found.');
        } else {
            console.log('Doctor password reset successfully!');
            console.log('Email:', email);
            console.log('New password:', newPassword);
        }
    } catch (error) {
        console.error('Password reset failed:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

resetDoctorPassword();