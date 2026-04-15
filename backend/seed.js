const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Student = require('./models/Student');
const Course = require('./models/Course');
const Attendance = require('./models/Attendance');
const Grade = require('./models/Grade');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/student_management';

const departments = [
    'Computer Science', 'Information Technology', 'Electronics',
    'Mechanical', 'Mathematics', 'Physics', 'Chemistry', 'Commerce'
];

const courses = [
    { courseCode: 'CS101', courseName: 'Introduction to Programming', department: 'Computer Science', semester: 1, credits: 4, instructor: 'Prof. Ramesh Patel', instructorEmail: 'ramesh@college.edu', schedule: { days: ['Mon','Wed','Fri'], time: '09:00 - 10:00 AM', room: 'Lab 101' }, maxStudents: 60 },
    { courseCode: 'CS201', courseName: 'Data Structures & Algorithms', department: 'Computer Science', semester: 3, credits: 4, instructor: 'Prof. Anita Shah', instructorEmail: 'anita@college.edu', schedule: { days: ['Tue','Thu'], time: '11:00 - 12:30 PM', room: 'Room 202' }, maxStudents: 55 },
    { courseCode: 'CS301', courseName: 'Database Management Systems', department: 'Computer Science', semester: 5, credits: 3, instructor: 'Prof. Vijay Mehta', instructorEmail: 'vijay@college.edu', schedule: { days: ['Mon','Wed'], time: '02:00 - 03:30 PM', room: 'Lab 302' }, maxStudents: 50 },
    { courseCode: 'CS401', courseName: 'Machine Learning', department: 'Computer Science', semester: 7, credits: 4, instructor: 'Dr. Priya Desai', instructorEmail: 'priya@college.edu', schedule: { days: ['Tue','Thu','Sat'], time: '10:00 - 11:00 AM', room: 'Room 401' }, maxStudents: 45 },
    { courseCode: 'IT201', courseName: 'Web Technologies', department: 'Information Technology', semester: 3, credits: 3, instructor: 'Prof. Suresh Joshi', instructorEmail: 'suresh@college.edu', schedule: { days: ['Mon','Wed','Fri'], time: '01:00 - 02:00 PM', room: 'Lab 201' }, maxStudents: 60 },
    { courseCode: 'MATH101', courseName: 'Engineering Mathematics I', department: 'Mathematics', semester: 1, credits: 4, instructor: 'Prof. Kavita Nair', instructorEmail: 'kavita@college.edu', schedule: { days: ['Mon','Tue','Wed','Thu'], time: '08:00 - 09:00 AM', room: 'Room 101' }, maxStudents: 80 },
    { courseCode: 'PHY101', courseName: 'Engineering Physics', department: 'Physics', semester: 1, credits: 3, instructor: 'Dr. Ravi Kumar', instructorEmail: 'ravi@college.edu', schedule: { days: ['Tue','Thu'], time: '03:00 - 04:30 PM', room: 'Physics Lab' }, maxStudents: 60 },
    { courseCode: 'EC201', courseName: 'Digital Electronics', department: 'Electronics', semester: 3, credits: 4, instructor: 'Prof. Deepak Sharma', instructorEmail: 'deepak@college.edu', schedule: { days: ['Mon','Wed','Fri'], time: '10:00 - 11:00 AM', room: 'EC Lab 101' }, maxStudents: 55 },
];

