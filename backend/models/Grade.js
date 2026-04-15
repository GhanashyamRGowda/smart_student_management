const mongoose = require('mongoose');

const GradeSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    semester: {
        type: Number,
        required: true
    },
    examType: {
        type: String,
        enum: ['Internal 1', 'Internal 2', 'Mid Term', 'Final', 'Assignment', 'Lab'],
        required: true
    },
    marksObtained: {
        type: Number,
        required: true,
        min: 0
    },
    totalMarks: {
        type: Number,
        required: true,
        default: 100
    },
    grade: {
        type: String,
        enum: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F']
    },
    gradePoint: Number,
    remarks: String,
    markedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, { timestamps: true });

// Auto-calculate grade before saving
GradeSchema.pre('save', function(next) {
    const percentage = (this.marksObtained / this.totalMarks) * 100;
    if (percentage >= 90) { this.grade = 'A+'; this.gradePoint = 10; }
    else if (percentage >= 80) { this.grade = 'A'; this.gradePoint = 9; }
    else if (percentage >= 70) { this.grade = 'B+'; this.gradePoint = 8; }
    else if (percentage >= 60) { this.grade = 'B'; this.gradePoint = 7; }
    else if (percentage >= 50) { this.grade = 'C+'; this.gradePoint = 6; }
    else if (percentage >= 40) { this.grade = 'C'; this.gradePoint = 5; }
    else if (percentage >= 33) { this.grade = 'D'; this.gradePoint = 4; }
    else { this.grade = 'F'; this.gradePoint = 0; }
    next();
});

module.exports = mongoose.model('Grade', GradeSchema);
