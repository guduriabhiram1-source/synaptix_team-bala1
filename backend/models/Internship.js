const mongoose = require('mongoose');

const requiredSkillSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  proficiency: {
    type: Number,
    required: true,
    min: [1, 'Proficiency must be at least 1'],
    max: [10, 'Proficiency cannot exceed 10']
  }
}, { _id: false });

const internshipSchema = new mongoose.Schema({
  recruiterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  company: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  requiredSkills: {
    type: [requiredSkillSchema],
    required: [true, 'At least one required skill is needed'],
    validate: {
      validator: (v) => v.length > 0,
      message: 'At least one required skill must be specified'
    }
  },
  domain: {
    type: String,
    trim: true,
    // e.g., "Web Development", "Data Science", "Mobile Dev"
  },
  duration: {
    type: Number,   // Duration in weeks
    min: [1, 'Duration must be at least 1 week'],
    default: 8
  },
  type: {
    type: String,
    enum: ['internship', 'project'],
    default: 'internship'
  },
  location: {
    type: String,
    trim: true,
    default: 'Remote'
  },
  stipend: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

internshipSchema.index({ recruiterId: 1 });
internshipSchema.index({ isActive: 1 });

module.exports = mongoose.model('Internship', internshipSchema);
