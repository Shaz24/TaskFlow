const taskForm = document.getElementById('task-form');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const pendingCountEl = document.getElementById('pending-count');
const filterBtns = document.querySelectorAll('.filter-btn');
const notificationContainer = document.getElementById('notification-container');
const taskSearch = document.getElementById('task-search');
const clearAllBtn = document.getElementById('clear-all-btn');

let currentFilter = 'all';
let searchQuery = '';

// Fetch and display tasks
async function fetchTasks() {
    try {
        const response = await fetch('/tasks');
        if (!response.ok) throw new Error('Failed to fetch tasks');
        const tasks = await response.json();
        renderTasks(tasks);
        updateStats(tasks);
    } catch (error) {
        console.error('Error fetching tasks:', error);
        showNotification('Error connecting to server', 'error');
    }
}

function renderTasks(tasks) {
    taskList.innerHTML = '';
    
    let filteredTasks = tasks.filter(task => {
        const matchesFilter = currentFilter === 'all' || task.status === currentFilter;
        const matchesSearch = task.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    if (filteredTasks.length === 0) {
        emptyState.style.display = 'flex';
        taskList.style.display = 'none';
        return;
    }

    emptyState.style.display = 'none';
    taskList.style.display = 'flex';

    filteredTasks.forEach(task => {
        const date = new Date(task.deadline).toLocaleString([], { 
            dateStyle: 'medium', 
            timeStyle: 'short' 
        });
        
        const card = document.createElement('div');
        card.className = `task-card status-${task.status}`;
        card.innerHTML = `
            <div class="task-info">
                <h3>${escapeHtml(task.name)}</h3>
                <div class="task-deadline">
                    <span>📅</span> ${date}
                </div>
                <span class="status-badge status-${task.status}">${task.status}</span>
            </div>
            <div class="task-actions">
                ${task.status !== 'Completed' ? `
                    <button class="btn-action btn-complete" data-id="${task.id}" title="Mark as Completed">
                        ✓
                    </button>
                ` : ''}
                <button class="btn-action btn-delete" data-id="${task.id}" title="Delete Task">
                     🗑️
                </button>
            </div>
        `;

        // Efficient event listeners using the buttons themselves
        const completeBtn = card.querySelector('.btn-complete');
        if (completeBtn) {
            completeBtn.addEventListener('click', () => markComplete(task.id));
        }
        
        const deleteBtn = card.querySelector('.btn-delete');
        deleteBtn.addEventListener('click', () => deleteTask(task.id));

        taskList.appendChild(card);
    });
}

function updateStats(tasks) {
    const pending = tasks.filter(t => t.status === 'Pending' || t.status === 'Overdue').length;
    pendingCountEl.textContent = `${pending} Pending / Overdue`;
}

// Add new task
taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('task-name');
    const deadlineInput = document.getElementById('task-deadline');
    
    const name = nameInput.value;
    const deadline = deadlineInput.value;

    try {
        const response = await fetch('/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, deadline })
        });

        if (response.ok) {
            nameInput.value = '';
            deadlineInput.value = '';
            showNotification('Task added successfully!');
            fetchTasks();
        } else {
            showNotification('Could not add task', 'error');
        }
    } catch (error) {
        console.error('Error adding task:', error);
        showNotification('Network error', 'error');
    }
});

// Mark task as complete
async function markComplete(id) {
    try {
        const response = await fetch(`/tasks/${id}`, { method: 'PUT' });
        if (response.ok) {
            showNotification('Task marked as completed!');
            fetchTasks();
        }
    } catch (error) {
        console.error('Error updating task:', error);
    }
}

// Delete task
async function deleteTask(id) {
    console.log('Attempting to delete task:', id);
    try {
        const response = await fetch(`/tasks/${id}`, { method: 'DELETE' });
        if (response.ok) {
            console.log('Task deleted successfully');
            showNotification('Task deleted');
            fetchTasks();
        } else {
            console.error('Failed to delete task:', response.status);
            showNotification('Failed to delete task', 'error');
        }
    } catch (error) {
        console.error('Error deleting task:', error);
        showNotification('Network error', 'error');
    }
}

// Helper: Show notification
function showNotification(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${type === 'success' ? '✅' : '❌'}</span>
        <span class="toast-msg">${message}</span>
    `;
    notificationContainer.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Helper: Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Filter logic
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        fetchTasks();
    });
});

// Polling for overdue updates every minute
setInterval(fetchTasks, 60000);

// Search logic
taskSearch.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    fetchTasks();
});

// Clear All logic
clearAllBtn.addEventListener('click', async () => {
    if (!confirm('Are you sure you want to delete ALL tasks? This cannot be undone.')) return;
    try {
        const response = await fetch('/tasks');
        const tasks = await response.json();
        for (const task of tasks) {
            await fetch(`/tasks/${task.id}`, { method: 'DELETE' });
        }
        showNotification('All tasks cleared');
        fetchTasks();
    } catch (error) {
        console.error('Error clearing tasks:', error);
    }
});

// Initial fetch
fetchTasks();
