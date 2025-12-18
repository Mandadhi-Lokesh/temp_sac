const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
const path = require('path');
const Admin = require('../models/Admin');

// Load env vars
dotenv.config({ path: path.join(__dirname, '../../.env') });

const createAdmin = async () => {
    try {
        // Connect to MongoDB
        const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/sac-booking';

        await mongoose.connect(mongoURI);
        console.log('Connected to MongoDB');

        const username = process.argv[2] || 'admin';
        const password = process.argv[3] || 'admin123';

        console.log(`Creating admin user: ${username}`);

        // Check if admin exists
        let admin = await Admin.findOne({ username });

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        if (admin) {
            console.log('Admin user already exists. Updating password...');
            admin.passwordHash = passwordHash;
            await admin.save();
            console.log('Admin password updated successfully');
        } else {
            admin = new Admin({
                username,
                passwordHash
            });
            await admin.save();
            console.log('Admin user created successfully');
        }

        console.log('-----------------------------------');
        console.log(`Username: ${username}`);
        console.log(`Password: ${password}`);
        console.log('-----------------------------------');

        process.exit(0);
    } catch (error) {
        console.error('Error creating admin:', error);
        process.exit(1);
    }
};

createAdmin();
