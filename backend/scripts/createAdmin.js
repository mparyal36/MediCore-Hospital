require('dotenv').config();

const bcrypt = require('bcryptjs');
const prisma = require('../prismaClient');

async function createAdmin() {
    try {
        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!name || !email || !password) {
            throw new Error('Admin details are missing from .env');
        }

        if (password.length < 12) {
            throw new Error('Admin password must be at least 12 characters.');
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await prisma.user.findUnique({
            where: { email: normalizedEmail }
        });

        if (existingUser) {
            throw new Error('This email is already registered.');
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const admin = await prisma.user.create({
            data: {
                name: name.trim(),
                email: normalizedEmail,
                password: hashedPassword,
                role: 'ADMIN'
            }
        });

        console.log('Admin account created successfully!');
        console.log('Admin ID:', admin.id);
        console.log('Admin Name:', admin.name);
        console.log('Admin Email:', admin.email);
        console.log('Admin Role:', admin.role);

    } finally {
        await prisma.$disconnect();
    }
}

createAdmin().catch(error => {
    console.error('Admin creation failed:', error.message);
    process.exitCode = 1;
});
