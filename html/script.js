// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    initializeNavigation();
    initializeBoard();
    updateTimestamp();
    
    // Update timestamp every minute
    setInterval(updateTimestamp, 60000);
});

// ===== NAVIGATION =====
function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    
    // Navigation switching
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const viewName = item.dataset.view;
            switchView(viewName);
            
            // Update active state
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
        });
    });
    
    // Sidebar toggle
    sidebarToggle.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
    });
}

function switchView(viewName) {
    const views = document.querySelectorAll('.view-container');
    views.forEach(view => view.classList.add('hidden'));
    
    const targetView = document.getElementById(`${viewName}View`);
    if (targetView) {
        targetView.classList.remove('hidden');
        
        // Trigger view-specific initialization
        if (viewName === 'lobsymail') {
            window.initializeLobsyMail && window.initializeLobsyMail();
        }
    }
}

// ===== KANBAN BOARD =====
function initializeBoard() {
    const boardElement = document.getElementById('kanbanBoard');
    
    columns.forEach(column => {
        const columnElement = createColumn(column);
        boardElement.appendChild(columnElement);
    });
}

function createColumn(column) {
    const tasks = agentTasks.filter(task => task.status === column.id);
    
    const columnDiv = document.createElement('div');
    columnDiv.className = 'column';
    columnDiv.innerHTML = `
        <div class="column-header">
            <div class="column-title">
                ${column.title}
            </div>
            <div class="column-count">${tasks.length}</div>
        </div>
        <div class="task-list" id="column-${column.id}">
            ${tasks.length === 0 
                ? '<div class="empty-state">No tasks</div>' 
                : tasks.map(task => createTaskCard(task)).join('')
            }
        </div>
    `;
    
    return columnDiv;
}

function createTaskCard(task) {
    const relativeTime = getRelativeTime(task.timestamp);
    
    return `
        <div class="task-card" data-task-id="${task.id}">
            <div class="task-header">
                <div class="task-title">${task.title}</div>
                <div class="agent-badge ${task.agent}">${task.agent}</div>
            </div>
            <div class="task-description">${task.description}</div>
            <div class="task-footer">
                <div class="task-timestamp">
                    ⏱️ ${relativeTime}
                </div>
                <div class="task-priority priority-${task.priority}">
                    ${task.priority}
                </div>
            </div>
        </div>
    `;
}

function getRelativeTime(timestamp) {
    const now = new Date();
    const taskTime = new Date(timestamp);
    const diffMs = now - taskTime;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
}

function updateTimestamp() {
    const now = new Date();
    const formatted = now.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZone: 'UTC',
        timeZoneName: 'short'
    });
    
    const updateElement = document.getElementById('lastUpdate');
    if (updateElement) {
        updateElement.textContent = formatted;
    }
}

// Add click handlers for task cards (for future interactivity)
document.addEventListener('click', (e) => {
    const taskCard = e.target.closest('.task-card');
    if (taskCard) {
        const taskId = taskCard.dataset.taskId;
        const task = agentTasks.find(t => t.id === parseInt(taskId));
        console.log('Task clicked:', task);
        // Future: open modal with task details
    }
});
