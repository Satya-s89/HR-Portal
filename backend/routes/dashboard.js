const router = require('express').Router();
const { auth } = require('../middleware/auth');
const User = require('../models/User');
const Leave = require('../models/Leave');
const Attendance = require('../models/Attendance');
const Payroll = require('../models/Payroll');
const Recruitment = require('../models/Recruitment');
const Performance = require('../models/Performance');

router.get('/stats', auth, async (req, res) => {
  try {
    const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(); todayEnd.setHours(23, 59, 59, 999);

    const weekStart = new Date(); weekStart.setDate(weekStart.getDate() - 6); weekStart.setHours(0, 0, 0, 0);

    const [totalEmployees, pendingLeaves, todayAttendance, pendingPayroll, openJobs, performance, weekAttendanceRaw, allLeaves, recentLeaves, recentEmployees] = await Promise.all([
      User.countDocuments(),
      Leave.countDocuments({ status: 'Pending' }),
      Attendance.find({ date: { $gte: todayStart, $lte: todayEnd } }),
      Payroll.find({ status: 'Pending' }),
      Recruitment.countDocuments({ status: 'Open' }),
      Performance.find(),
      Attendance.find({ date: { $gte: weekStart } }),
      Leave.find(),
      Leave.find().sort({ createdAt: -1 }).limit(5).populate('employee', 'name department'),
      User.find().sort({ createdAt: -1 }).limit(5).select('-password'),
    ]);

    // Build week days array
    const weekDays = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dStart = new Date(d); dStart.setHours(0, 0, 0, 0);
      const dEnd = new Date(d); dEnd.setHours(23, 59, 59, 999);
      const dayRecords = weekAttendanceRaw.filter(a => {
        const ad = new Date(a.date);
        return ad >= dStart && ad <= dEnd;
      });
      weekDays.push({
        day: d.toLocaleString('default', { weekday: 'short' }),
        present: dayRecords.filter(a => a.status === 'Present' || a.status === 'Late').length,
        absent: dayRecords.filter(a => a.status === 'Absent').length,
      });
    }

    // Leave by type
    const leaveByType = ['Annual', 'Sick', 'Unpaid', 'Maternity', 'Paternity'].map(type => ({
      type,
      count: allLeaves.filter(l => l.type === type).length,
    }));

    const avgRating = performance.length
      ? (performance.reduce((a, p) => a + (p.rating || 0), 0) / performance.length).toFixed(1)
      : '0.0';

    const totalPayrollPending = pendingPayroll.reduce((a, p) => a + (p.netSalary || 0), 0);

    res.json({
      totalEmployees,
      pendingLeaves,
      presentToday: todayAttendance.filter(a => a.status === 'Present' || a.status === 'Late').length,
      pendingPayroll: pendingPayroll.length,
      openJobs,
      avgRating,
      totalPayrollPending,
      weekAttendance: weekDays,
      leaveByType,
      recentLeaves,
      recentEmployees,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
