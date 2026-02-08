// LinkedIn Profile Analyzer Service
// Extracts insights from LinkedIn profile data to generate better nudges

class LinkedInAnalyzer {
    constructor(linkedInProfile) {
        this.profile = linkedInProfile;
    }

    // Extract work periods with detailed context
    extractWorkPeriods() {
        if (!this.profile.workHistory) return [];

        return this.profile.workHistory.map(work => {
            const startYear = work.startDate ? new Date(work.startDate).getFullYear() : null;
            const endYear = work.endDate ? new Date(work.endDate).getFullYear() : 'Present';

            return {
                company: work.company,
                role: work.role,
                period: `${startYear}-${endYear}`,
                duration: this.calculateDuration(work.startDate, work.endDate),
                location: work.location,
                skills: work.skills || [],
                description: work.description
            };
        });
    }

    // Calculate duration in months
    calculateDuration(startDate, endDate) {
        if (!startDate) return 0;

        const start = new Date(startDate);
        const end = endDate ? new Date(endDate) : new Date();

        const months = (end.getFullYear() - start.getFullYear()) * 12 +
            (end.getMonth() - start.getMonth());

        return months;
    }

    // Map skills to companies where they were used
    mapSkillsToCompanies() {
        const skillMap = {};

        if (!this.profile.workHistory) return skillMap;

        this.profile.workHistory.forEach(work => {
            if (work.skills && work.skills.length > 0) {
                work.skills.forEach(skill => {
                    if (!skillMap[skill]) {
                        skillMap[skill] = [];
                    }
                    skillMap[skill].push({
                        company: work.company,
                        role: work.role,
                        period: work.startDate && work.endDate ?
                            `${new Date(work.startDate).getFullYear()}-${new Date(work.endDate).getFullYear()}` :
                            'Unknown'
                    });
                });
            }
        });

        return skillMap;
    }

    // Extract location history
    extractLocationHistory() {
        if (!this.profile.workHistory) return [];

        const locations = this.profile.workHistory
            .filter(work => work.location)
            .map(work => ({
                location: work.location,
                company: work.company,
                period: work.startDate && work.endDate ?
                    `${new Date(work.startDate).getFullYear()}-${new Date(work.endDate).getFullYear()}` :
                    'Unknown'
            }));

        return [...new Set(locations.map(l => l.location))];
    }

    // Determine career level based on roles and experience
    determineCareerLevel() {
        if (!this.profile.workHistory || this.profile.workHistory.length === 0) {
            return 'entry';
        }

        const latestRole = this.profile.workHistory[0].role.toLowerCase();
        const totalExperience = this.profile.workHistory.reduce((sum, work) => {
            return sum + this.calculateDuration(work.startDate, work.endDate);
        }, 0);

        const yearsOfExperience = totalExperience / 12;

        if (latestRole.includes('director') || latestRole.includes('vp') || latestRole.includes('head')) {
            return 'executive';
        } else if (latestRole.includes('lead') || latestRole.includes('principal') || latestRole.includes('staff')) {
            return 'lead';
        } else if (latestRole.includes('senior') || yearsOfExperience >= 5) {
            return 'senior';
        } else if (yearsOfExperience >= 2) {
            return 'mid';
        } else {
            return 'entry';
        }
    }

    // Categorize industry expertise
    categorizeIndustries() {
        if (!this.profile.workHistory) return [];

        const industries = this.profile.workHistory
            .map(work => this.inferIndustry(work.company))
            .filter(industry => industry !== 'unknown');

        return [...new Set(industries)];
    }

    // Infer industry from company name (basic implementation)
    inferIndustry(companyName) {
        const name = companyName.toLowerCase();

        if (name.includes('swiggy') || name.includes('zomato') || name.includes('uber')) {
            return 'food-tech';
        } else if (name.includes('flipkart') || name.includes('amazon') || name.includes('myntra')) {
            return 'e-commerce';
        } else if (name.includes('google') || name.includes('microsoft') || name.includes('meta')) {
            return 'big-tech';
        } else if (name.includes('razorpay') || name.includes('paytm') || name.includes('phonepe')) {
            return 'fintech';
        } else {
            return 'unknown';
        }
    }

    // Get complete analysis
    analyze() {
        return {
            workPeriods: this.extractWorkPeriods(),
            skillMapping: this.mapSkillsToCompanies(),
            locationHistory: this.extractLocationHistory(),
            careerLevel: this.determineCareerLevel(),
            industries: this.categorizeIndustries()
        };
    }
}

module.exports = LinkedInAnalyzer;
