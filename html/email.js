// Email handling for LobsyMail view
let currentEmails = [];
let selectedEmailId = null;

// API endpoint
const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:3000'
    : `http://${window.location.hostname}:3000`;

window.initializeLobsyMail = function() {
    if (currentEmails.length === 0) {
        loadEmails();
    }
    
    // Set up refresh button
    const refreshBtn = document.getElementById('refreshEmails');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            loadEmails();
        });
    }
};

async function loadEmails() {
    const emailList = document.getElementById('emailList');
    emailList.innerHTML = '<div class="loading">Loading emails...</div>';
    
    try {
        const response = await fetch(`${API_BASE}/api/emails`);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        currentEmails = data.emails || [];
        
        renderEmailList();
    } catch (error) {
        console.error('Failed to load emails:', error);
        emailList.innerHTML = `<div class="error">Failed to load emails: ${error.message}</div>`;
    }
}

function renderEmailList() {
    const emailList = document.getElementById('emailList');
    
    if (currentEmails.length === 0) {
        emailList.innerHTML = '<div class="empty-state">No emails found</div>';
        return;
    }
    
    emailList.innerHTML = currentEmails.map(email => {
        const isUnread = !email.flags?.includes('Seen');
        const fromDisplay = formatEmailAddress(email.from);
        return `
        <div class="email-item ${isUnread ? 'unread' : ''} ${selectedEmailId === email.id ? 'selected' : ''}" 
             data-email-id="${email.id}"
             onclick="selectEmail('${email.id}')">
            <div class="email-item-header">
                <div class="email-from">${escapeHtml(fromDisplay)}</div>
                <div class="email-date">${formatEmailDate(email.date)}</div>
            </div>
            <div class="email-subject">${escapeHtml(email.subject)}</div>
        </div>
        `;
    }).join('');
}

async function selectEmail(emailId) {
    selectedEmailId = emailId;
    renderEmailList();
    
    const emailDetail = document.getElementById('emailDetail');
    emailDetail.innerHTML = '<div class="loading">Loading email...</div>';
    
    try {
        const response = await fetch(`${API_BASE}/api/emails/${emailId}`);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        const email = await response.json();
        renderEmailDetail(email);
    } catch (error) {
        console.error('Failed to load email:', error);
        emailDetail.innerHTML = `<div class="error">Failed to load email: ${error.message}</div>`;
    }
}

function renderEmailDetail(email) {
    const emailDetail = document.getElementById('emailDetail');
    
    const fromDisplay = formatEmailAddress(email.from);
    const toDisplay = formatEmailAddress(email.to);
    const ccDisplay = formatEmailAddress(email.cc);
    
    emailDetail.innerHTML = `
        <div class="email-detail-header">
            <div class="email-detail-subject">${escapeHtml(email.subject)}</div>
            <div class="email-detail-meta">
                <div class="email-meta-row">
                    <div class="email-meta-label">From:</div>
                    <div class="email-meta-value">${escapeHtml(fromDisplay)}</div>
                </div>
                ${email.to ? `
                <div class="email-meta-row">
                    <div class="email-meta-label">To:</div>
                    <div class="email-meta-value">${escapeHtml(toDisplay)}</div>
                </div>
                ` : ''}
                <div class="email-meta-row">
                    <div class="email-meta-label">Date:</div>
                    <div class="email-meta-value">${formatEmailDateFull(email.date)}</div>
                </div>
                ${email.cc ? `
                <div class="email-meta-row">
                    <div class="email-meta-label">CC:</div>
                    <div class="email-meta-value">${escapeHtml(ccDisplay)}</div>
                </div>
                ` : ''}
            </div>
        </div>
        <div class="email-detail-body">${escapeHtml(email.body || 'No content')}</div>
    `;
}

function formatEmailDate(dateStr) {
    try {
        const date = new Date(dateStr);
        const now = new Date();
        const diffMs = now - date;
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffHours / 24);
        
        if (diffDays === 0) {
            return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        } else if (diffDays === 1) {
            return 'Yesterday';
        } else if (diffDays < 7) {
            return `${diffDays}d ago`;
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
    } catch (e) {
        return dateStr;
    }
}

function formatEmailDateFull(dateStr) {
    try {
        const date = new Date(dateStr);
        return date.toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            timeZoneName: 'short'
        });
    } catch (e) {
        return dateStr;
    }
}

function formatEmailAddress(addr) {
    if (!addr) return '';
    if (typeof addr === 'string') return addr;
    if (addr.name && addr.addr) return `${addr.name} <${addr.addr}>`;
    if (addr.addr) return addr.addr;
    if (addr.name) return addr.name;
    return JSON.stringify(addr);
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
