const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Profile = require('../models/Profile');

// All profile routes require authentication
router.use(protect);

// ─────────────────────────────────────────────────────
//  GET /api/profile  — Get current student's profile
// ─────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const profile = await Profile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found. Please create your profile.' });
    }
    res.json({ profile });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Failed to fetch profile.' });
  }
});

// ─────────────────────────────────────────────────────
//  GET /api/profile/:userId  — Get profile by userId (for recruiter viewing)
// ─────────────────────────────────────────────────────
router.get('/:userId', async (req, res) => {
  try {
    const profile = await Profile.findOne({ userId: req.params.userId })
      .populate('userId', 'name email');
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found.' });
    }
    res.json({ profile });
  } catch (error) {
    console.error('Get profile by userId error:', error);
    res.status(500).json({ message: 'Failed to fetch profile.' });
  }
});

// ─────────────────────────────────────────────────────
//  POST /api/profile  — Create student profile
// ─────────────────────────────────────────────────────
router.post('/', authorize('student'), async (req, res) => {
  try {
    const existing = await Profile.findOne({ userId: req.user._id });
    if (existing) {
      return res.status(409).json({
        message: 'Profile already exists. Use PUT to update it.',
        profile: existing
      });
    }

    const profileData = {
      userId: req.user._id,
      ...req.body
    };

    const profile = await Profile.create(profileData);
    res.status(201).json({ message: 'Profile created successfully!', profile });
  } catch (error) {
    console.error('Create profile error:', error);
    res.status(500).json({ message: 'Failed to create profile.', error: error.message });
  }
});

// ─────────────────────────────────────────────────────
//  PUT /api/profile  — Update student profile
// ─────────────────────────────────────────────────────
router.put('/', authorize('student'), async (req, res) => {
  try {
    const profile = await Profile.findOneAndUpdate(
      { userId: req.user._id },
      { $set: req.body },
      { new: true, runValidators: true, upsert: true }
    );
    res.json({ message: 'Profile updated successfully!', profile });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Failed to update profile.', error: error.message });
  }
});

module.exports = router;
