const mongoose = require('mongoose');

/**
 * Student Profile Schema
 *
 * Fairness Notes:
 * - NO college/university name stored (avoids institutional bias)
 * - NO gender, caste, religion, ethnicity fields
 * - Skills are self-reported with proficiency levels
 * - Education includes only degree type and field (not institution)
 */

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  proficiency: {
    type: Number,
    required: true,
    min: [1, 'Proficiency must be at least 1'],
    max: [10, 'Proficiency cannot exceed 10']
  }
}, { _id: false });

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  techStack: [{ type: String, trim: true }],       // Technologies used (matched against required skills)
  duration: { type: Number, default: 1 },           // Duration in months
  link: { type: String, trim: true }                // Optional GitHub/demo link
});

const experienceSchema = new mongoose.Schema({
  company: { type: String, required: true, trim: true },
  role: { type: String, required: true, trim: true },
  duration: { type: Number, required: true, min: 1 }, // Duration in months (CAPPED in algorithm)
  skills: [{ type: String, trim: true }],             // Skills used in this role
  description: { type: String, trim: true }
});

const certificationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  issuer: { type: String, required: true, trim: true },
  skills: [{ type: String, trim: true }],    // Skills this certification validates
  year: { type: Number }
});

const educationSchema = new mongoose.Schema({
  degree: { type: String, trim: true },       // e.g., "Bachelor's", "Master's"
  field: { type: String, trim: true },        // e.g., "Computer Science", "Electronics"
  graduationYear: { type: Number }
  // NO college/university name — prevents institutional bias
}, { _id: false });

const profileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  bio: { type: String, trim: true, maxlength: [500, 'Bio cannot exceed 500 characters'] },
  skills: [skillSchema],
  projects: [projectSchema],
  experience: [experienceSchema],
  certifications: [certificationSchema],
  education: educationSchema,
  avatar: { type: String },            // Optional avatar URL
  linkedIn: { type: String, trim: true },
  github: { type: String, trim: true }
}, {
  timestamps: true
});

// Index for faster lookups
profileSchema.index({ userId: 1 });

module.exports = mongoose.model('Profile', profileSchema);
