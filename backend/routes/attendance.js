const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const { protect } = require('../middleware/auth');

// GET attendance records with filters
router.get('/', protect, async (req, res) => {
    try {
        const { course, student, date, status } = req.query;
        const query = {};
        if (course) query.course = course;
        if (student) query.student = student;
        if (status) query.status = status;
        if (date) {
            const start = new Date(date);
            start.setHours(0, 0, 0, 0);
            const end = new Date(date);
            end.setHours(23, 59, 59, 999);
            query.date = { $gte: start, $lte: end };
        }
        const records = await Attendance.find(query)
            .populate('student', 'firstName lastName studentId department')
            .populate('course', 'courseName courseCode')
            .sort({ date: -1 });
        res.json({ success: true, count: records.length, data: records });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET attendance summary for a student
router.get('/student/:studentId', protect, async (req, res) => {
    try {
        const records = await Attendance.find({ student: req.params.studentId })
            .populate('course', 'courseName courseCode');
        const total = records.length;
        const present = records.filter(r => r.status === 'Present').length;
        const absent = records.filter(r => r.status === 'Absent').length;
        const late = records.filter(r => r.status === 'Late').length;
        const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
        res.json({ success: true, data: { records, summary: { total, present, absent, late, percentage } } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// POST mark attendance (bulk)
router.post('/bulk', protect, async (req, res) => {
    try {
        const { courseId, date, attendanceData } = req.body;
        const results = [];
        for (const item of attendanceData) {
            try {
                const record = await Attendance.findOneAndUpdate(
                    { student: item.studentId, course: courseId, date: new Date(date) },
                    { status: item.status, markedBy: req.user._id, remarks: item.remarks },
                    { upsert: true, new: true }
                );
                results.push(record);
            } catch (err) {
                console.error(`Error for student ${item.studentId}: ${err.message}`);
            }
        }
        res.json({ success: true, message: `Attendance marked for ${results.length} students`, data: results });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// POST single attendance record
router.post('/', protect, async (req, res) => {
    try {
        const record = await Attendance.create({ ...req.body, markedBy: req.user._id });
        res.status(201).json({ success: true, message: 'Attendance marked', data: record });
    } catch (error) {
        if (error.code === 11000) return res.status(400).json({ success: false, message: 'Attendance already marked for this date' });
        res.status(400).json({ success: false, message: error.message });
    }
});

// GET today's stats
router.get('/today/stats', protect, async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const todayRecords = await Attendance.find({ date: { $gte: today, $lt: tomorrow } });
        const present = todayRecords.filter(r => r.status === 'Present').length;
        const absent = todayRecords.filter(r => r.status === 'Absent').length;
        const late = todayRecords.filter(r => r.status === 'Late').length;
        res.json({ success: true, data: { present, absent, late, total: todayRecords.length } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
