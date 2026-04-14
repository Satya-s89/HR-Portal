require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/employees', require('./routes/employees'));
app.use('/api/leave', require('./routes/leave'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/payroll', require('./routes/payroll'));
app.use('/api/onboarding', require('./routes/onboarding'));
app.use('/api/performance', require('./routes/performance'));
app.use('/api/recruitment', require('./routes/recruitment'));

app.listen(process.env.PORT, () => console.log(`Server running on port ${process.env.PORT}`));
