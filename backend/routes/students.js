const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const { protect } = require('../middleware/auth');

// @route GET /api/students
router.get('/', protect, async (req, res) => {
    try {
        const { department, year, semester, status, search, page = 1, limit = 10 } = req.query;
        const query = {};

        if (department) query.department = department;
        if (year) query.year = year;
        if (semester) query.semester = semester;
        if (status) query.status = status;
        if (search) {
            query.$or = [
                { firstName: { $regex: search, $options: 'i' } },
                { lastName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { studentId: { $regex: search, $options: 'i' } }
            ];
        }

        const total = await Student.countDocuments(query);
        const students = await Student.find(query)
            .populate('enrolledCourses', 'courseName courseCode')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        res.json({
            success: true,
            count: students.length,
            total,
            pages: Math.ceil(total / limit),
            currentPage: parseInt(page),
            data: students
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route GET /api/students/stats
router.get('/stats', protect, async (req, res) => {
    try {
        const total = await Student.countDocuments();
        const active = await Student.countDocuments({ status: 'Active' });
        const byDepartment = await Student.aggregate([
            { $group: { _id: '$department', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);
        const byYear = await Student.aggregate([
            { $group: { _id: '$year', count: { $sum: 1 } } },
            { $sort: { _id: 1 } }
        ]);
        const recentStudents = await Student.find().sort({ createdAt: -1 }).limit(5);

        res.json({ success: true, data: { total, active, byDepartment, byYear, recentStudents } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route GET /api/students/:id
router.get('/:id', protect, async (req, res) => {
    try {
        const student = await Student.findById(req.params.id).populate('enrolledCourses');
        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
        res.json({ success: true, data: student });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route POST /api/students
router.post('/', protect, async (req, res) => {
    try {
        const student = await Student.create(req.body);
        res.status(201).json({ success: true, message: 'Student added successfully', data: student });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ success: false, message: 'Student with this email already exists' });
        }
        res.status(400).json({ success: false, message: error.message });
    }
});

// @route PUT /api/students/:id
router.put('/:id', protect, async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
            new: true, runValidators: true
        });
        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
        res.json({ success: true, message: 'Student updated successfully', data: student });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// @route DELETE /api/students/:id
router.delete('/:id', protect, async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);
        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
        res.json({ success: true, message: 'Student deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
