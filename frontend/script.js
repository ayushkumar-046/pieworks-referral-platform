// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';
let authToken = localStorage.getItem('pieworks_token');
let currentUser = null;
let currentJob = null;
let userScore = null;
let isSignupMode = false;

// DOM Elements
const loginModal = document.getElementById('loginModal');
const loginForm = document.getElementById('loginForm');
const app = document.getElementById('app');
const jobsList = document.getElementById('jobsList');
const jobDetails = document.getElementById('jobDetails');
const nudgesContainer = document.getElementById('nudgesContainer');
const logoutBtn = document.getElementById('logoutBtn');
const toggleAuthLink = document.getElementById('toggleAuth');
const authButton = document.getElementById('authButton');
const nameGroup = document.getElementById('nameGroup');
const toggleText = document.getElementById('toggleText');
const demoHint = document.getElementById('demoHint');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    if (authToken) {
        verifyToken();
    } else {
        showLogin();
    }

    loginForm.addEventListener('submit', handleAuth);
    logoutBtn.addEventListener('click', handleLogout);
    toggleAuthLink.addEventListener('click', toggleAuthMode);
});

// Show/Hide Login
function showLogin() {
    loginModal.style.display = 'flex';
    app.style.display = 'none';
}

function hideLogin() {
    loginModal.style.display = 'none';
    app.style.display = 'block';
}

// Toggle between Sign In and Sign Up
function toggleAuthMode(e) {
    e.preventDefault();
    isSignupMode = !isSignupMode;

    if (isSignupMode) {
        // Switch to Sign Up mode
        nameGroup.style.display = 'block';
        authButton.textContent = 'Sign Up';
        toggleText.textContent = 'Already have an account?';
        toggleAuthLink.textContent = 'Sign In';
        demoHint.style.display = 'none';
        document.getElementById('email').value = '';
        document.getElementById('password').value = '';
    } else {
        // Switch to Sign In mode
        nameGroup.style.display = 'none';
        authButton.textContent = 'Sign In';
        toggleText.textContent = "Don't have an account?";
        toggleAuthLink.textContent = 'Sign Up';
        demoHint.style.display = 'block';
        document.getElementById('email').value = 'arjun@example.com';
        document.getElementById('password').value = 'password123';
    }
}

// Handle Authentication (Sign In or Sign Up)
async function handleAuth(e) {
    e.preventDefault();

    if (isSignupMode) {
        await handleSignup();
    } else {
        await handleLogin();
    }
}

// Handle Sign Up
async function handleSignup() {
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (!name) {
        alert('Please enter your name');
        return;
    }

    console.log('Attempting signup with:', { name, email, password: '***' });

    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });

        const result = await response.json();
        console.log('Signup response:', result);

        if (result.success && result.data && result.data.token) {
            authToken = result.data.token;
            localStorage.setItem('pieworks_token', authToken);
            currentUser = result.data;
            updateUserInfo();
            hideLogin();
            initializeApp();
            alert(`✅ Account created successfully! Welcome ${name}!\n\nYou can now sign in with:\nEmail: ${email}\nPassword: (the one you just entered)`);
        } else {
            alert('Signup failed: ' + (result.message || 'Please try again'));
        }
    } catch (error) {
        console.error('Signup error:', error);
        alert('Error connecting to server. Please make sure the backend is running.');
    }
}

// Handle Login
async function handleLogin() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    console.log('Attempting login with:', { email, password: '***' });

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const result = await response.json();
        console.log('Login response:', result);

        if (result.success && result.data && result.data.token) {
            authToken = result.data.token;
            localStorage.setItem('pieworks_token', authToken);
            currentUser = result.data;
            updateUserInfo();
            hideLogin();
            initializeApp();
        } else {
            alert('Login failed: ' + (result.message || 'Invalid credentials') + '\n\nPlease check your email and password.');
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('Error connecting to server. Please make sure the backend is running.');
    }
}

