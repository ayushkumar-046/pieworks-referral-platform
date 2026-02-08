const mongoose = require('mongoose');

const ReferralScoreSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    totalReferrals: {
        type: Number,
        default: 0
    },
    successfulHires: {
        type: Number,
        default: 0
    },
    responseRate: {
        type: Number,
        default: 0 // Percentage
    },
    qualityScore: {
        type: Number,
        default: 0, // 0-10 scale
        min: 0,
        max: 10
    },
    streak: {
        type: Number,
        default: 0 // Consecutive weeks with referrals
    },
    badges: [{
        type: String,
        enum: [
            'first_referral',
            'five_hires',
            'quality_recruiter',
            'speed_demon',
            'network_champion',
            'consistent_contributor'
        ]
    }],
    level: {
        type: String,
        enum: ['bronze', 'silver', 'gold', 'platinum'],
        default: 'bronze'
    },
    points: {
        type: Number,
        default: 0
    },
    lastReferralDate: Date,
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Calculate level based on points
ReferralScoreSchema.methods.updateLevel = function () {
    if (this.points >= 1000) {
        this.level = 'platinum';
    } else if (this.points >= 500) {
        this.level = 'gold';
    } else if (this.points >= 200) {
        this.level = 'silver';
    } else {
        this.level = 'bronze';
    }
};

// Award badges based on achievements
ReferralScoreSchema.methods.checkBadges = function () {
    const badges = [];

    if (this.totalReferrals >= 1 && !this.badges.includes('first_referral')) {
        badges.push('first_referral');
    }

    if (this.successfulHires >= 5 && !this.badges.includes('five_hires')) {
        badges.push('five_hires');
    }

    if (this.qualityScore >= 8 && !this.badges.includes('quality_recruiter')) {
        badges.push('quality_recruiter');
    }

    if (this.responseRate >= 80 && !this.badges.includes('speed_demon')) {
        badges.push('speed_demon');
    }

    if (this.totalReferrals >= 20 && !this.badges.includes('network_champion')) {
        badges.push('network_champion');
    }

    if (this.streak >= 4 && !this.badges.includes('consistent_contributor')) {
        badges.push('consistent_contributor');
    }

    this.badges = [...new Set([...this.badges, ...badges])];
    return badges;
};

// Update timestamp before saving
ReferralScoreSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('ReferralScore', ReferralScoreSchema);
