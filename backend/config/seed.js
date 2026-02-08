const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Job = require('../models/Job');

dotenv.config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ MongoDB Connected');
    } catch (error) {
        console.error(`❌ Error: ${error.message}`);
        process.exit(1);
    }
};

const seedData = async () => {
    try {
        await connectDB();

        // Clear existing data
        await User.deleteMany();
        await Job.deleteMany();
        console.log('🗑️  Cleared existing data');

        // Create sample user with enhanced LinkedIn profile
        const user = await User.create({
            name: 'Arjun Mehta',
            email: 'arjun@example.com',
            password: 'password123',
            workHistory: [
                {
                    company: 'Swiggy',
                    role: 'Backend Engineer',
                    duration: '2019 - 2021',
                    location: 'Bengaluru, India',
                    startDate: new Date('2019-06-01'),
                    endDate: new Date('2021-08-31'),
                    description: 'Built microservices for order management system',
                    skills: ['Java', 'Spring Boot', 'AWS', 'Microservices', 'Kafka']
                },
                {
                    company: 'Flipkart',
                    role: 'SDE II',
                    duration: '2017 - 2019',
                    location: 'Bengaluru, India',
                    startDate: new Date('2017-07-01'),
                    endDate: new Date('2019-05-31'),
                    description: 'Developed frontend features for e-commerce platform',
                    skills: ['React', 'JavaScript', 'Node.js', 'Redux']
                }
            ],
            education: [
                {
                    institution: 'IIIT Hyderabad',
                    degree: 'B.Tech',
                    field: 'Computer Science',
                    startYear: 2013,
                    endYear: 2017,
                    year: 2017
                }
            ],
            skills: [
                { name: 'Java', endorsements: 25 },
                { name: 'Node.js', endorsements: 18 },
                { name: 'React', endorsements: 15 },
                { name: 'MongoDB', endorsements: 12 },
                { name: 'AWS', endorsements: 20 },
                { name: 'Microservices', endorsements: 16 }
            ],
            linkedInProfile: {
                profileUrl: 'https://linkedin.com/in/arjunmehta',
                headline: 'Backend Engineer | Ex-Swiggy, Ex-Flipkart | IIIT Hyderabad',
                summary: 'Passionate about building scalable systems. 5+ years of experience in backend development.'
            },
            preferences: {
                nudgeFrequency: 'daily',
                preferredIndustries: ['food-tech', 'e-commerce', 'fintech'],
                excludedCompanies: []
            },
            engagement: {
                lastActive: new Date(),
                nudgesReceived: 0,
                nudgesActedOn: 0
            }
        });

        console.log('✅ Created sample user:', user.email);

        // Create sample jobs
        const jobs = await Job.insertMany([
            {
                title: 'Senior Backend Engineer',
                company: 'Swiggy',
                location: 'Bengaluru, India',
                salary: {
                    min: 4000000,
                    max: 6000000,
                    currency: 'INR',
                    display: '₹40L - ₹60L'
                },
                skills: ['Java', 'Microservices', 'AWS', 'Distributed Systems', 'Spring Boot'],
                primarySkill: 'Java',
                description: "We're looking for an experienced Backend Engineer to join our core platform team. You'll be building high-scale distributed systems that power millions of orders daily across India.",
                requirements: [
                    '5+ years of backend development experience with Java',
                    'Strong understanding of distributed systems and microservices architecture',
                    'Experience with AWS, Docker, Kubernetes',
                    'Previous experience in product-based startups is a plus'
                ],
                responsibilities: [
                    'Design and build scalable microservices using Java and Spring Boot',
                    'Optimize system performance to handle peak loads (100k+ requests/sec)',
                    'Collaborate with product teams to ship features fast',
                    'Mentor junior engineers and drive technical excellence'
                ],
                experienceLevel: 'Senior',
                employmentType: 'Full-time',
                postedBy: user._id
            },
            {
                title: 'Frontend Engineer',
                company: 'Flipkart',
                location: 'Bengaluru, India',
                salary: {
                    min: 3000000,
                    max: 5000000,
                    currency: 'INR',
                    display: '₹30L - ₹50L'
                },
                skills: ['React', 'TypeScript', 'Next.js', 'CSS', 'JavaScript'],
                primarySkill: 'React',
                description: 'Join our frontend team to build delightful shopping experiences for millions of users.',
                requirements: [
                    '4+ years of frontend development experience',
                    'Expert in React and modern JavaScript',
                    'Experience with state management (Redux, Context)',
                    'Strong CSS and responsive design skills'
                ],
                responsibilities: [
                    'Build reusable UI components',
                    'Optimize web performance',
                    'Collaborate with designers and backend teams'
                ],
                experienceLevel: 'Mid',
                employmentType: 'Full-time',
                postedBy: user._id
            },
            {
                title: 'Product Manager',
                company: 'Razorpay',
                location: 'Bengaluru, India',
                salary: {
                    min: 5000000,
                    max: 8000000,
                    currency: 'INR',
                    display: '₹50L - ₹80L'
                },
                skills: ['Product Strategy', 'Analytics', 'User Research', 'Agile'],
                primarySkill: 'Product Strategy',
                description: 'Lead product initiatives for our payment gateway platform.',
                requirements: [
                    '5+ years of product management experience',
                    'Strong analytical and problem-solving skills',
                    'Experience in fintech is a plus'
                ],
                responsibilities: [
                    'Define product roadmap',
                    'Work with engineering and design teams',
                    'Analyze user data and metrics'
                ],
                experienceLevel: 'Senior',
                employmentType: 'Full-time',
                postedBy: user._id
            },
            {
                title: 'Full Stack Developer',
                company: 'Zomato',
                location: 'Gurugram, India',
                salary: {
                    min: 2500000,
                    max: 4500000,
                    currency: 'INR',
                    display: '₹25L - ₹45L'
                },
                skills: ['Node.js', 'React', 'MongoDB', 'Express', 'REST APIs'],
                primarySkill: 'Node.js',
                description: 'Build end-to-end features for our food delivery platform serving millions of users.',
                requirements: [
                    '3+ years of full stack development experience',
                    'Proficient in MERN stack',
                    'Experience with real-time systems',
                    'Good understanding of database design'
                ],
                responsibilities: [
                    'Develop new features from concept to deployment',
                    'Write clean, maintainable code',
                    'Participate in code reviews'
                ],
                experienceLevel: 'Mid',
                employmentType: 'Full-time',
                postedBy: user._id
            },
            {
                title: 'DevOps Engineer',
                company: 'CRED',
                location: 'Bengaluru, India',
                salary: {
                    min: 3500000,
                    max: 6000000,
                    currency: 'INR',
                    display: '₹35L - ₹60L'
                },
                skills: ['Kubernetes', 'Docker', 'AWS', 'CI/CD', 'Terraform'],
                primarySkill: 'Kubernetes',
                description: 'Manage and scale our cloud infrastructure to support rapid growth.',
                requirements: [
                    '4+ years of DevOps experience',
                    'Expert in Kubernetes and Docker',
                    'Strong AWS knowledge',
                    'Experience with infrastructure as code'
                ],
                responsibilities: [
                    'Maintain and optimize cloud infrastructure',
                    'Implement CI/CD pipelines',
                    'Monitor system performance and reliability'
                ],
                experienceLevel: 'Senior',
                employmentType: 'Full-time',
                postedBy: user._id
            },
            {
                title: 'Data Scientist',
                company: 'PhonePe',
                location: 'Bengaluru, India',
                salary: {
                    min: 4000000,
                    max: 7000000,
                    currency: 'INR',
                    display: '₹40L - ₹70L'
                },
                skills: ['Python', 'Machine Learning', 'SQL', 'TensorFlow', 'Statistics'],
                primarySkill: 'Machine Learning',
                description: 'Build ML models to improve fraud detection and user experience.',
                requirements: [
                    '5+ years in data science',
                    'Strong ML and statistical knowledge',
                    'Experience with large-scale data',
                    'Fintech experience preferred'
                ],
                responsibilities: [
                    'Develop and deploy ML models',
                    'Analyze user behavior patterns',
                    'Collaborate with product teams'
                ],
                experienceLevel: 'Senior',
                employmentType: 'Full-time',
                postedBy: user._id
            },
            {
                title: 'Mobile Developer (Android)',
                company: 'Paytm',
                location: 'Noida, India',
                salary: {
                    min: 2000000,
                    max: 4000000,
                    currency: 'INR',
                    display: '₹20L - ₹40L'
                },
                skills: ['Kotlin', 'Android SDK', 'MVVM', 'Jetpack Compose', 'REST APIs'],
                primarySkill: 'Kotlin',
                description: 'Develop features for our Android app used by 350M+ users.',
                requirements: [
                    '3+ years of Android development',
                    'Proficient in Kotlin',
                    'Experience with Jetpack libraries',
                    'Published apps on Play Store'
                ],
                responsibilities: [
                    'Build new app features',
                    'Optimize app performance',
                    'Fix bugs and improve stability'
                ],
                experienceLevel: 'Mid',
                employmentType: 'Full-time',
                postedBy: user._id
            },
            {
                title: 'UI/UX Designer',
                company: 'Meesho',
                location: 'Bengaluru, India',
                salary: {
                    min: 1800000,
                    max: 3500000,
                    currency: 'INR',
                    display: '₹18L - ₹35L'
                },
                skills: ['Figma', 'User Research', 'Prototyping', 'Design Systems', 'Wireframing'],
                primarySkill: 'Figma',
                description: 'Design intuitive experiences for our social commerce platform.',
                requirements: [
                    '3+ years of UI/UX design experience',
                    'Strong portfolio showcasing mobile and web designs',
                    'Experience with design systems',
                    'User research skills'
                ],
                responsibilities: [
                    'Create user-centered designs',
                    'Conduct user research and testing',
                    'Maintain design system'
                ],
                experienceLevel: 'Mid',
                employmentType: 'Full-time',
                postedBy: user._id
            },
            {
                title: 'QA Automation Engineer',
                company: 'Ola',
                location: 'Bengaluru, India',
                salary: {
                    min: 1500000,
                    max: 3000000,
                    currency: 'INR',
                    display: '₹15L - ₹30L'
                },
                skills: ['Selenium', 'Java', 'TestNG', 'API Testing', 'CI/CD'],
                primarySkill: 'Selenium',
                description: 'Build automated testing frameworks for our mobility platform.',
                requirements: [
                    '3+ years of QA automation experience',
                    'Strong Java and Selenium skills',
                    'Experience with API testing',
                    'Knowledge of CI/CD tools'
                ],
                responsibilities: [
                    'Develop automated test scripts',
                    'Maintain test frameworks',
                    'Report and track bugs'
                ],
                experienceLevel: 'Mid',
                employmentType: 'Full-time',
                postedBy: user._id
            },
            {
                title: 'Engineering Manager',
                company: 'Freshworks',
                location: 'Chennai, India',
                salary: {
                    min: 6000000,
                    max: 10000000,
                    currency: 'INR',
                    display: '₹60L - ₹1Cr'
                },
                skills: ['Team Management', 'System Design', 'Agile', 'Technical Leadership'],
                primarySkill: 'Team Management',
                description: 'Lead a team of 10+ engineers building SaaS products.',
                requirements: [
                    '8+ years of engineering experience',
                    '3+ years in management',
                    'Strong technical background',
                    'Experience scaling teams'
                ],
                responsibilities: [
                    'Manage and mentor engineering team',
                    'Drive technical decisions',
                    'Deliver projects on time'
                ],
                experienceLevel: 'Lead',
                employmentType: 'Full-time',
                postedBy: user._id
            },
            {
                title: 'Security Engineer',
                company: 'Razorpay',
                location: 'Bengaluru, India',
                salary: {
                    min: 4500000,
                    max: 7500000,
                    currency: 'INR',
                    display: '₹45L - ₹75L'
                },
                skills: ['Cybersecurity', 'Penetration Testing', 'OWASP', 'Security Audits'],
                primarySkill: 'Cybersecurity',
                description: 'Secure our payment infrastructure handling billions in transactions.',
                requirements: [
                    '5+ years in cybersecurity',
                    'Experience with security tools and frameworks',
                    'Knowledge of compliance standards',
                    'Fintech security experience preferred'
                ],
                responsibilities: [
                    'Conduct security audits',
                    'Implement security best practices',
                    'Respond to security incidents'
                ],
                experienceLevel: 'Senior',
                employmentType: 'Full-time',
                postedBy: user._id
            },
            {
                title: 'Business Analyst',
                company: 'Flipkart',
                location: 'Bengaluru, India',
                salary: {
                    min: 2500000,
                    max: 4500000,
                    currency: 'INR',
                    display: '₹25L - ₹45L'
                },
                skills: ['SQL', 'Excel', 'Data Analysis', 'Tableau', 'Business Intelligence'],
                primarySkill: 'SQL',
                description: 'Analyze business metrics and provide insights to drive growth.',
                requirements: [
                    '3+ years of business analysis experience',
                    'Strong SQL and Excel skills',
                    'Experience with BI tools',
                    'E-commerce experience is a plus'
                ],
                responsibilities: [
                    'Analyze business data and trends',
                    'Create dashboards and reports',
                    'Support strategic decision making'
                ],
                experienceLevel: 'Mid',
                employmentType: 'Full-time',
                postedBy: user._id
            },
            {
                title: 'Site Reliability Engineer',
                company: 'Swiggy',
                location: 'Bengaluru, India',
                salary: {
                    min: 4000000,
                    max: 7000000,
                    currency: 'INR',
                    display: '₹40L - ₹70L'
                },
                skills: ['Linux', 'Python', 'Monitoring', 'Incident Management', 'Automation'],
                primarySkill: 'Linux',
                description: 'Ensure 99.99% uptime for our food delivery platform.',
                requirements: [
                    '5+ years in SRE or operations',
                    'Strong Linux and scripting skills',
                    'Experience with monitoring tools',
                    'On-call experience required'
                ],
                responsibilities: [
                    'Monitor system health and performance',
                    'Automate operational tasks',
                    'Handle incidents and outages'
                ],
                experienceLevel: 'Senior',
                employmentType: 'Full-time',
                postedBy: user._id
            }
        ]);

        console.log(`✅ Created ${jobs.length} sample jobs`);
        console.log('\n📊 Seed Data Summary:');
        console.log(`   Users: 1`);
        console.log(`   Jobs: ${jobs.length}`);
        console.log('\n🔐 Login Credentials:');
        console.log(`   Email: ${user.email}`);
        console.log(`   Password: password123`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error);
        process.exit(1);
    }
};

seedData();