// Verify Token
async function verifyToken() {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        const data = await response.json();

        if (data.success && data.data) {
            currentUser = data.data;
            updateUserInfo();
            hideLogin();
            initializeApp();
        } else {
            localStorage.removeItem('pieworks_token');
            authToken = null;
            showLogin();
        }
    } catch (error) {
        console.error('Token verification failed:', error);
        localStorage.removeItem('pieworks_token');
        authToken = null;
        showLogin();
    }
}

// Update User Info
function updateUserInfo() {
    const userNameEl = document.getElementById('userName');
    if (userNameEl && currentUser && currentUser.name) {
        userNameEl.textContent = currentUser.name;
    }
}

// Load Gamification Score
async function loadGamificationScore() {
    try {
        const response = await fetch(`${API_BASE_URL}/gamification/score`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        const data = await response.json();

        if (data.success) {
            userScore = data.data;
            updateScoreDisplay();
        }
    } catch (error) {
        console.error('Error loading score:', error);
    }
}

// Update Score Display
function updateScoreDisplay() {
    if (!userScore) return;

    document.getElementById('userPoints').textContent = `${userScore.points} pts`;
    document.getElementById('userLevel').textContent = userScore.level.charAt(0).toUpperCase() + userScore.level.slice(1);
    document.getElementById('totalReferrals').textContent = userScore.totalReferrals || 0;
    document.getElementById('totalEarnings').textContent = `₹${(userScore.successfulHires || 0) * 100000}`;
    document.getElementById('successRate').textContent = userScore.totalReferrals > 0 ?
        `${Math.round((userScore.successfulHires / userScore.totalReferrals) * 100)}%` : '0%';
    document.getElementById('streak').textContent = userScore.streak || 0;
}

// Handle Logout
function handleLogout() {
    localStorage.removeItem('pieworks_token');
    authToken = null;
    currentUser = null;
    showLogin();
}

// Load Jobs
async function loadJobs() {
    try {
        const response = await fetch(`${API_BASE_URL}/jobs`);
        const data = await response.json();

        if (data.success) {
            displayJobs(data.data);
        }
    } catch (error) {
        console.error('Error loading jobs:', error);
    }
}

// Display Jobs
function displayJobs(jobs) {
    jobsList.innerHTML = jobs.map(job => {
        const companyInitial = job.company.charAt(0).toUpperCase();
        const topSkills = job.skills.slice(0, 3);

        return `
            <div class="job-card" onclick="selectJob('${job._id}')">
                <div class="job-card-header">
                    <div class="job-card-logo">${companyInitial}</div>
                    <div class="job-card-title">
                        <h3>${job.title}</h3>
                        <p class="job-card-company">${job.company}</p>
                    </div>
                </div>
                <div class="job-card-meta">
                    <span>📍 ${job.location}</span>
                    <span>💰 ${job.salary.display}</span>
                </div>
                <div class="job-card-skills">
                    ${topSkills.map(skill => `<span class="skill-badge">${skill}</span>`).join('')}
                </div>
            </div>
        `;
    }).join('');
}

// Select Job
async function selectJob(jobId) {
    try {
        const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`);
        const data = await response.json();

        if (data.success) {
            currentJob = data.data;
            displayJobDetails(currentJob);
            loadNudges(jobId);

            // Scroll to job details
            document.getElementById('jobDetails').scrollIntoView({ behavior: 'smooth' });
        }
    } catch (error) {
        console.error('Error loading job:', error);
    }
}

// Display Job Details
function displayJobDetails(job) {
    const companyInitial = job.company.charAt(0).toUpperCase();

    document.getElementById('companyInitial').textContent = companyInitial;
    document.getElementById('jobTitle').textContent = job.title;
    document.getElementById('jobCompany').textContent = job.company;
    document.getElementById('jobLocation').textContent = `📍 ${job.location}`;
    document.getElementById('jobSalary').textContent = `💰 ${job.salary.display}`;
    document.getElementById('jobDescription').textContent = job.description;

    const reqList = document.getElementById('jobRequirements');
    reqList.innerHTML = job.requirements.map(req => `<li>${req}</li>`).join('');

    const skillsDiv = document.getElementById('jobSkills');
    skillsDiv.innerHTML = job.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('');

    jobDetails.style.display = 'block';
}

// Load Nudges
async function loadNudges(jobId) {
    try {
        const response = await fetch(`${API_BASE_URL}/nudges/${jobId}`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        const data = await response.json();

        if (data.success) {
            displayNudges(data.nudges);
        }
    } catch (error) {
        console.error('Error loading nudges:', error);
        nudgesContainer.innerHTML = '<p>Error loading nudges. Please try again.</p>';
    }
}

// Display Nudges
function displayNudges(nudges) {
    nudgesContainer.innerHTML = nudges.map((nudge, index) => `
        <div class="nudge-card">
            <div class="nudge-icon">${nudge.icon}</div>
            <span class="nudge-type">${nudge.type.replace('_', ' ')}</span>
            <p class="nudge-question">${nudge.question}</p>
            <p class="nudge-context">${nudge.context}</p>
            ${nudge.memoryTriggers ? `
                <div class="memory-triggers">
                    ${nudge.memoryTriggers.map(trigger =>
        `<span class="trigger-tag">${trigger}</span>`
    ).join('')}
                </div>
            ` : ''}
            <div class="nudge-action">
                <input type="text" 
                       id="name-${index}" 
                       placeholder="Enter candidate name..." 
                       class="name-input">
                <button onclick="createReferral(${index}, '${nudge.type}')" 
                        class="btn-refer">
                    Refer
                </button>
            </div>
        </div>
    `).join('');
}

// Create Referral
async function createReferral(nudgeIndex, nudgeType) {
    const nameInput = document.getElementById(`name-${nudgeIndex}`);
    const referredName = nameInput.value.trim();

    if (!referredName) {
        alert('Please enter a candidate name');
        return;
    }

    const referralData = {
        jobId: currentJob._id,
        referredName: referredName,
        referredEmail: `${referredName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
        linkedInUrl: document.getElementById(`linkedin-${nudgeIndex}`)?.value.trim() || undefined,
        nudgeType: nudgeType,
        message: `Hi ${referredName}, I saw this ${currentJob.title} role at ${currentJob.company} and thought of you!`
    };

    try {
        const response = await fetch(`${API_BASE_URL}/referrals`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify(referralData)
        });

        const data = await response.json();

        if (data.success) {
            // Update gamification score
            await updateGamificationScore('referral_created', data.data._id);

            alert(`✅ Referral created successfully!\n\nYou referred ${referredName} for ${currentJob.title} at ${currentJob.company}.\n\n+10 points earned!\nPotential bonus: ₹1,00,000 if hired!`);
            nameInput.value = '';

            // Reload score
            await loadGamificationScore();
        } else {
            alert('Error creating referral: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error creating referral. Please try again.');
    }
}

// Update Gamification Score
async function updateGamificationScore(action, referralId) {
    try {
        const response = await fetch(`${API_BASE_URL}/gamification/update`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ action, referralId })
        });

        const data = await response.json();

        if (data.success && data.newBadges && data.newBadges.length > 0) {
            const badgeNames = data.newBadges.map(b => b.replace('_', ' ').toUpperCase()).join(', ');
            alert(`🎉 New badge earned: ${badgeNames}!`);
        }
    } catch (error) {
        console.error('Error updating score:', error);
    }
}

