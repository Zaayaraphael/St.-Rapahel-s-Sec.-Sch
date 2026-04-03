/**
 * Run once to seed the first Admin account:
 *   node backend/scripts/createAdmin.js
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';

const ADMIN = {
  firstName: 'Admin',
  lastName: 'User',
  email: 'admin@stpatricks.edu.ng',
  password: 'Admin@1234',   // change after first login
  role: 'Admin',
};

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('MONGODB_URI not set in .env');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('✅ DB connected:', uri.split('@')[1] || uri);

  const existing = await User.findOne({ email: ADMIN.email });
  if (existing) {
    console.log('ℹ️  Admin already exists:', ADMIN.email);
    await mongoose.disconnect();
    process.exit(0);
  }

  await User.create(ADMIN);
  console.log('✅ Admin created successfully');
  console.log('   Email   :', ADMIN.email);
  console.log('   Password:', ADMIN.password);
  console.log('   ⚠️  Change the password after first login!');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((e) => {
  console.error('❌ Seed failed:', e.message);
  process.exit(1);
});
