const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const { protect } = require('../middleware/auth');

// GET all courses
router.get('/', protect, async (req, res) => {
    try {
        const { department, semester, search } = req.query;
        const query = {};
        if (department) query.department = department;
        if (semester) query.semester = semester;
        if (search) query.$or = [
            { courseName: { $regex: search, $options: 'i' } },
            { courseCode: { $regex: search, $options: 'i' } }
        ];
        const courses = await Course.find(query).populate('enrolledStudents', 'firstName lastName studentId');
        res.json({ success: true, count: courses.length, data: courses });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET single course
router.get('/:id', protect, async (req, res) => {
    try {
        const course = await Course.findById(req.params.id).populate('enrolledStudents');
        if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
        res.json({ success: true, data: course });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// POST create course
router.post('/', protect, async (req, res) => {
    try {
        const course = await Course.create(req.body);
        res.status(201).json({ success: true, message: 'Course created successfully', data: course });
    } catch (error) {
        if (error.code === 11000) return res.status(400).json({ success: false, message: 'Course code already exists' });
        res.status(400).json({ success: false, message: error.message });
    }
});

// PUT update course
router.put('/:id', protect, async (req, res) => {
    try {
        const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
        res.json({ success: true, message: 'Course updated successfully', data: course });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// DELETE course
router.delete('/:id', protect, async (req, res) => {
    try {
        const course = await Course.findByIdAndDelete(req.params.id);
        if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
        res.json({ success: true, message: 'Course deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
