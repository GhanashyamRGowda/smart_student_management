const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
    studentId: {
        type: String,
        unique: true,
        required: true
    },
    firstName: {
        type: String,
        required: [true, 'First name is required'],
        trim: true
    },
    lastName: {
        type: String,
        required: [true, 'Last name is required'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true
    },
    phone: {
        type: String,
        required: [true, 'Phone number is required']
    },
    dateOfBirth: {
        type: Date,
        required: [true, 'Date of birth is required']
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other'],
        required: true
    },
    bloodGroup: {
        type: String,
        enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
    },
    photo: {
        type: String,
        default: ''
    },
    // Academic Info
    department: {
        type: String,
        required: [true, 'Department is required'],
        enum: [
            'Computer Science',
            'Information Technology',
            'Electronics',
            'Mechanical',
            'Civil',
            'Mathematics',
            'Physics',
            'Chemistry',
            'Commerce',
            'Arts'
        ]
    },
    semester: {
        type: Number,
        required: true,
        min: 1,
        max: 8
    },
    year: {
        type: Number,
        required: true,
        min: 1,
        max: 4
    },
    section: {
        type: String,
        enum: ['A', 'B', 'C', 'D']
    },
    enrollmentDate: {
        type: Date,
        default: Date.now
    },
    enrolledCourses: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course'
    }],
    // Address
    address: {
        street: String,
        city: String,
        state: String,
        pincode: String,
        country: { type: String, default: 'India' }
    },
    // Parent/Guardian Info
    parentName: {
        type: String,
        required: [true, 'Parent/Guardian name is required']
    },
    parentPhone: {
        type: String,
        required: [true, 'Parent/Guardian phone is required']
    },
    parentEmail: String,
    parentRelation: {
        type: String,
        enum: ['Father', 'Mother', 'Guardian'],
        default: 'Father'
    },
    // Status
    status: {
        type: String,
        enum: ['Active', 'Inactive', 'Graduated', 'Suspended', 'On Leave'],
        default: 'Active'
    },
    // Extra-curricular
    activities: [String],
    achievements: [String]
}, { timestamps: true });

// Auto-generate student ID
StudentSchema.pre('validate', async function(next) {
    if (!this.studentId) {
        const count = await mongoose.model('Student').countDocuments();
        const year = new Date().getFullYear().toString().slice(-2);
        this.studentId = `STU${year}${String(count + 1001).padStart(4, '0')}`;
    }
    next();
});

// Virtual for full name
StudentSchema.virtual('fullName').get(function() {
    return `${this.firstName} ${this.lastName}`;
});

module.exports = mongoose.model('Student', StudentSchema);