const studentData = [
    { firstName: 'Rahul', lastName: 'Sharma', email: 'rahul.sharma@college.edu', phone: '9876543210', dateOfBirth: '2003-05-15', gender: 'Male', bloodGroup: 'B+', department: 'Computer Science', year: 3, semester: 5, section: 'A', parentName: 'Suresh Sharma', parentPhone: '9876543200', parentRelation: 'Father', address: { street: '12 Gandhi Nagar', city: 'Ahmedabad', state: 'Gujarat', pincode: '380001' } },
    { firstName: 'Priya', lastName: 'Patel', email: 'priya.patel@college.edu', phone: '9876543211', dateOfBirth: '2004-08-22', gender: 'Female', bloodGroup: 'A+', department: 'Information Technology', year: 2, semester: 3, section: 'B', parentName: 'Mahesh Patel', parentPhone: '9876543201', parentRelation: 'Father', address: { street: '45 Satellite Road', city: 'Ahmedabad', state: 'Gujarat', pincode: '380015' } },
    { firstName: 'Amit', lastName: 'Joshi', email: 'amit.joshi@college.edu', phone: '9876543212', dateOfBirth: '2003-11-10', gender: 'Male', bloodGroup: 'O+', department: 'Electronics', year: 3, semester: 5, section: 'A', parentName: 'Rakesh Joshi', parentPhone: '9876543202', parentRelation: 'Father', address: { street: '7 Navrangpura', city: 'Ahmedabad', state: 'Gujarat', pincode: '380009' } },
    { firstName: 'Sneha', lastName: 'Desai', email: 'sneha.desai@college.edu', phone: '9876543213', dateOfBirth: '2005-02-28', gender: 'Female', bloodGroup: 'AB+', department: 'Computer Science', year: 1, semester: 1, section: 'C', parentName: 'Nilesh Desai', parentPhone: '9876543203', parentRelation: 'Father', address: { street: '23 Vastrapur', city: 'Ahmedabad', state: 'Gujarat', pincode: '380054' } },
    { firstName: 'Vikram', lastName: 'Singh', email: 'vikram.singh@college.edu', phone: '9876543214', dateOfBirth: '2002-07-04', gender: 'Male', bloodGroup: 'A-', department: 'Mechanical', year: 4, semester: 7, section: 'B', parentName: 'Ajay Singh', parentPhone: '9876543204', parentRelation: 'Father', address: { street: '89 Bopal', city: 'Ahmedabad', state: 'Gujarat', pincode: '380058' } },
    { firstName: 'Ananya', lastName: 'Mehta', email: 'ananya.mehta@college.edu', phone: '9876543215', dateOfBirth: '2004-12-19', gender: 'Female', bloodGroup: 'B-', department: 'Mathematics', year: 2, semester: 3, section: 'A', parentName: 'Sanjay Mehta', parentPhone: '9876543205', parentRelation: 'Father', address: { street: '56 Prahlad Nagar', city: 'Ahmedabad', state: 'Gujarat', pincode: '380015' } },
    { firstName: 'Rohan', lastName: 'Gupta', email: 'rohan.gupta@college.edu', phone: '9876543216', dateOfBirth: '2003-03-30', gender: 'Male', bloodGroup: 'O-', department: 'Computer Science', year: 3, semester: 5, section: 'B', parentName: 'Pankaj Gupta', parentPhone: '9876543206', parentRelation: 'Father', address: { street: '34 Thaltej', city: 'Ahmedabad', state: 'Gujarat', pincode: '380059' } },
    { firstName: 'Kavya', lastName: 'Nair', email: 'kavya.nair@college.edu', phone: '9876543217', dateOfBirth: '2004-06-14', gender: 'Female', bloodGroup: 'A+', department: 'Physics', year: 2, semester: 3, section: 'A', parentName: 'Sunil Nair', parentPhone: '9876543207', parentRelation: 'Father', address: { street: '67 South Bopal', city: 'Ahmedabad', state: 'Gujarat', pincode: '380058' } },
    { firstName: 'Arjun', lastName: 'Kumar', email: 'arjun.kumar@college.edu', phone: '9876543218', dateOfBirth: '2003-09-05', gender: 'Male', bloodGroup: 'B+', department: 'Chemistry', year: 3, semester: 5, section: 'C', parentName: 'Ramesh Kumar', parentPhone: '9876543208', parentRelation: 'Father', address: { street: '12 Gota', city: 'Ahmedabad', state: 'Gujarat', pincode: '382481' } },
    { firstName: 'Pooja', lastName: 'Shah', email: 'pooja.shah@college.edu', phone: '9876543219', dateOfBirth: '2005-01-20', gender: 'Female', bloodGroup: 'AB-', department: 'Commerce', year: 1, semester: 1, section: 'D', parentName: 'Niren Shah', parentPhone: '9876543209', parentRelation: 'Father', address: { street: '45 Chandkheda', city: 'Ahmedabad', state: 'Gujarat', pincode: '382424' } },
    { firstName: 'Harsh', lastName: 'Trivedi', email: 'harsh.trivedi@college.edu', phone: '9876543220', dateOfBirth: '2002-04-11', gender: 'Male', bloodGroup: 'O+', department: 'Information Technology', year: 4, semester: 7, section: 'A', status: 'Active', parentName: 'Bharat Trivedi', parentPhone: '9876543210', parentRelation: 'Father', address: { street: '78 Maninagar', city: 'Ahmedabad', state: 'Gujarat', pincode: '380008' } },
    { firstName: 'Nidhi', lastName: 'Chauhan', email: 'nidhi.chauhan@college.edu', phone: '9876543221', dateOfBirth: '2004-10-03', gender: 'Female', bloodGroup: 'B+', department: 'Electronics', year: 2, semester: 3, section: 'B', parentName: 'Lalit Chauhan', parentPhone: '9876543211', parentRelation: 'Father', address: { street: '23 Naroda', city: 'Ahmedabad', state: 'Gujarat', pincode: '382330' } },
    { firstName: 'Karan', lastName: 'Malhotra', email: 'karan.malhotra@college.edu', phone: '9876543222', dateOfBirth: '2003-07-25', gender: 'Male', bloodGroup: 'A+', department: 'Computer Science', year: 3, semester: 5, section: 'A', status: 'On Leave', parentName: 'Deepak Malhotra', parentPhone: '9876543212', parentRelation: 'Father', address: { street: '90 Nikol', city: 'Ahmedabad', state: 'Gujarat', pincode: '382350' } },
    { firstName: 'Divya', lastName: 'Pillai', email: 'divya.pillai@college.edu', phone: '9876543223', dateOfBirth: '2004-03-17', gender: 'Female', bloodGroup: 'O+', department: 'Mathematics', year: 2, semester: 4, section: 'B', parentName: 'Rajan Pillai', parentPhone: '9876543213', parentRelation: 'Father', address: { street: '56 Isanpur', city: 'Ahmedabad', state: 'Gujarat', pincode: '382443' } },
    { firstName: 'Siddharth', lastName: 'Verma', email: 'siddharth.verma@college.edu', phone: '9876543224', dateOfBirth: '2002-11-28', gender: 'Male', bloodGroup: 'B-', department: 'Mechanical', year: 4, semester: 8, section: 'C', parentName: 'Anil Verma', parentPhone: '9876543214', parentRelation: 'Father', address: { street: '34 Odhav', city: 'Ahmedabad', state: 'Gujarat', pincode: '382415' } },
];

