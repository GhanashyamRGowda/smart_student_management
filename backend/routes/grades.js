const express = require('express');
const router = express.Router();
const Grade = require('../models/Grade');
const { protect } = require('../middleware/auth');

// GET all grades with filters
router.get('/', protect, async (req, res) => {
    try {
        const { student, course, semester, examType } = req.query;
        const query = {};
        if (student) query.student = student;
        if (course) query.course = course;
        if (semester) query.semester = semester;
        if (examType) query.examType = examType;
        const grades = await Grade.find(query)
            .populate('student', 'firstName lastName studentId department')
            .populate('course', 'courseName courseCode credits')
            .sort({ createdAt: -1 });
        res.json({ success: true, count: grades.length, data: grades });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// GET student report card (SGPA/CGPA)
router.get('/report/:studentId', protect, async (req, res) => {
    try {
        const grades = await Grade.find({ student: req.params.studentId })
            .populate('course', 'courseName courseCode credits');
        
        const semesterMap = {};
        grades.forEach(g => {
            if (!semesterMap[g.semester]) semesterMap[g.semester] = [];
            semesterMap[g.semester].push(g);
        });

        const semesterReports = Object.keys(semesterMap).map(sem => {
            const semGrades = semesterMap[sem];
            let totalCredits = 0, weightedPoints = 0;
            semGrades.forEach(g => {
                const credits = g.course?.credits || 3;
                totalCredits += credits;
                weightedPoints += g.gradePoint * credits;
            });
            const sgpa = totalCredits > 0 ? (weightedPoints / totalCredits).toFixed(2) : 0;
            return { semester: sem, grades: semGrades, sgpa, totalCredits };
        });

        const allGPA = semesterReports.map(s => parseFloat(s.sgpa));
        const cgpa = allGPA.length > 0 ? (allGPA.reduce((a, b) => a + b, 0) / allGPA.length).toFixed(2) : 0;

        res.json({ success: true, data: { semesterReports, cgpa } });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// POST add grade
router.post('/', protect, async (req, res) => {
    try {
        const grade = await Grade.create({ ...req.body, markedBy: req.user._id });
        res.status(201).json({ success: true, message: 'Grade added successfully', data: grade });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// PUT update grade
router.put('/:id', protect, async (req, res) => {
    try {
        const grade = await Grade.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!grade) return res.status(404).json({ success: false, message: 'Grade not found' });
        res.json({ success: true, message: 'Grade updated', data: grade });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
});

// DELETE grade
router.delete('/:id', protect, async (req, res) => {
    try {
        await Grade.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'Grade deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
