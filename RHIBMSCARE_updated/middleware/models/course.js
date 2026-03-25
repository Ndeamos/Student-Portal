const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    code: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    instructor: { type: String, required: true },
    credits: { type: Number, required: true },
    department: String,
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Course', courseSchema);