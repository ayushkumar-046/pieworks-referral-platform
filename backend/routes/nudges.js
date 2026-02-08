const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const LinkedInAnalyzer = require('../services/LinkedInAnalyzer');

// Enhanced Smart Nudge Generation Engine
class EnhancedNudgeEngine {
    constructor(user, job) {
        this.user = user;
        this.job = job;
        this.nudges = [];
        this.analyzer = new LinkedInAnalyzer({
            workHistory: user.workHistory,
            education: user.education,
            skills: user.skills
        });
        this.analysis = this.analyzer.analyze();
    }

    // Priority 1: Time-Period Nudges (Most specific)
    addTimePeriodNudge() {
        const relevantWork = this.user.workHistory.find(work =>
            work.company.toLowerCase() === this.job.company.toLowerCase()
        );

        if (relevantWork) {
            const startYear = relevantWork.startDate ? new Date(relevantWork.startDate).getFullYear() : 'your time';
            const endYear = relevantWork.endDate ? new Date(relevantWork.endDate).getFullYear() : 'present';
            const period = relevantWork.startDate && relevantWork.endDate ?
                `${startYear}-${endYear}` : 'your time';

            this.nudges.push({
                type: 'time_period',
                priority: 1,
                icon: '⏰',
                question: `Between ${period} at ${this.job.company}, who was the strongest ${this.job.title} you collaborated with?`,
                context: `You worked at ${this.job.company} as ${relevantWork.role}. Think about your team during that period - who stood out as exceptional in this domain?`,
                memoryTriggers: [
                    `Your role: ${relevantWork.role}`,
                    `Period: ${period}`,
                    `Location: ${relevantWork.location || 'N/A'}`
                ]
            });
        }
    }

    // Priority 2: Team-Based Nudges
    addTeamBasedNudge() {
        const relevantWork = this.user.workHistory.find(work =>
            work.company.toLowerCase() === this.job.company.toLowerCase()
        );

        if (relevantWork) {
            this.nudges.push({
                type: 'team_based',
                priority: 2,
                icon: '👥',
                question: `Think about your team at ${this.job.company}. Who would be perfect for this ${this.job.title} role?`,
                context: `You were a ${relevantWork.role} at ${this.job.company}. Your teammates from that time might be ideal candidates.`,
                memoryTriggers: [
                    'Direct reports',
                    'Team members',
                    'Cross-functional collaborators'
                ]
            });
        }
    }

    // Priority 3: Project-Based Nudges
    addProjectBasedNudge() {
        const skillsNeeded = this.job.skills || [];
        const userSkillMap = this.analysis.skillMapping;

        for (const skill of skillsNeeded) {
            if (userSkillMap[skill] && userSkillMap[skill].length > 0) {
                const workContext = userSkillMap[skill][0];

                this.nudges.push({
                    type: 'project_based',
                    priority: 3,
                    icon: '🚀',
                    question: `Remember any standout ${skill} developers from your projects at ${workContext.company}?`,
                    context: `This role requires strong ${skill} skills. Think back to your time at ${workContext.company} - who excelled in ${skill}?`,
                    memoryTriggers: [
                        `Skill: ${skill}`,
                        `Company: ${workContext.company}`,
                        `Your role: ${workContext.role}`
                    ]
                });
                break; // Only add one project-based nudge
            }
        }
    }

    // Priority 4: Skill-Progression Nudges
    addSkillProgressionNudge() {
        const skillsNeeded = this.job.skills || [];
        const userSkills = this.user.skills.map(s => typeof s === 'string' ? s : s.name);

        const matchingSkill = skillsNeeded.find(skill =>
            userSkills.some(userSkill =>
                userSkill.toLowerCase().includes(skill.toLowerCase())
            )
        );

        if (matchingSkill) {
            const relevantWork = this.user.workHistory.find(work =>
                work.skills && work.skills.includes(matchingSkill)
            );

            if (relevantWork) {
                this.nudges.push({
                    type: 'skill_progression',
                    priority: 4,
                    icon: '⚡',
                    question: `You learned ${matchingSkill} at ${relevantWork.company}. Who was your go-to person for ${matchingSkill} questions?`,
                    context: `This role needs ${matchingSkill} expertise. Think about who helped you master this skill.`,
                    memoryTriggers: [
                        'Mentors',
                        'Senior developers',
                        'Tech leads'
                    ]
                });
            }
        }
    }