const examTypes = ['Internal 1', 'Internal 2', 'Mid Term', 'Final'];

async function seedDB() {
    try {
        console.log('🔌 Connecting to MongoDB...');
        await mongoose.connect(MONGO_URI);
        console.log('✅ Connected!\n');

        // Clear existing data
        console.log('🧹 Clearing existing data...');
        await Promise.all([
            User.deleteMany({}),
            Student.deleteMany({}),
            Course.deleteMany({}),
            Attendance.deleteMany({}),
            Grade.deleteMany({})
        ]);
        console.log('✅ Cleared!\n');

        // Seed admin user
        console.log('👤 Creating admin user...');
        const admin = await User.create({
            fullName: 'Admin User',
            username: 'admin',
            email: 'admin@edutrack.com',
            password: 'admin123',
            role: 'admin'
        });
        console.log('✅ Admin created: admin / admin123\n');

        // Seed courses
        console.log('📚 Seeding courses...');
        const createdCourses = await Course.insertMany(courses);
        console.log(`✅ ${createdCourses.length} courses created\n`);

        // Seed students
        console.log('👥 Seeding students...');
        const createdStudents = [];
        const yr = new Date().getFullYear().toString().slice(-2);
        for (let i = 0; i < studentData.length; i++) {
            const s = studentData[i];
            const studentId = 'STU' + yr + String(i + 1001).padStart(4, '0');
            const student = new Student({ ...s, studentId, status: s.status || 'Active' });
            await student.save();
            createdStudents.push(student);
        }
        console.log(`✅ ${createdStudents.length} students created\n`);

        // Seed attendance (last 30 days)
        console.log('📅 Seeding attendance records...');
        const attRecords = [];
        const csSem5Students = createdStudents.filter(s => s.department === 'Computer Science' && s.semester === 5);
        const cs301 = createdCourses.find(c => c.courseCode === 'CS301');
        const cs201 = createdCourses.find(c => c.courseCode === 'CS201');

        for (let day = 29; day >= 0; day--) {
            const date = new Date();
            date.setDate(date.getDate() - day);
            if (date.getDay() === 0 || date.getDay() === 6) continue; // skip weekends

            for (const student of csSem5Students) {
                const rand = Math.random();
                const status = rand > 0.15 ? 'Present' : rand > 0.05 ? 'Late' : 'Absent';
                if (cs301) {
                    attRecords.push({ student: student._id, course: cs301._id, date: new Date(date), status, markedBy: admin._id });
                }
            }
        }

        // Today's attendance
        const today = new Date();
        today.setHours(10, 0, 0, 0);
        for (const student of createdStudents.slice(0, 8)) {
            const statuses = ['Present','Present','Present','Present','Present','Absent','Late','Present'];
            const idx = createdStudents.indexOf(student);
            if (cs301) {
                attRecords.push({ student: student._id, course: cs301._id, date: today, status: statuses[idx] || 'Present', markedBy: admin._id });
            }
        }

        if (attRecords.length) {
            await Attendance.insertMany(attRecords, { ordered: false }).catch(() => {});
        }
        console.log(`✅ ${attRecords.length} attendance records created\n`);

        // Seed grades
        console.log('🏆 Seeding grades...');
        const gradeRecords = [];
        for (const student of createdStudents) {
            const studentCourses = createdCourses.filter(c => c.department === student.department || c.department === 'Mathematics');
            for (const course of studentCourses.slice(0, 2)) {
                for (const examType of examTypes) {
                    const total = examType === 'Final' ? 100 : examType === 'Mid Term' ? 50 : 30;
                    const base = 60 + Math.floor(Math.random() * 35);
                    const marks = Math.min(Math.floor((base / 100) * total), total);
                    gradeRecords.push({
                        student: student._id,
                        course: course._id,
                        semester: student.semester,
                        examType,
                        marksObtained: marks,
                        totalMarks: total,
                        markedBy: admin._id
                    });
                }
            }
        }
        // Save grades one by one so the pre-save hook runs (auto grade calculation)
        for (const g of gradeRecords) {
            const grade = new Grade(g);
            await grade.save();
        }
        console.log(`✅ ${gradeRecords.length} grade records created\n`);

        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('🎉 DATABASE SEEDED SUCCESSFULLY!');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`👤 Admin Login: admin / admin123`);
        console.log(`👥 Students: ${createdStudents.length}`);
        console.log(`📚 Courses: ${createdCourses.length}`);
        console.log(`📅 Attendance: ${attRecords.length} records`);
        console.log(`🏆 Grades: ${gradeRecords.length} records`);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        console.log('Now run: npm run dev');

    } catch (err) {
        console.error('❌ Seeding failed:', err.message);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
}

seedDB();
