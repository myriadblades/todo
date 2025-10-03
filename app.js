// Modern To-Do App JavaScript
class TodoApp {
    constructor() {
        this.tasks = [];
        this.taskInput = document.getElementById('taskInput');
        this.addBtn = document.getElementById('addBtn');
        this.taskList = document.getElementById('taskList');
        this.totalTasksEl = document.getElementById('totalTasks');
        this.completedTasksEl = document.getElementById('completedTasks');

        this.init();
    }

    init() {
        this.loadTasks();
        this.bindEvents();
        this.updateStats();
        this.renderTasks();
    }

    bindEvents() {
        // Add task on button click
        this.addBtn.addEventListener('click', () => this.addTask());

        // Add task on Enter key press
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask();
            }
        });

        // Handle task list events (delegation)
        this.taskList.addEventListener('click', (e) => {
            const target = e.target;
            const taskItem = target.closest('.task-item');

            if (!taskItem) return;

            const taskId = parseInt(taskItem.dataset.id);

            if (target.classList.contains('task-checkbox')) {
                this.toggleTask(taskId);
            } else if (target.classList.contains('delete-btn')) {
                this.deleteTask(taskId);
            }
        });
    }

    addTask() {
        const text = this.taskInput.value.trim();

        if (!text) {
            this.animateInputError();
            return;
        }

        const newTask = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(newTask);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();

        // Clear input and animate success
        this.taskInput.value = '';
        this.animateAddSuccess();
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        task.completed = !task.completed;
        this.saveTasks();
        this.updateStats();
        this.animateTaskToggle(id);
    }

    deleteTask(id) {
        const taskIndex = this.tasks.findIndex(t => t.id === id);
        if (taskIndex === -1) return;

        // Add removing class for animation
        const taskElement = this.taskList.querySelector(`[data-id="${id}"]`);
        if (taskElement) {
            taskElement.classList.add('removing');
        }

        // Remove after animation
        setTimeout(() => {
            this.tasks.splice(taskIndex, 1);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
        }, 400);
    }

    renderTasks() {
        this.taskList.innerHTML = '';

        if (this.tasks.length === 0) {
            this.renderEmptyState();
            return;
        }

        this.tasks.forEach((task, index) => {
            const taskElement = this.createTaskElement(task, index);
            this.taskList.appendChild(taskElement);
        });
    }

    createTaskElement(task, index) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id;
        li.style.animationDelay = `${index * 0.1}s`;

        li.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
            <span class="task-text">${this.escapeHtml(task.text)}</span>
            <button class="delete-btn">×</button>
        `;

        return li;
    }

    renderEmptyState() {
        const emptyDiv = document.createElement('div');
        emptyDiv.className = 'empty-state';
        emptyDiv.innerHTML = `
            <div style="font-size: 3rem; margin-bottom: 1rem;">📝</div>
            <div>No tasks yet. Add one above!</div>
        `;
        this.taskList.appendChild(emptyDiv);
    }

    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;

        this.totalTasksEl.textContent = `${total} task${total !== 1 ? 's' : ''} total`;
        this.completedTasksEl.textContent = `${completed} completed`;
    }

    saveTasks() {
        try {
            localStorage.setItem('modern-todo-tasks', JSON.stringify(this.tasks));
        } catch (e) {
            console.warn('Failed to save tasks to localStorage:', e);
        }
    }

    loadTasks() {
        try {
            const saved = localStorage.getItem('modern-todo-tasks');
            if (saved) {
                this.tasks = JSON.parse(saved);
            }
        } catch (e) {
            console.warn('Failed to load tasks from localStorage:', e);
            this.tasks = [];
        }
    }

    animateInputError() {
        this.taskInput.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => {
            this.taskInput.style.animation = '';
        }, 500);
    }

    animateAddSuccess() {
        this.addBtn.style.animation = 'bounce 0.6s ease-out';
        setTimeout(() => {
            this.addBtn.style.animation = '';
        }, 600);
    }

    animateTaskToggle(id) {
        const taskElement = this.taskList.querySelector(`[data-id="${id}"]`);
        if (taskElement) {
            taskElement.style.animation = 'completedPulse 0.6s ease-out';
            setTimeout(() => {
                taskElement.style.animation = '';
            }, 600);
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Add custom animations to CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }

    @keyframes bounce {
        0%, 20%, 53%, 80%, 100% { transform: translateY(0); }
        40%, 43% { transform: translateY(-8px); }
        70% { transform: translateY(-4px); }
        90% { transform: translateY(-2px); }
    }
`;
document.head.appendChild(style);

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});

// Add some fun keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to add task quickly
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        const addBtn = document.getElementById('addBtn');
        if (addBtn) addBtn.click();
    }

    // Escape to clear input
    if (e.key === 'Escape') {
        const taskInput = document.getElementById('taskInput');
        if (taskInput) taskInput.value = '';
    }
});