// Navigation
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const text = link.textContent;

            // Update active state
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Show appropriate section
            if (text === 'Jobs') {
                showJobsSection();
            } else if (text === 'My Referrals') {
                showMyReferrals();
            } else if (text === 'Leaderboard') {
                showLeaderboard();
            } else if (text === 'Recruiter') {
                showRecruiterDashboard();
            }
        });
    });
}

function showJobsSection() {
    document.querySelector('.section').style.display = 'block';
    document.getElementById('myReferralsSection').style.display = 'none';
    document.getElementById('leaderboardSection').style.display = 'none';
    document.getElementById('jobDetails').style.display = 'none';
}

function showMyReferrals() {
    document.querySelector('.section').style.display = 'none';
    document.getElementById('myReferralsSection').style.display = 'block';
    document.getElementById('leaderboardSection').style.display = 'none';
    document.getElementById('jobDetails').style.display = 'none';
    loadMyReferrals();
}

function showLeaderboard() {
    document.querySelector('.section').style.display = 'none';
    document.getElementById('myReferralsSection').style.display = 'none';
    document.getElementById('leaderboardSection').style.display = 'block';
    document.getElementById('jobDetails').style.display = 'none';
    loadLeaderboard();
}

// Load My Referrals
async function loadMyReferrals() {
    try {
        const response = await fetch(`${API_BASE_URL}/referrals/my`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        const data = await response.json();

        if (data.success) {
            displayMyReferrals(data.data);
        }
    } catch (error) {
        console.error('Error loading referrals:', error);
    }
}

// Display My Referrals
function displayMyReferrals(referrals) {
    const referralsList = document.getElementById('referralsList');

    if (!referrals || referrals.length === 0) {
        referralsList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📋</div>
                <h3>No referrals yet</h3>
                <p>Start referring candidates to earn rewards!</p>
            </div>
        `;
        return;
    }

    referralsList.innerHTML = referrals.map(referral => {
        const initial = referral.referredName.charAt(0).toUpperCase();
        const date = new Date(referral.createdAt).toLocaleDateString();
        const jobTitle = referral.job ? referral.job.title : 'Job';
        const company = referral.job ? referral.job.company : 'Company';

        return `
            <div class="referral-card">
                <div class="referral-avatar">${initial}</div>
                <div class="referral-info">
                    <h4>${referral.referredName}</h4>
                    <p class="referral-job">${jobTitle} at ${company}</p>
                    <div class="referral-meta">
                        <span>📅 ${date}</span>
                        <span>💰 ₹${(referral.bonusAmount / 1000).toFixed(0)}K bonus</span>
                    </div>
                </div>
                <span class="referral-status status-${referral.status}">${referral.status}</span>
            </div>
        `;
    }).join('');
}

// Load Leaderboard
async function loadLeaderboard() {
    try {
        const response = await fetch(`${API_BASE_URL}/gamification/leaderboard`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        const data = await response.json();

        if (data.success) {
            displayLeaderboard(data.data);
        }
    } catch (error) {
        console.error('Error loading leaderboard:', error);
    }
}

// Display Leaderboard
function displayLeaderboard(leaderboard) {
    const leaderboardList = document.getElementById('leaderboardList');

    if (!leaderboard || leaderboard.length === 0) {
        leaderboardList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🏆</div>
                <h3>No data yet</h3>
                <p>Be the first to make referrals!</p>
            </div>
        `;
        return;
    }

    leaderboardList.innerHTML = leaderboard.map((item, index) => {
        const initial = item.user && item.user.name ? item.user.name.charAt(0).toUpperCase() : '?';
        const name = item.user && item.user.name ? item.user.name : 'Unknown';
        const rank = index + 1;

        return `
            <div class="leaderboard-item">
                <div class="leaderboard-rank">#${rank}</div>
                <div class="leaderboard-user">
                    <div class="leaderboard-avatar">${initial}</div>
                    <div>
                        <div class="leaderboard-name">${name}</div>
                        <span class="leaderboard-level">${item.level}</span>
                    </div>
                </div>
                <div class="leaderboard-stats">
                    <div class="leaderboard-stat">
                        <div class="leaderboard-stat-value">${item.totalReferrals || 0}</div>
                        <div class="leaderboard-stat-label">Referrals</div>
                    </div>
                    <div class="leaderboard-stat">
                        <div class="leaderboard-stat-value">${item.successfulHires || 0}</div>
                        <div class="leaderboard-stat-label">Hires</div>
                    </div>
                </div>
                <div class="leaderboard-points">${item.points || 0} pts</div>
            </div>
        `;
    }).join('');
}

// Initialize navigation after login
function initializeApp() {
    setupNavigation();
    loadJobs();
    loadGamificationScore();
}
