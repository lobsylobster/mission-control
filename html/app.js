// Mission-Control Kanban Board - Frontend App

const API_BASE = 'http://localhost:3000/api';
let agents = [];
let tasks = [];
let currentFilters = {
    agent_id: '',
    priority: ''
};

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadAgents();
    loadTasks();
    setupDragAndDrop();
    
    // Auto-refresh every 30 seconds
    setInterval(loadTasks, 30000);
    
    // Refresh agents every 5 minutes
    setInterval(loadAgents, 300000);
});

// ============== API CALLS ==============

async function loadAgents() {
    try {
        const response = await fetch(`${API_BASE}/agents`);
        agents = await response.json();
        populateAgentSelects();
    } catch (error) {
        console.error('Error loading agents:', error);
        showToast('Failed to load agents', 'error');
    }
}

async function loadTasks() {
    try {
        let url = `${API_BASE}/tasks?`;
        if (currentFilters.agent_id) url += `agent_id=${currentFilters.agent_id}&`;
        if (currentFilters.priority) url += `priority=${currentFilters.priority}&`;
        
        const response = await fetch(url);
        tasks = await response.json();
        renderTasks();
        updateWorkingOnBanner();
    } catch (error) {
        console.error('Error loading tasks:', error);
        showToast('Failed to load tasks', 'error');
    }
}

async function createTask(event) {
    event.preventDefault();
    
    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDescription').value;
    const agent_id = document.getElementById('taskAgent').value || null;
    const priority = parseInt(document.getElementById('taskPriority').value);
    const status = document.getElementById('taskStatus').value;
    const due_date = document.getElementById('taskDueDate').value || null;
    const tagsInput = document.getElementById('taskTags').value;
    const tags = tagsInput ? tagsInput.split(',').map(t => t.trim()) : [];
    
    try {
        const response = await fetch(`${API_BASE}/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title,
                description,
                agent_id,
                priority,
                status,
                due_date,
                tags,
                created_by: agent_id || 4 // Default to Lobsy if no agent
            })
        });
        
        if (response.ok) {
            showToast('Task created successfully!', 'success');
            closeNewTaskModal();
            document.getElementById('newTaskForm').reset();
            loadTasks();
        } else {
            throw new Error('Failed to create task');
        }
    } catch (error) {
        console.error('Error creating task:', error);
        showToast('Failed to create task', 'error');
    }
}

async function updateTaskStatus(taskId, newStatus, position = 0) {
    try {
        const response = await fetch(`${API_BASE}/tasks/${taskId}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus, position })
        });
        
        if (!response.ok) {
            throw new Error('Failed to update task status');
        }
        
        loadTasks();
    } catch (error) {
        console.error('Error updating task:', error);
        showToast('Failed to update task', 'error');
    }
}

async function loadStats() {
    try {
        const response = await fetch(`${API_BASE}/stats`);
        const stats = await response.json();
        renderStats(stats);
    } catch (error) {
        console.error('Error loading stats:', error);
        showToast('Failed to load stats', 'error');
    }
}

// ============== RENDERING ==============

function renderTasks() {
    const statuses = ['backlog', 'todo', 'in_progress', 'review', 'done'];
    
    statuses.forEach(status => {
        const column = document.getElementById(`column-${status}`);
        const statusTasks = tasks.filter(t => t.status === status);
        
        // Update count
        document.getElementById(`count-${status}`).textContent = statusTasks.length;
        
        if (statusTasks.length === 0) {
            column.innerHTML = '<div class="empty-column">No tasks yet</div>';
            return;
        }
        
        column.innerHTML = statusTasks
            .sort((a, b) => a.position - b.position)
            .map(task => renderTaskCard(task))
            .join('');
    });
}

function renderTaskCard(task) {
    const priorityEmojis = ['🔴', '🟠', '🟡', '🟢', '⚪'];
    const priorityEmoji = priorityEmojis[task.priority - 1] || '⚪';
    
    const agentEmoji = task.agent_emoji || '👤';
    const agentColor = task.agent_color || '#999';
    
    const relativeTime = getRelativeTime(task.created_at);
    
    const tagsHtml = task.tags && task.tags.length > 0
        ? `<div class="task-tags">${task.tags.map(tag => `<span class="task-tag">${tag}</span>`).join('')}</div>`
        : '';
    
    const descriptionHtml = task.description
        ? `<div class="task-description">${escapeHtml(task.description)}</div>`
        : '';
    
    return `
        <div class="task-card" 
             draggable="true" 
             data-task-id="${task.id}"
             onclick="openTaskDetail(${task.id})"
             ondragstart="handleDragStart(event)"
             ondragend="handleDragEnd(event)">
            <div class="task-card-header">
                <span class="task-priority">${priorityEmoji}</span>
                <span class="task-agent" style="filter: drop-shadow(0 0 8px ${agentColor})">${agentEmoji}</span>
            </div>
            <div class="task-title">${escapeHtml(task.title)}</div>
            ${descriptionHtml}
            ${tagsHtml}
            <div class="task-footer">
                <span class="task-time">🕐 ${relativeTime}</span>
                <span class="task-id">#${task.id}</span>
            </div>
        </div>
    `;
}

