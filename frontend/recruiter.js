// Recruiter Dashboard Functions
function showRecruiterDashboard() {
    document.querySelector('.section').style.display = 'none';
    document.getElementById('myReferralsSection').style.display = 'none';
    document.getElementById('leaderboardSection').style.display = 'none';
    document.getElementById('recruiterSection').style.display = 'block';
    document.getElementById('jobDetails').style.display = 'none';
    loadRecruiterReferrals('all');
    setupRecruiterFilters();
}

function setupRecruiterFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const status = btn.getAttribute('data-status');
            loadRecruiterReferrals(status);
        });
    });
}

async function loadRecruiterReferrals(status) {
    try {
        // For now, load all referrals (in production, this would be admin-only)
        const response = await fetch(`${API_BASE_URL}/referrals/my`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        const data = await response.json();

        if (data.success) {
            let referrals = data.data;
            if (status !== 'all') {
                referrals = referrals.filter(r => r.status === status);
            }
            displayRecruiterReferrals(referrals);
        }
    } catch (error) {
        console.error('Error loading recruiter referrals:', error);
    }
}

function displayRecruiterReferrals(referrals) {
    const list = document.getElementById('recruiterReferralsList');

    if (!referrals || referrals.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📋</div>
                <h3>No referrals found</h3>
                <p>No referrals match the selected filter</p>
            </div>
        `;
        return;
    }

    list.innerHTML = referrals.map(referral => {
        const initial = referral.referredName.charAt(0).toUpperCase();
        const date = new Date(referral.createdAt).toLocaleDateString();
        const jobTitle = referral.job ? referral.job.title : 'Job';
        const company = referral.job ? referral.job.company : 'Company';
        const linkedInLink = referral.linkedInUrl ?
            `<a href="${referral.linkedInUrl}" target="_blank" class="linkedin-link">
                <svg width="16" height="16" fill="#0A66C2" viewBox="0 0 24 24">
                    <path d="M20.5 2h-17A1.5 1.5 0 002 3.5v17A1.5 1.5 0 003.5 22h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0020.5 2zM8 19H5v-9h3zM6.5 8.25A1.75 1.75 0 118.3 6.5a1.78 1.78 0 01-1.8 1.75zM19 19h-3v-4.74c0-1.42-.6-1.93-1.38-1.93A1.74 1.74 0 0013 14.19a.66.66 0 000 .14V19h-3v-9h2.9v1.3a3.11 3.11 0 012.7-1.4c1.55 0 3.36.86 3.36 3.66z"/>
                </svg>
                View LinkedIn
            </a>` :
            '<span style="color: var(--text-muted); font-size: 13px;">No LinkedIn profile</span>';

        return `
            <div class="recruiter-referral-card">
                <div class="recruiter-card-header">
                    <div class="recruiter-candidate">
                        <div class="referral-avatar">${initial}</div>
                        <div>
                            <h4>${referral.referredName}</h4>
                            <p class="referral-job">${jobTitle} at ${company}</p>
                            <div class="referral-meta">
                                <span>📅 ${date}</span>
                                <span>💰 ₹${(referral.bonusAmount / 1000).toFixed(0)}K</span>
                            </div>
                            ${linkedInLink}
                        </div>
                    </div>
                    <span class="referral-status status-${referral.status}">${referral.status}</span>
                </div>
                <div class="recruiter-actions">
                    ${referral.status === 'pending' ? `
                        <button class="btn-action btn-contact" onclick="updateReferralStatus('${referral._id}', 'contacted')">Contact</button>
                    ` : ''}
                    ${referral.status === 'contacted' || referral.status === 'pending' ? `
                        <button class="btn-action btn-interview" onclick="updateReferralStatus('${referral._id}', 'interviewing')">Interview</button>
                    ` : ''}
                    ${referral.status === 'interviewing' ? `
                        <button class="btn-action btn-hire" onclick="updateReferralStatus('${referral._id}', 'hired')">Hire</button>
                        <button class="btn-action btn-reject" onclick="updateReferralStatus('${referral._id}', 'rejected')">Reject</button>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
}

async function updateReferralStatus(referralId, newStatus) {
    try {
        const response = await fetch(`${API_BASE_URL}/referrals/${referralId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ status: newStatus })
        });

        const data = await response.json();

        if (data.success) {
            alert(`✅ Status updated to: ${newStatus}`);

            // If hired, update gamification
            if (newStatus === 'hired') {
                await updateGamificationScore('referral_hired', referralId);
            }

            // Reload the current filter
            const activeFilter = document.querySelector('.filter-btn.active');
            const currentStatus = activeFilter ? activeFilter.getAttribute('data-status') : 'all';
            loadRecruiterReferrals(currentStatus);
            loadGamificationScore();
        } else {
            alert('Error updating status: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error updating status. Please try again.');
    }
}
