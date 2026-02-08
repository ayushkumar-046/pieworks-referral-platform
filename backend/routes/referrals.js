const express = require('express');
const router = express.Router();
const Referral = require('../models/Referral');
const Job = require('../models/Job');
const { protect } = require('../middleware/auth');

// @route   POST /api/referrals
// @desc    Create a new referral
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const { jobId, referredName, referredEmail, referredPhone, nudgeType, nudgeContext, message } = req.body;

        // Verify job exists
        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({ success: false, message: 'Job not found' });
        }

        const referral = await Referral.create({
            job: jobId,
            referrer: req.user.id,
            referredName,
            referredEmail,
            referredPhone,
            nudgeType,
            nudgeContext,
            message
        });

        const populatedReferral = await Referral.findById(referral._id)
            .populate('job', 'title company location')
            .populate('referrer', 'name email');

        res.status(201).json({ success: true, data: populatedReferral });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/referrals/my
// @desc    Get all referrals made by the logged-in user
// @access  Private
router.get('/my', protect, async (req, res) => {
    try {
        const referrals = await Referral.find({ referrer: req.user.id })
            .populate('job', 'title company location salary')
            .sort({ createdAt: -1 });

        res.json({ success: true, count: referrals.length, data: referrals });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/referrals/:id
// @desc    Get single referral by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const referral = await Referral.findById(req.params.id)
            .populate('job', 'title company location')
            .populate('referrer', 'name email');

        if (!referral) {
            return res.status(404).json({ success: false, message: 'Referral not found' });
        }

        // Check if user owns this referral
        if (referral.referrer._id.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Not authorized to view this referral' });
        }

        res.json({ success: true, data: referral });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   PATCH /api/referrals/:id
// @desc    Update referral status
// @access  Private
router.patch('/:id', protect, async (req, res) => {
    try {
        const { status, notes } = req.body;

        let referral = await Referral.findById(req.params.id);

        if (!referral) {
            return res.status(404).json({ success: false, message: 'Referral not found' });
        }

        // Update fields
        if (status) referral.status = status;
        if (notes) referral.notes = notes;

        // If status is 'hired', mark bonus as eligible
        if (status === 'hired') {
            referral.bonusPaid = false; // Will be processed by admin
        }

        await referral.save();

        const updatedReferral = await Referral.findById(referral._id)
            .populate('job', 'title company')
            .populate('referrer', 'name email');

        res.json({ success: true, data: updatedReferral });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/referrals/stats/dashboard
// @desc    Get referral statistics for the user
// @access  Private
router.get('/stats/dashboard', protect, async (req, res) => {
    try {
        const referrals = await Referral.find({ referrer: req.user.id });

        const stats = {
            total: referrals.length,
            pending: referrals.filter(r => r.status === 'pending').length,
            contacted: referrals.filter(r => r.status === 'contacted').length,
            interviewing: referrals.filter(r => r.status === 'interviewing').length,
            hired: referrals.filter(r => r.status === 'hired').length,
            rejected: referrals.filter(r => r.status === 'rejected').length,
            totalBonusEarned: referrals
                .filter(r => r.status === 'hired' && r.bonusPaid)
                .reduce((sum, r) => sum + r.bonusAmount, 0),
            pendingBonus: referrals
                .filter(r => r.status === 'hired' && !r.bonusPaid)
                .reduce((sum, r) => sum + r.bonusAmount, 0)
        };

        res.json({ success: true, data: stats });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
