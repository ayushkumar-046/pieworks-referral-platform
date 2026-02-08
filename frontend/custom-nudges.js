// Custom Nudge Management
let customNudges = JSON.parse(localStorage.getItem('customNudges') || '[]');

function showCreateNudge() {
    document.querySelector('.section').style.display = 'none';
    document.getElementById('myReferralsSection').style.display = 'none';
    document.getElementById('createNudgeSection').style.display = 'block';
    document.getElementById('leaderboardSection').style.display = 'none';
    document.getElementById('recruiterSection').style.display = 'none';
    document.getElementById('jobDetails').style.display = 'none';

    loadCustomNudges();
    setupNudgePreview();
}

function setupNudgePreview() {
    const questionInput = document.getElementById('nudgeQuestion');
    const contextInput = document.getElementById('nudgeContext');
    const tagsInput = document.getElementById('nudgeTags');

    questionInput?.addEventListener('input', updatePreview);
    contextInput?.addEventListener('input', updatePreview);
    tagsInput?.addEventListener('input', updatePreview);
}

function updatePreview() {
    const question = document.getElementById('nudgeQuestion')?.value || 'Your question will appear here...';
    const context = document.getElementById('nudgeContext')?.value || 'Context will appear here...';
    const tags = document.getElementById('nudgeTags')?.value;

    document.getElementById('previewQuestion').textContent = question;
    document.getElementById('previewContext').textContent = context;

    const tagsContainer = document.getElementById('previewTags');
    if (tags && tags.trim()) {
        const tagArray = tags.split(',').map(t => t.trim()).filter(t => t);
        tagsContainer.innerHTML = tagArray.map(tag =>
            `<span class="trigger-tag">${tag}</span>`
        ).join('');
        tagsContainer.style.display = 'flex';
    } else {
        tagsContainer.style.display = 'none';
    }
}

function saveCustomNudge() {
    const title = document.getElementById('nudgeTitle')?.value.trim();
    const question = document.getElementById('nudgeQuestion')?.value.trim();
    const context = document.getElementById('nudgeContext')?.value.trim();
    const linkedIn = document.getElementById('nudgeLinkedIn')?.value.trim();
    const tags = document.getElementById('nudgeTags')?.value.trim();

    if (!title || !question) {
        alert('Please enter at least a title and question for your nudge');
        return;
    }

    const nudge = {
        id: Date.now(),
        title,
        question,
        context,
        linkedIn,
        tags: tags ? tags.split(',').map(t => t.trim()) : [],
        createdAt: new Date().toISOString()
    };

    customNudges.push(nudge);
    localStorage.setItem('customNudges', JSON.stringify(customNudges));

    // Clear form
    document.getElementById('nudgeTitle').value = '';
    document.getElementById('nudgeQuestion').value = '';
    document.getElementById('nudgeContext').value = '';
    document.getElementById('nudgeLinkedIn').value = '';
    document.getElementById('nudgeTags').value = '';
    updatePreview();

    alert('✅ Custom nudge saved!');
    loadCustomNudges();
}

function loadCustomNudges() {
    const list = document.getElementById('customNudgesList');

    if (customNudges.length === 0) {
        list.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <h3>No custom nudges yet</h3>
                <p>Create your first nudge to remember potential candidates!</p>
            </div>
        `;
        return;
    }

    list.innerHTML = customNudges.map(nudge => `
        <div class="custom-nudge-item">
            <div class="custom-nudge-content">
                <h4>${nudge.title}</h4>
                <p><strong>Q:</strong> ${nudge.question}</p>
                ${nudge.context ? `<p>${nudge.context}</p>` : ''}
                ${nudge.linkedIn ? `<a href="${nudge.linkedIn}" target="_blank" class="linkedin-link">View LinkedIn</a>` : ''}
                ${nudge.tags.length > 0 ? `
                    <div class="custom-nudge-tags">
                        ${nudge.tags.map(tag => `<span class="trigger-tag">${tag}</span>`).join('')}
                    </div>
                ` : ''}
            </div>
            <button class="btn-delete" onclick="deleteCustomNudge(${nudge.id})">Delete</button>
        </div>
    `).join('');
}

function deleteCustomNudge(id) {
    if (confirm('Are you sure you want to delete this nudge?')) {
        customNudges = customNudges.filter(n => n.id !== id);
        localStorage.setItem('customNudges', JSON.stringify(customNudges));
        loadCustomNudges();
    }
}

// Show welcome modal for new users
function showWelcomeModal() {
    const hasSeenWelcome = localStorage.getItem('hasSeenWelcome');

    if (!hasSeenWelcome && currentUser) {
        setTimeout(() => {
            const shouldCreateNudge = confirm(
                `👋 Welcome ${currentUser.name}!\n\n` +
                `Would you like to create a custom nudge to help you remember potential candidates?\n\n` +
                `Custom nudges help you:\n` +
                `• Remember former colleagues\n` +
                `• Track potential candidates\n` +
                `• Organize your network\n\n` +
                `Click OK to create your first nudge!`
            );

            if (shouldCreateNudge) {
                // Switch to Create Nudge section
                document.querySelectorAll('.nav-link').forEach(link => {
                    link.classList.remove('active');
                    if (link.textContent === 'Create Nudge') {
                        link.classList.add('active');
                    }
                });
                showCreateNudge();
            }

            localStorage.setItem('hasSeenWelcome', 'true');
        }, 1000);
    }
}