    // Priority 5: Location-Based Nudges
    addLocationBasedNudge() {
        const jobLocation = this.job.location;
        const userLocations = this.analysis.locationHistory;

        if (userLocations.includes(jobLocation)) {
            const skillsNeeded = this.job.skills && this.job.skills.length > 0 ?
                this.job.skills[0] : 'talented professionals';

            this.nudges.push({
                type: 'location_based',
                priority: 5,
                icon: '📍',
                question: `Know anyone from your ${jobLocation} network who's a strong ${skillsNeeded} expert?`,
                context: `This role is based in ${jobLocation}. Think about your professional connections in that city.`,
                memoryTriggers: [
                    'Local meetups',
                    'Office colleagues',
                    'City-based network'
                ]
            });
        }
    }

    // Priority 6: Career-Level Nudges
    addCareerLevelNudge() {
        const careerLevel = this.analysis.careerLevel;

        if (careerLevel === 'senior' || careerLevel === 'lead' || careerLevel === 'executive') {
            this.nudges.push({
                type: 'career_level',
                priority: 6,
                icon: '🎓',
                question: `Think of junior developers you mentored who've grown into ${this.job.title} roles.`,
                context: `As a ${careerLevel}-level professional, you've likely mentored talented individuals who could be perfect for this role.`,
                memoryTriggers: [
                    'Mentees',
                    'Junior team members',
                    'Interns you trained'
                ]
            });
        }
    }

    // Generate generic nudges for users without profile data
    generateGenericNudges() {
        return [
            {
                type: 'general',
                priority: 1,
                icon: '🌟',
                question: `Know someone who would be perfect for this ${this.job.title} role at ${this.job.company}?`,
                context: `Think about your professional network - colleagues, friends, or connections who have the skills for this position.`,
                memoryTriggers: [
                    'Former colleagues',
                    'LinkedIn connections',
                    'Professional network'
                ]
            },
            {
                type: 'skill_match',
                priority: 2,
                icon: '💡',
                question: `Who in your network has strong ${this.job.skills && this.job.skills[0] ? this.job.skills[0] : 'technical'} skills?`,
                context: `This role requires specific technical expertise. Think about people you know with these capabilities.`,
                memoryTriggers: [
                    'Tech meetups',
                    'Online communities',
                    'Past projects'
                ]
            },
            {
                type: 'company_match',
                priority: 3,
                icon: '🏢',
                question: `Know anyone currently working at ${this.job.company} or interested in joining them?`,
                context: `${this.job.company} is hiring! Think about connections who might be looking for new opportunities.`,
                memoryTriggers: [
                    'Job seekers',
                    'Career changers',
                    'Company alumni'
                ]
            }
        ];
    }

    // Generate all nudges and sort by priority
    generateNudges() {
        // Check if user has profile data
        const hasProfileData = this.user.workHistory && this.user.workHistory.length > 0;

        if (!hasProfileData) {
            // Return generic nudges for new users
            return this.generateGenericNudges();
        }

        // Generate personalized nudges
        this.addTimePeriodNudge();
        this.addTeamBasedNudge();
        this.addProjectBasedNudge();
        this.addSkillProgressionNudge();
        this.addLocationBasedNudge();
        this.addCareerLevelNudge();

        // If no personalized nudges were generated, use generic ones
        if (this.nudges.length === 0) {
            return this.generateGenericNudges();
        }

        // Sort by priority and return top 3
        return this.nudges
            .sort((a, b) => a.priority - b.priority)
            .slice(0, 3);
    }
}

// @route   GET /api/nudges/:jobId
// @desc    Generate smart nudges for a specific job
// @access  Private
router.get('/:jobId', protect, async (req, res) => {
    try {
        const job = await Job.findById(req.params.jobId);

        if (!job) {
            return res.status(404).json({ success: false, message: 'Job not found' });
        }

        const user = await User.findById(req.user.id);

        // Generate enhanced nudges
        const engine = new EnhancedNudgeEngine(user, job);
        const nudges = engine.generateNudges();

        // Update user engagement metrics
        user.engagement.nudgesReceived = (user.engagement.nudgesReceived || 0) + nudges.length;
        user.engagement.lastActive = new Date();
        await user.save();

        res.json({
            success: true,
            nudges: nudges,
            jobTitle: job.title,
            company: job.company
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
