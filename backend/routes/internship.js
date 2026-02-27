const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Internship = require('../models/Internship');

// All internship routes require authentication
router.use(protect);

// ─────────────────────────────────────────────────────
//  GET /api/internships/my-postings  — Recruiter's own internships
//  (must come before /:id to avoid conflict)
// ─────────────────────────────────────────────────────
router.get('/my-postings', authorize('recruiter'), async (req, res) => {
  try {
    const internships = await Internship.find({ recruiterId: req.user._id })
      .sort({ createdAt: -1 });
    res.json({ internships });
  } catch (error) {
    console.error('My postings error:', error);
    res.status(500).json({ message: 'Failed to fetch your postings.' });
  }
});

// ─────────────────────────────────────────────────────
//  GET /api/internships  — All active internships (for students)
// ─────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { domain, type, search } = req.query;
    const query = { isActive: true };

    if (domain) query.domain = { $regex: domain, $options: 'i' };
    if (type) query.type = type;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const internships = await Internship.find(query)
      .populate('recruiterId', 'name company')
      .sort({ createdAt: -1 });

    res.json({ internships });
  } catch (error) {
    console.error('Get internships error:', error);
    res.status(500).json({ message: 'Failed to fetch internships.' });
  }
});

// ─────────────────────────────────────────────────────
//  GET /api/internships/:id  — Single internship
// ─────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id)
      .populate('recruiterId', 'name company email');

    if (!internship) {
      return res.status(404).json({ message: 'Internship not found.' });
    }
    res.json({ internship });
  } catch (error) {
    console.error('Get internship error:', error);
    res.status(500).json({ message: 'Failed to fetch internship.' });
  }
});

// ─────────────────────────────────────────────────────
//  POST /api/internships  — Post a new internship
// ─────────────────────────────────────────────────────
router.post('/', authorize('recruiter'), async (req, res) => {
  try {
    const { title, company, description, requiredSkills, domain, duration, type, location, stipend } =
      req.body;

    if (!title || !company || !description || !requiredSkills || requiredSkills.length === 0) {
      return res.status(422).json({
        message: 'Title, company, description, and at least one required skill are mandatory.'
      });
    }

    const internship = await Internship.create({
      recruiterId: req.user._id,
      title,
      company,
      description,
      requiredSkills,
      domain,
      duration,
      type,
      location,
      stipend
    });

    res.status(201).json({ message: 'Internship posted successfully!', internship });
  } catch (error) {
    console.error('Post internship error:', error);
    res.status(500).json({ message: 'Failed to post internship.', error: error.message });
  }
});

// ─────────────────────────────────────────────────────
//  PUT /api/internships/:id  — Update internship
// ─────────────────────────────────────────────────────
router.put('/:id', authorize('recruiter'), async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);

    if (!internship) {
      return res.status(404).json({ message: 'Internship not found.' });
    }

    if (internship.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this internship.' });
    }

    const updated = await Internship.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json({ message: 'Internship updated successfully!', internship: updated });
  } catch (error) {
    console.error('Update internship error:', error);
    res.status(500).json({ message: 'Failed to update internship.' });
  }
});

// ─────────────────────────────────────────────────────
//  DELETE /api/internships/:id  — Delete internship
// ─────────────────────────────────────────────────────
router.delete('/:id', authorize('recruiter'), async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);

    if (!internship) {
      return res.status(404).json({ message: 'Internship not found.' });
    }

    if (internship.recruiterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this internship.' });
    }

    await internship.deleteOne();
    res.json({ message: 'Internship deleted successfully.' });
  } catch (error) {
    console.error('Delete internship error:', error);
    res.status(500).json({ message: 'Failed to delete internship.' });
  }
});

module.exports = router;
