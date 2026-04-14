require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  const existing = await User.findOne({ email: 'admin@hrportal.com' });
  if (existing) { console.log('Admin already exists'); process.exit(0); }
  await User.create({ name: 'Admin User', email: 'admin@hrportal.com', password: 'admin123', role: 'Admin', department: 'HR', position: 'HR Manager' });
  console.log('✅ Admin created: admin@hrportal.com / admin123');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
