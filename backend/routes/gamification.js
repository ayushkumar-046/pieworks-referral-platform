const express = require('express');
const router = express.Router();
const ReferralScore = require('../models/ReferralScore');
const Referral = require('../models/Referral');
const { protect } = require('../middleware/auth');

// @route   GET /api/gamification/score
// @desc    Get user's gamification score
// @access  Private
router.get('/score', protect, async (req, res) => {
    try {
        let score = await ReferralScore.findOne({ user: req.user.id });

        if (!score) {
            // Create initial score for new user
            score = await ReferralScore.create({ user: req.user.id });
        }

        res.json({ success: true, data: score });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   POST /api/gamification/update
// @desc    Update gamification score after referral action
// @access  Private
router.post('/update', protect, async (req, res) => {
    try {
        let score = await ReferralScore.findOne({ user: req.user.id });

        if (!score) {
            score = await ReferralScore.create({ user: req.user.id });
        }

        const { action, referralId } = req.body;

        // Award points based on action
        if (action === 'referral_created') {
            score.points += 10;
            score.totalReferrals += 1;
            score.lastReferralDate = new Date();
        } else if (action === 'referral_hired') {
            score.points += 100;
            score.successfulHires += 1;
        } else if (action === 'referral_responded') {
            score.points += 5;
        }

        // Update level
        score.updateLevel();

        // Check and award badges
        const newBadges = score.checkBadges();

        // Calculate response rate
        if (score.totalReferrals > 0) {
            const referrals = await Referral.find({ referredBy: req.user.id });
            const responded = referrals.filter(r => r.status !== 'pending').length;
            score.responseRate = (responded / score.totalReferrals) * 100;
        }

        await score.save();

        res.json({
            success: true,
            data: score,
            newBadges: newBadges
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/gamification/leaderboard
// @desc    Get top referrers leaderboard
// @access  Private
router.get('/leaderboard', protect, async (req, res) => {
    try {
        const leaderboard = await ReferralScore.find()
            .sort({ points: -1 })
            .limit(10)
            .populate('user', 'name email');

        res.json({ success: true, data: leaderboard });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// @route   GET /api/gamification/badges
// @desc    Get all available badges and their requirements
// @access  Public
router.get('/badges', async (req, res) => {
    try {
        const badges = [
            {
                id: 'first_referral',
                name: 'First Referral',
                description: 'Make your first referral',
                icon: '🎯',
                requirement: '1 referral'
            },
            {
                id: 'five_hires',
                name: '5x Hires',
                description: 'Successfully refer 5 candidates who got hired',
                icon: '🏆',
                requirement: '5 successful hires'
            },
            {
                id: 'quality_recruiter',
                name: 'Quality Recruiter',
                description: 'Maintain a quality score of 8+',
                icon: '⭐',
                requirement: 'Quality score ≥ 8'
            },
            {
                id: 'speed_demon',
                name: 'Speed Demon',
                description: 'Respond to 80%+ of nudges',
                icon: '⚡',
                requirement: 'Response rate ≥ 80%'
            },
            {
                id: 'network_champion',
                name: 'Network Champion',
                description: 'Make 20+ referrals',
                icon: '🌟',
                requirement: '20 referrals'
            },
            {
                id: 'consistent_contributor',
                name: 'Consistent Contributor',
                description: 'Maintain a 4-week referral streak',
                icon: '🔥',
                requirement: '4-week streak'
            }
        ];

        res.json({ success: true, data: badges });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
