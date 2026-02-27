const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Profile = require('../models/Profile');
const Internship = require('../models/Internship');
const User = require('../models/User');
const { calculateMatchScore } = require('../utils/matchingAlgorithm');

router.use(protect);

// ─────────────────────────────────────────────────────
//  GET /api/match/internships/:studentId
//  Returns all active internships ranked by match score for a student
// ─────────────────────────────────────────────────────
router.get('/internships/:studentId', authorize('student'), async (req, res) => {
  try {
    // Verify the student is requesting their own matches
    if (req.params.studentId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only view your own matches.' });
    }

    const profile = await Profile.findOne({ userId: req.params.studentId });
    if (!profile) {
      return res.status(404).json({
        message: 'Profile not found. Please create your profile first to see matches.'
      });
    }

    const internships = await Internship.find({ isActive: true })
      .populate('recruiterId', 'name company');

    if (internships.length === 0) {
      return res.json({ matches: [], message: 'No active internships available right now.' });
    }

    // Calculate match score for each internship
    const matches = internships.map((internship) => {
      const matchResult = calculateMatchScore(profile, internship);
      return {
        internship: {
          _id: internship._id,
          title: internship.title,
          company: internship.company,
          description: internship.description,
          requiredSkills: internship.requiredSkills,
          domain: internship.domain,
          duration: internship.duration,
          type: internship.type,
          location: internship.location,
          stipend: internship.stipend,
          recruiter: internship.recruiterId
        },
        matchResult
      };
    });

    // Sort by total score (highest first)
    matches.sort((a, b) => b.matchResult.totalScore - a.matchResult.totalScore);

    res.json({ matches, total: matches.length });
  } catch (error) {
    console.error('Match internships error:', error);
    res.status(500).json({ message: 'Failed to compute matches.', error: error.message });
  }
});

// ─────────────────────────────────────────────────────
//  GET /api/match/students/:internshipId
//  Returns all students ranked by match score for a specific internship
// ─────────────────────────────────────────────────────
router.get('/students/:internshipId', authorize('recruiter'), async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.internshipId);

    if (!internship) {
      return res.status(404).json({ message: 'Internship not found.' });
    }

    // Verify the recruiter owns this internship
    if (internship.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view matches for this internship.' });
    }

    // Get all student users
    const studentUsers = await User.find({ role: 'student' }).select('_id name email');

    if (studentUsers.length === 0) {
      return res.json({ matches: [], message: 'No students registered yet.' });
    }

    const studentIds = studentUsers.map((u) => u._id);
    const profiles = await Profile.find({ userId: { $in: studentIds } });

    if (profiles.length === 0) {
      return res.json({ matches: [], message: 'No students have created profiles yet.' });
    }

    // Map userId → user info for enrichment
    const userMap = {};
    studentUsers.forEach((u) => {
      userMap[u._id.toString()] = u;
    });

    // Calculate match score for each student
    const matches = profiles.map((profile) => {
      const user = userMap[profile.userId.toString()];
      const matchResult = calculateMatchScore(profile, internship);

      return {
        student: {
          userId: profile.userId,
          name: user?.name,
          email: user?.email,
          bio: profile.bio,
          skills: profile.skills,
          education: profile.education,
          linkedIn: profile.linkedIn,
          github: profile.github,
          totalProjects: profile.projects?.length || 0,
          totalCertifications: profile.certifications?.length || 0
        },
        matchResult
      };
    });

    // Sort by total score (highest first)
    matches.sort((a, b) => b.matchResult.totalScore - a.matchResult.totalScore);

    res.json({ internship, matches, total: matches.length });
  } catch (error) {
    console.error('Match students error:', error);
    res.status(500).json({ message: 'Failed to compute matches.', error: error.message });
  }
});

module.exports = router;
