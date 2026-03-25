const express = require('express');
const router = express.Router();
const { isAuthenticated, isAdmin } = require('../middleware/auth');
const Student = require('../models/Student');
const Course = require('../models/Course');

// Apply middleware to all routes
router.use(isAuthenticated);
router.use(isAdmin);

// Dashboard stats
router.get('/dashboard/stats', async (req, res) => {
    try {
        const [students, courses] = await Promise.all([
            Student.countDocuments(),
            Course.countDocuments()
        ]);
        res.json({ students, courses });
    } catch (error) {
        res.status(500).json({ error: 'Error fetching stats' });
    }
});

// Student routes
router.get('/students', async (req, res) => {
    try {
        const students = await Student.find().select('-__v');
        res.json(students);
    } catch (error) {
        res.status(500).json({ error: 'Error fetching students' });
    }
});

// Add other CRUD operations for students and courses

module.exports = router;