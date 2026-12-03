
const express = require('express');

const app = express();
const PORT = 3000;

// Middleware to parse JSON data
app.use(express.json());

// Temporary student data
let students = [
    {
        id: 1,
        name: "Rahul",
        age: 20,
        course: "IT"
    },
    {
        id: 2,
        name: "Priya",
        age: 21,
        course: "Computer Engineering"
    },
    {
        id: 3,
        name: "Amit",
        age: 19,
        course: "EXTC"
    }
];

// 1. GET - Fetch all students
app.get('/api/students', (req, res) => {
    res.status(200).json({
        success: true,
        message: "Students fetched successfully",
        data: students
    });
});

// 2. GET - Fetch student by ID
app.get('/api/students/:id', (req, res) => {
    const id = Number(req.params.id);

    const student = students.find(s => s.id === id);

    if (!student) {
        return res.status(404).json({
            success: false,
            message: "Student not found"
        });
    }

    res.status(200).json({
        success: true,
        data: student
    });
});

// 3. POST - Add a new student
app.post('/api/students', (req, res) => {
    const { name, age, course } = req.body;

    // Validate input
    if (!name || !age || !course) {
        return res.status(400).json({
            success: false,
            message: "Please provide name, age and course"
        });
    }

    const newStudent = {
        id: students.length > 0
            ? Math.max(...students.map(s => s.id)) + 1
            : 1,
        name,
        age: Number(age),
        course
    };

    students.push(newStudent);

    res.status(201).json({
        success: true,
        message: "Student added successfully",
        data: newStudent
    });
});

// Handle invalid routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