function populateAgentSelects() {
    const agentFilter = document.getElementById('agentFilter');
    const taskAgent = document.getElementById('taskAgent');
    
    agents.forEach(agent => {
        const option = `<option value="${agent.id}">${agent.emoji} ${agent.name}</option>`;
        agentFilter.innerHTML += option;
        taskAgent.innerHTML += option;
    });
}

function updateWorkingOnBanner() {
    const workingOnBanner = document.getElementById('workingOnBanner');
    const inProgressTasks = tasks.filter(t => t.status === 'in_progress');
    
    if (inProgressTasks.length === 0) {
        workingOnBanner.innerHTML = '';
        return;
    }
    
    const task = inProgressTasks[0]; // Show first one
    const moreCount = inProgressTasks.length - 1;
    const moreText = moreCount > 0 ? ` +${moreCount} more` : '';
    
    workingOnBanner.innerHTML = `
        <div class="working-on-banner">
            <span style="font-size: 1.2rem">${task.agent_emoji || '⚡'}</span>
            <span><strong>Currently Working:</strong> ${escapeHtml(task.title)}${moreText}</span>
        </div>
    `;
}

function renderStats(stats) {
    const content = document.getElementById('statsContent');
    
    const overall = stats.overall;
    const avgDays = overall.avg_completion_days ? parseFloat(overall.avg_completion_days).toFixed(1) : 'N/A';
    
    content.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-value">${overall.total_tasks}</div>
                <div class="stat-label">Total Tasks</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${overall.in_progress_count}</div>
                <div class="stat-label">⚡ In Progress</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${overall.done_count}</div>
                <div class="stat-label">✅ Completed</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${overall.critical_count}</div>
                <div class="stat-label">🔴 Critical</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${avgDays}</div>
                <div class="stat-label">Avg Days to Complete</div>
            </div>
        </div>
        
        <div class="agent-stats">
            <h3 style="padding: 0 0 1rem 0; color: var(--text-secondary);">📊 Agent Performance</h3>
            ${stats.by_agent.map(agent => `
                <div class="agent-stat-row">
                    <div class="agent-avatar">${agent.emoji}</div>
                    <div class="agent-stat-info">
                        <div class="agent-stat-name">${agent.name}</div>
                        <div class="agent-stat-numbers">
                            <span>📋 ${agent.task_count} tasks</span>
                            <span>⚡ ${agent.active_count} active</span>
                            <span>✅ ${agent.completed_count} done</span>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
        
        ${stats.currently_working_on.length > 0 ? `
            <div style="padding: 1.5rem;">
                <h3 style="padding-bottom: 1rem; color: var(--text-secondary);">⚡ Currently Working On</h3>
                ${stats.currently_working_on.map(task => `
                    <div style="background: var(--bg-tertiary); border: 1px solid var(--border-color); 
                                border-radius: 8px; padding: 1rem; margin-bottom: 0.75rem; cursor: pointer;"
                         onclick="closeStatsModal(); openTaskDetail(${task.id})">
                        <div style="display: flex; align-items: center; gap: 0.75rem;">
                            <span style="font-size: 1.5rem;">${task.agent_emoji}</span>
                            <div style="flex: 1;">
                                <div style="font-weight: 600;">${escapeHtml(task.title)}</div>
                                <div style="font-size: 0.85rem; color: var(--text-secondary);">
                                    ${task.agent_name} • ${getRelativeTime(task.updated_at)}
                                </div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        ` : ''}
    `;
}

async function openTaskDetail(taskId) {
    try {
        const response = await fetch(`${API_BASE}/tasks/${taskId}`);
        const task = await response.json();
        
        const historyResponse = await fetch(`${API_BASE}/tasks/${taskId}/history`);
        const history = await historyResponse.json();
        
        const modal = document.getElementById('taskDetailModal');
        const title = document.getElementById('taskDetailTitle');
        const content = document.getElementById('taskDetailContent');
        
        const priorityEmojis = ['🔴', '🟠', '🟡', '🟢', '⚪'];
        const priorityLabels = ['Critical', 'High', 'Medium', 'Low', 'Trivial'];
        const statusLabels = {
            'backlog': '📋 Backlog',
            'todo': '📌 To Do',
            'in_progress': '⚡ In Progress',
            'review': '👁️ Review',
            'done': '✅ Done'
        };
        
        title.textContent = `Task #${task.id}`;
        
        content.innerHTML = `
            <div style="padding: 1.5rem;">
                <div style="display: flex; align-items: flex-start; gap: 1rem; margin-bottom: 1.5rem;">
                    <span style="font-size: 2rem;">${priorityEmojis[task.priority - 1]}</span>
                    <div style="flex: 1;">
                        <h2 style="font-size: 1.5rem; margin-bottom: 0.5rem;">${escapeHtml(task.title)}</h2>
                        <div style="display: flex; gap: 1rem; color: var(--text-secondary); font-size: 0.9rem;">
                            <span>${statusLabels[task.status]}</span>
                            <span>•</span>
                            <span>${priorityLabels[task.priority - 1]}</span>
                            ${task.agent_name ? `<span>•</span><span>${task.agent_emoji} ${task.agent_name}</span>` : ''}
                        </div>
                    </div>
                </div>
                
                ${task.description ? `
                    <div style="margin-bottom: 1.5rem;">
                        <h3 style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 0.5rem;">Description</h3>
                        <p style="line-height: 1.6;">${escapeHtml(task.description)}</p>
                    </div>
                ` : ''}
                
                ${task.tags && task.tags.length > 0 ? `
                    <div style="margin-bottom: 1.5rem;">
                        <h3 style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 0.5rem;">Tags</h3>
                        <div class="task-tags">
                            ${task.tags.map(tag => `<span class="task-tag">${tag}</span>`).join('')}
                        </div>
                    </div>
                ` : ''}
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1.5rem;">
                    <div>
                        <h3 style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 0.5rem;">Created</h3>
                        <p>${new Date(task.created_at).toLocaleString()}</p>
                    </div>
                    ${task.completed_at ? `
                        <div>
                            <h3 style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 0.5rem;">Completed</h3>
                            <p>${new Date(task.completed_at).toLocaleString()}</p>
                        </div>
                    ` : ''}
                </div>
                
                ${history.length > 0 ? `
                    <div>
                        <h3 style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 0.75rem;">History</h3>
                        <div style="background: var(--bg-tertiary); border-radius: 8px; padding: 1rem; max-height: 300px; overflow-y: auto;">
                            ${history.map(h => `
                                <div style="padding: 0.5rem 0; border-bottom: 1px solid var(--border-color); font-size: 0.85rem;">
                                    <span>${h.agent_emoji || '🤖'}</span>
                                    <strong>${h.action}</strong>
                                    ${h.from_status ? `from <span style="color: var(--color-medium);">${h.from_status}</span>` : ''}
                                    ${h.to_status ? `to <span style="color: var(--color-high);">${h.to_status}</span>` : ''}
                                    <span style="color: var(--text-muted); float: right;">${getRelativeTime(h.created_at)}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
        
        modal.classList.add('show');
    } catch (error) {
        console.error('Error loading task details:', error);
        showToast('Failed to load task details', 'error');
    }
}

// ============== DRAG & DROP ==============

let draggedElement = null;

function setupDragAndDrop() {
    const columns = document.querySelectorAll('.column-content');
    
    columns.forEach(column => {
        column.addEventListener('dragover', handleDragOver);
        column.addEventListener('drop', handleDrop);
        column.addEventListener('dragenter', handleDragEnter);
        column.addEventListener('dragleave', handleDragLeave);
    });
}

function handleDragStart(event) {
    draggedElement = event.target;
    event.target.classList.add('dragging');
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/html', event.target.innerHTML);
}

function handleDragEnd(event) {
    event.target.classList.remove('dragging');
    
    // Remove drag-over class from all columns
    document.querySelectorAll('.column-content').forEach(col => {
        col.classList.remove('drag-over');
    });
}

function handleDragOver(event) {
    if (event.preventDefault) {
        event.preventDefault();
    }
    event.dataTransfer.dropEffect = 'move';
    return false;
}

function handleDragEnter(event) {
    if (event.target.classList.contains('column-content')) {
        event.target.classList.add('drag-over');
    }
}

function handleDragLeave(event) {
    if (event.target.classList.contains('column-content')) {
        event.target.classList.remove('drag-over');
    }
}

function handleDrop(event) {
    if (event.stopPropagation) {
        event.stopPropagation();
    }
    
    event.target.classList.remove('drag-over');
    
    if (draggedElement) {
        const taskId = draggedElement.getAttribute('data-task-id');
        const newStatus = event.target.closest('.kanban-column').getAttribute('data-status');
        
        updateTaskStatus(taskId, newStatus);
        showToast('Task moved successfully!', 'success');
    }
    
    return false;
}

// ============== MODALS ==============

function openNewTaskModal() {
    document.getElementById('newTaskModal').classList.add('show');
}

function closeNewTaskModal() {
    document.getElementById('newTaskModal').classList.remove('show');
}

function openStatsModal() {
    document.getElementById('statsModal').classList.add('show');
    loadStats();
}

function closeStatsModal() {
    document.getElementById('statsModal').classList.remove('show');
}

function closeTaskDetailModal() {
    document.getElementById('taskDetailModal').classList.remove('show');
}

// Close modals on background click
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });
});

// Close modals on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('show');
        });
    }
});

// ============== FILTERS ==============

function applyFilters() {
    currentFilters.agent_id = document.getElementById('agentFilter').value;
    currentFilters.priority = document.getElementById('priorityFilter').value;
    loadTasks();
}

// ============== UTILITIES ==============

function getRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return date.toLocaleDateString();
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}
