const mongoose = require('mongoose');

const ReferralSchema = new mongoose.Schema({
    job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true
    },
    referrer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    referredName: {
        type: String,
        required: [true, 'Please add the referred person\'s name']
    },
    referredEmail: String,
    referredPhone: String,
    linkedInUrl: {
        type: String,
        match: [/^https?:\/\/(www\.)?linkedin\.com\/.*$/, 'Please provide a valid LinkedIn URL']
    },
    nudgeType: {
        type: String,
        enum: [
            'time_period',
            'team_based',
            'project_based',
            'skill_progression',
            'location_based',
            'career_level',
            'company_match',
            'skill_match',
            'alumni_match',
            'general'
        ],
        required: true
    },
    nudgeContext: {
        company: String,
        skill: String,
        institution: String
    },
    message: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'contacted', 'interviewing', 'hired', 'rejected'],
        default: 'pending'
    },
    notes: String,
    bonusAmount: {
        type: Number,
        default: 100000 // ₹1L default bonus
    },
    bonusPaid: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update the updatedAt timestamp before saving
ReferralSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('Referral', ReferralSchema);
