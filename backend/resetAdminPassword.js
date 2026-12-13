
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const readline = require('readline');

const prisma = new PrismaClient();

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.question('Enter your new Admin password: ', async (password) => {
    try {
        if (!password || password.length < 8) {
            console.log('Password must be at least 8 characters.');
            return;
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const result = await prisma.user.updateMany({
            where: {
                email: 'admin@clinic.com',
                role: 'ADMIN'
            },
            data: {
                password: hashedPassword
            }
        });

        if (result.count === 1) {
            console.log('Admin password updated successfully!');
        } else {
            console.log('Admin account not found or duplicate accounts exist.');
        }
    } catch (error) {
        console.log('Error:', error.message);
    } finally {
        rl.close();
        await prisma.$disconnect();
    }
});
