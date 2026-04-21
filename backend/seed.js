require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Leave = require('./models/Leave');
const Attendance = require('./models/Attendance');
const Payroll = require('./models/Payroll');
const Performance = require('./models/Performance');
const Recruitment = require('./models/Recruitment');
const Onboarding = require('./models/Onboarding');
const Notification = require('./models/Notification');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Leave.deleteMany({}),
    Attendance.deleteMany({}),
    Payroll.deleteMany({}),
    Performance.deleteMany({}),
    Recruitment.deleteMany({}),
    Onboarding.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  // Users
  const users = await Promise.all([
    new User({ name: 'Admin User', email: 'admin@hrportal.com', password: 'admin123', role: 'Admin', department: 'HR', position: 'HR Manager', phone: '+1 555 000 0001', status: 'Active' }).save(),
    new User({ name: 'Sarah Johnson', email: 'sarah@hrportal.com', password: 'pass123', role: 'Manager', department: 'Engineering', position: 'Engineering Manager', phone: '+1 555 000 0002', status: 'Active' }).save(),
    new User({ name: 'James Carter', email: 'james@hrportal.com', password: 'pass123', role: 'Employee', department: 'Engineering', position: 'Senior Developer', phone: '+1 555 000 0003', status: 'Active' }).save(),
    new User({ name: 'Emily Davis', email: 'emily@hrportal.com', password: 'pass123', role: 'Employee', department: 'Design', position: 'UI/UX Designer', phone: '+1 555 000 0004', status: 'Active' }).save(),
    new User({ name: 'Michael Brown', email: 'michael@hrportal.com', password: 'pass123', role: 'Employee', department: 'Marketing', position: 'Marketing Specialist', phone: '+1 555 000 0005', status: 'Active' }).save(),
    new User({ name: 'Olivia Wilson', email: 'olivia@hrportal.com', password: 'pass123', role: 'Employee', department: 'Finance', position: 'Financial Analyst', phone: '+1 555 000 0006', status: 'Active' }).save(),
    new User({ name: 'Liam Martinez', email: 'liam@hrportal.com', password: 'pass123', role: 'Employee', department: 'Engineering', position: 'Frontend Developer', phone: '+1 555 000 0007', status: 'Onboarding' }).save(),
    new User({ name: 'Sophia Lee', email: 'sophia@hrportal.com', password: 'pass123', role: 'Employee', department: 'HR', position: 'HR Coordinator', phone: '+1 555 000 0008', status: 'Active' }).save(),
  ]);

  const [admin, sarah, james, emily, michael, olivia, liam, sophia] = users;

  // Leave
  await Leave.insertMany([
    { employee: james._id, type: 'Annual', startDate: '2025-07-10', endDate: '2025-07-14', reason: 'Family vacation', status: 'Approved', reviewedBy: admin._id },
    { employee: emily._id, type: 'Sick', startDate: '2025-07-03', endDate: '2025-07-04', reason: 'Flu and fever', status: 'Approved', reviewedBy: sarah._id },
    { employee: michael._id, type: 'Annual', startDate: '2025-07-21', endDate: '2025-07-25', reason: 'Personal trip', status: 'Pending' },
    { employee: olivia._id, type: 'Unpaid', startDate: '2025-06-16', endDate: '2025-06-17', reason: 'Personal matters', status: 'Rejected', reviewedBy: admin._id },
    { employee: sophia._id, type: 'Sick', startDate: '2025-07-07', endDate: '2025-07-07', reason: 'Doctor appointment', status: 'Pending' },
    { employee: liam._id, type: 'Annual', startDate: '2025-08-01', endDate: '2025-08-05', reason: 'Holiday', status: 'Pending' },
  ]);

  // Attendance
  const today = new Date();
  const day = (offset) => { const d = new Date(today); d.setDate(d.getDate() - offset); return d; };
  const ci = (d, h, m) => { const dt = new Date(d); dt.setHours(h, m, 0); return dt; };
  const co = (d, h, m) => { const dt = new Date(d); dt.setHours(h, m, 0); return dt; };

  await Attendance.insertMany([
    { employee: james._id, date: day(0), checkIn: ci(day(0), 9, 2), checkOut: co(day(0), 17, 30), status: 'Present' },
    { employee: emily._id, date: day(0), checkIn: ci(day(0), 9, 45), checkOut: co(day(0), 18, 0), status: 'Late' },
    { employee: michael._id, date: day(0), checkIn: ci(day(0), 8, 55), checkOut: co(day(0), 17, 0), status: 'Present' },
    { employee: olivia._id, date: day(0), checkIn: ci(day(0), 9, 0), checkOut: co(day(0), 13, 0), status: 'Half-day' },
    { employee: sophia._id, date: day(0), status: 'Absent' },
    { employee: james._id, date: day(1), checkIn: ci(day(1), 9, 0), checkOut: co(day(1), 17, 30), status: 'Present' },
    { employee: emily._id, date: day(1), checkIn: ci(day(1), 9, 5), checkOut: co(day(1), 17, 45), status: 'Present' },
    { employee: michael._id, date: day(1), checkIn: ci(day(1), 9, 50), checkOut: co(day(1), 17, 0), status: 'Late' },
    { employee: olivia._id, date: day(1), checkIn: ci(day(1), 8, 58), checkOut: co(day(1), 17, 10), status: 'Present' },
    { employee: liam._id, date: day(1), checkIn: ci(day(1), 9, 10), checkOut: co(day(1), 17, 0), status: 'Present' },
    { employee: james._id, date: day(2), checkIn: ci(day(2), 9, 3), checkOut: co(day(2), 17, 30), status: 'Present' },
    { employee: emily._id, date: day(2), status: 'Absent' },
    { employee: michael._id, date: day(2), checkIn: ci(day(2), 9, 0), checkOut: co(day(2), 17, 0), status: 'Present' },
  ]);

  // Payroll
  await Payroll.insertMany([
    { employee: james._id, month: 6, year: 2025, basicSalary: 7000, allowances: 500, deductions: 300, netSalary: 7200, status: 'Paid', paidAt: new Date('2025-06-30') },
    { employee: emily._id, month: 6, year: 2025, basicSalary: 5500, allowances: 400, deductions: 250, netSalary: 5650, status: 'Paid', paidAt: new Date('2025-06-30') },
    { employee: michael._id, month: 6, year: 2025, basicSalary: 5000, allowances: 300, deductions: 200, netSalary: 5100, status: 'Paid', paidAt: new Date('2025-06-30') },
    { employee: olivia._id, month: 6, year: 2025, basicSalary: 6000, allowances: 450, deductions: 280, netSalary: 6170, status: 'Paid', paidAt: new Date('2025-06-30') },
    { employee: james._id, month: 7, year: 2025, basicSalary: 7000, allowances: 500, deductions: 300, netSalary: 7200, status: 'Pending' },
    { employee: emily._id, month: 7, year: 2025, basicSalary: 5500, allowances: 400, deductions: 250, netSalary: 5650, status: 'Pending' },
    { employee: michael._id, month: 7, year: 2025, basicSalary: 5000, allowances: 300, deductions: 200, netSalary: 5100, status: 'Pending' },
    { employee: olivia._id, month: 7, year: 2025, basicSalary: 6000, allowances: 450, deductions: 280, netSalary: 6170, status: 'Pending' },
    { employee: sophia._id, month: 7, year: 2025, basicSalary: 4500, allowances: 200, deductions: 150, netSalary: 4550, status: 'Pending' },
    { employee: liam._id, month: 7, year: 2025, basicSalary: 4800, allowances: 250, deductions: 180, netSalary: 4870, status: 'Pending' },
  ]);

  // Performance
  await Performance.insertMany([
    { employee: james._id, reviewer: sarah._id, period: 'Q2 2025', rating: 5, goals: 'Deliver new API integrations and improve test coverage to 80%.', achievements: 'Completed all API integrations ahead of schedule. Test coverage reached 85%.', feedback: 'James consistently exceeds expectations. A key contributor to the team.', status: 'Acknowledged' },
    { employee: emily._id, reviewer: admin._id, period: 'Q2 2025', rating: 4, goals: 'Redesign the onboarding flow and improve design system documentation.', achievements: 'Delivered a new onboarding flow with 30% better user satisfaction scores.', feedback: 'Emily brings creativity and attention to detail to every project.', status: 'Submitted' },
    { employee: michael._id, reviewer: admin._id, period: 'Q2 2025', rating: 3, goals: 'Launch Q2 campaign and grow social media engagement by 20%.', achievements: 'Campaign launched on time. Social engagement grew by 15%.', feedback: 'Good effort this quarter. Focus on hitting targets more consistently.', status: 'Submitted' },
    { employee: olivia._id, reviewer: admin._id, period: 'Q2 2025', rating: 4, goals: 'Complete financial audit and implement new reporting dashboard.', achievements: 'Audit completed with zero discrepancies. Dashboard live in June.', feedback: 'Olivia is highly reliable and detail-oriented.', status: 'Acknowledged' },
    { employee: liam._id, reviewer: sarah._id, period: 'Q2 2025', rating: 3, goals: 'Onboard and contribute to 2 frontend features.', achievements: 'Completed onboarding and delivered 1 feature independently.', feedback: 'Good start for a new team member. Keep building momentum.', status: 'Draft' },
  ]);

  // Recruitment
  await Recruitment.insertMany([
    {
      title: 'Senior Backend Engineer', department: 'Engineering', type: 'Full-time', status: 'Open',
      description: 'We are looking for an experienced backend engineer to join our growing team.',
      requirements: '5+ years Node.js, MongoDB, REST APIs, microservices experience.',
      postedBy: admin._id,
      applicants: [
        { name: 'Alex Turner', email: 'alex@email.com', status: 'Shortlisted' },
        { name: 'Nina Patel', email: 'nina@email.com', status: 'Interviewed' },
        { name: 'Chris Evans', email: 'chris@email.com', status: 'Applied' },
      ],
    },
    {
      title: 'Product Designer', department: 'Design', type: 'Full-time', status: 'Open',
      description: 'Join our design team to craft beautiful and intuitive user experiences.',
      requirements: '3+ years Figma, design systems, user research experience.',
      postedBy: admin._id,
      applicants: [
        { name: 'Mia Chen', email: 'mia@email.com', status: 'Hired' },
        { name: 'Jake Morris', email: 'jake@email.com', status: 'Rejected' },
      ],
    },
    {
      title: 'Marketing Manager', department: 'Marketing', type: 'Full-time', status: 'On Hold',
      description: 'Lead our marketing strategy and grow brand awareness.',
      requirements: '4+ years digital marketing, SEO, campaign management.',
      postedBy: admin._id,
      applicants: [
        { name: 'Laura Kim', email: 'laura@email.com', status: 'Applied' },
      ],
    },
    {
      title: 'Frontend Intern', department: 'Engineering', type: 'Internship', status: 'Open',
      description: 'A great opportunity for students to gain real-world React experience.',
      requirements: 'React basics, HTML/CSS, eager to learn.',
      postedBy: sarah._id,
      applicants: [
        { name: 'Tom Blake', email: 'tom@email.com', status: 'Shortlisted' },
        { name: 'Amy Scott', email: 'amy@email.com', status: 'Applied' },
        { name: 'Ryan Hall', email: 'ryan@email.com', status: 'Applied' },
      ],
    },
  ]);

  // Onboarding
  await Onboarding.insertMany([
    {
      employee: liam._id, type: 'Onboarding', notes: 'New hire starting July 2025.',
      tasks: [
        { title: 'Sign employment contract', completed: true, dueDate: new Date('2025-07-01') },
        { title: 'Set up workstation and accounts', completed: true, dueDate: new Date('2025-07-01') },
        { title: 'Complete HR orientation', completed: true, dueDate: new Date('2025-07-02') },
        { title: 'Meet with engineering team', completed: false, dueDate: new Date('2025-07-03') },
        { title: 'Complete security training', completed: false, dueDate: new Date('2025-07-07') },
      ],
    },
    {
      employee: sophia._id, type: 'Onboarding', notes: 'HR Coordinator onboarding.',
      tasks: [
        { title: 'Sign employment contract', completed: true, dueDate: new Date('2025-06-15') },
        { title: 'HR system access setup', completed: true, dueDate: new Date('2025-06-15') },
        { title: 'Shadow senior HR manager', completed: true, dueDate: new Date('2025-06-16') },
        { title: 'Complete compliance training', completed: true, dueDate: new Date('2025-06-20') },
      ],
    },
    {
      employee: michael._id, type: 'Offboarding', notes: 'Transitioning to new role.',
      tasks: [
        { title: 'Return company equipment', completed: false, dueDate: new Date('2025-07-31') },
        { title: 'Knowledge transfer documentation', completed: false, dueDate: new Date('2025-07-28') },
        { title: 'Exit interview', completed: false, dueDate: new Date('2025-07-30') },
        { title: 'Revoke system access', completed: false, dueDate: new Date('2025-07-31') },
      ],
    },
  ]);

  // Notifications
  await Notification.insertMany([
    { user: admin._id, title: 'New Leave Request', message: 'Michael Brown requested Annual leave', type: 'leave', read: false },
    { user: admin._id, title: 'New Leave Request', message: 'Sophia Lee requested Sick leave', type: 'leave', read: false },
    { user: admin._id, title: 'Payroll Due', message: 'July 2025 payroll has 6 pending records', type: 'payroll', read: false },
    { user: admin._id, title: 'New Applicant', message: 'Chris Evans applied for Senior Backend Engineer', type: 'recruitment', read: true },
    { user: admin._id, title: 'Performance Review', message: 'Liam Martinez review is in Draft status', type: 'performance', read: true },
    { user: james._id, title: 'Leave Approved', message: 'Your Annual leave request has been approved', type: 'leave', read: false },
    { user: emily._id, title: 'Leave Approved', message: 'Your Sick leave request has been approved', type: 'leave', read: false },
    { user: michael._id, title: 'Leave Pending', message: 'Your Annual leave request is under review', type: 'leave', read: true },
    { user: james._id, title: 'Payroll Processed', message: 'Your June 2025 salary has been paid', type: 'payroll', read: false },
  ]);

  console.log('✅ All mock data seeded successfully');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
