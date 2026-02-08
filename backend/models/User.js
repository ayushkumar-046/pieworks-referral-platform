const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a name'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Please add an email'],
        unique: true,
        lowercase: true,
        match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please add a valid email']
    },
    password: {
        type: String,
        required: [true, 'Please add a password'],
        minlength: 6,
        select: false
    },
    workHistory: [{
        company: String,
        role: String,
        duration: String,
        location: String,
        startDate: Date,
        endDate: Date,
        description: String,
        skills: [String]
    }],
    education: [{
        institution: String,
        degree: String,
        year: Number,
        field: String,
        startYear: Number,
        endYear: Number
    }],
    skills: [{
        name: String,
        endorsements: Number
    }],
    linkedInProfile: {
        profileUrl: String,
        headline: String,
        summary: String
    },
    preferences: {
        nudgeFrequency: {
            type: String,
            enum: ['daily', 'weekly', 'biweekly'],
            default: 'daily'
        },
        preferredIndustries: [String],
        excludedCompanies: [String]
    },
    engagement: {
        lastActive: Date,
        nudgesReceived: { type: Number, default: 0 },
        nudgesActedOn: { type: Number, default: 0 },
        averageResponseTime: Number
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Hash password before saving
UserSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Match password
UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
