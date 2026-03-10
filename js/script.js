import { storageGet, storageSet } from "./utils.js";

// Check authentication before showing todo UI
const currentUser = storageGet("currentUser");
if (!currentUser) {
    // Show auth container instead of redirecting
    document.getElementById("auth-container").classList.remove("hidden");
    document.getElementById("todo-container").classList.add("hidden");
    document.getElementById("stats").classList.add("hidden");
    document.getElementById("header-actions").classList.add("hidden");
} else {
    // Show todo container
    document.getElementById("auth-container").classList.add("hidden");
    document.getElementById("todo-container").classList.remove("hidden");
    document.getElementById("stats").classList.remove("hidden");
    document.getElementById("header-actions").classList.remove("hidden");
}

// DOM elements
const todoContainer = document.getElementById("todo-container");
const authContainer = document.getElementById("auth-container");
const statsDiv = document.getElementById("stats");
const headerActions = document.getElementById("header-actions");
const themeIcon = document.getElementById("theme-icon");
const logoutBtn = document.getElementById("logout-btn");

const newTaskInput = document.getElementById("new-task");
const addBtn = document.getElementById("add-task");
const deleteSelectedBtn = document.getElementById("delete-selected");
const taskList = document.getElementById("task-list");
const totalTasksSpan = document.getElementById("total-tasks");
const completedTasksSpan = document.getElementById("completed-tasks");
const pendingTasksSpan = document.getElementById("pending-tasks");
const dateFilter = document.getElementById("date-filter");

const progressBar = document.getElementById("progress-bar");
const progressText = document.getElementById("progress-text");

const toastContainer = document.getElementById("toast-container");
const modalOverlay = document.getElementById("modal-overlay");
const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modal-title");
const modalMessage = document.getElementById("modal-message");
const modalConfirmBtn = document.getElementById("modal-confirm");
const modalCancelBtn = document.getElementById("modal-cancel");

let tasks = [];
let theme = storageGet("theme") || "light";
let modalCallback = null;

// ===== TOAST NOTIFICATIONS =====
function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);

    // Auto-remove after 3 seconds
    setTimeout(() => {
        toast.classList.add("removing");
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ===== MODAL CONFIRMATION =====
function showModal(title, message, onConfirm, onCancel = null) {
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    modalCallback = onConfirm;

    modal.classList.remove("hidden");
    modalOverlay.classList.remove("hidden");

    const handleConfirm = () => {
        closeModal();
        if (onConfirm) onConfirm();
    };

    const handleCancel = () => {
        closeModal();
        if (onCancel) onCancel();
    };

    modalConfirmBtn.onclick = handleConfirm;
    modalCancelBtn.onclick = handleCancel;
    modalOverlay.onclick = handleCancel;
}

function closeModal() {
    modal.classList.add("hidden");
    modalOverlay.classList.add("hidden");
    modalConfirmBtn.onclick = null;
    modalCancelBtn.onclick = null;
    modalOverlay.onclick = null;
}

// ===== PROGRESS BAR =====
function updateProgressBar() {
    if (tasks.length === 0) {
        progressBar.style.width = "0%";
        progressText.textContent = "0 of 0 tasks completed";
        return;
    }

    const completed = tasks.filter((t) => t.completed).length;
    const percentage = (completed / tasks.length) * 100;
    progressBar.style.width = percentage + "%";
    progressText.textContent = `${completed} of ${tasks.length} tasks completed`;
}

// ===== INITIALIZATION =====
function init() {
    if (currentUser) {
        document.body.classList.toggle("dark-mode", theme === "dark");
        themeIcon.src = theme === "dark" 
            ? "assets/icons/sun-icon.svg" 
            : "assets/icons/moon-icon.svg";

        loadTasks();
        renderTasks();
        updateStats();
        updateProgressBar();
    }
}

function loadTasks() {
    const all = storageGet("tasks") || {};
    tasks = all[currentUser] || [];
}

function saveTasks() {
    const all = storageGet("tasks") || {};
    all[currentUser] = tasks;
    storageSet("tasks", all);
}

function renderTasks(filter = null) {
    taskList.innerHTML = "";
    let list = [...tasks];

    // Apply filter
    if (filter === "completed") {
        list = list.filter((t) => t.completed);
    } else if (filter === "pending") {
        list = list.filter((t) => !t.completed);
    }

    // Sort by date
    if (dateFilter.value === "newest") {
        list.sort((a, b) => b.created - a.created);
    } else if (dateFilter.value === "oldest") {
        list.sort((a, b) => a.created - b.created);
    }

    // Render each task
    list.forEach((task, idx) => {
        const realIndex = tasks.indexOf(task);
        const li = document.createElement("li");
        li.className = "task-item " + (task.completed ? "completed" : "pending");
        li.innerHTML = `
            <input type="checkbox" data-index="${realIndex}" ${task.completed ? "checked" : ""} />
            <span class="text">${escapeHtml(task.text)}</span>
            <div class="actions">
                <img src="assets/icons/edit.svg" data-index="${realIndex}" class="edit" alt="edit" title="Edit" />
                <img src="assets/icons/delete.svg" data-index="${realIndex}" class="del" alt="delete" title="Delete" />
            </div>
        `;
        taskList.appendChild(li);
    });
}

function updateStats() {
    const total = tasks.length;
    const done = tasks.filter((t) => t.completed).length;
    const pending = total - done;
    totalTasksSpan.textContent = `Total: ${total}`;
    completedTasksSpan.textContent = `Done: ${done}`;
    pendingTasksSpan.textContent = `Pending: ${pending}`;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
    };
    return text.replace(/[&<>"']/g, (c) => map[c]);
}

// ===== EVENT LISTENERS =====
addBtn.addEventListener("click", () => {
    const text = newTaskInput.value.trim();

    if (!text) {
        showToast("Task cannot be empty", "error");
        newTaskInput.focus();
        return;
    }

    if (tasks.some((t) => t.text === text)) {
        showToast("Duplicate task already exists", "error");
        newTaskInput.focus();
        return;
    }

    tasks.push({ text, completed: false, created: Date.now() });
    saveTasks();
    renderTasks();
    updateStats();
    updateProgressBar();
    newTaskInput.value = "";
    newTaskInput.focus();
    showToast("Task added successfully", "success");
});

taskList.addEventListener("click", (e) => {
    const idx = parseInt(e.target.dataset.index);

    // Toggle checkbox
    if (e.target.matches("input[type=checkbox]")) {
        tasks[idx].completed = e.target.checked;
        saveTasks();
        renderTasks();
        updateStats();
        updateProgressBar();
        showToast(
            e.target.checked ? "Task marked as done" : "Task marked as pending",
            "success"
        );
        return;
    }

    // Edit task
    if (e.target.classList.contains("edit")) {
        const oldText = tasks[idx].text;
        const newText = prompt("Edit task:", oldText);

        if (newText === null) return; // User cancelled

        const trimmed = newText.trim();
        if (!trimmed) {
            showToast("Task cannot be empty", "error");
            return;
        }

        if (tasks.some((t, i) => t.text === trimmed && i !== idx)) {
            showToast("Another task with this text already exists", "error");
            return;
        }

        tasks[idx].text = trimmed;
        saveTasks();
        renderTasks();
        showToast("Task updated successfully", "success");
        return;
    }

    // Delete task
    if (e.target.classList.contains("del")) {
        showModal(
            "Delete Task",
            `Remove "${escapeHtml(tasks[idx].text)}"?`,
            () => {
                tasks.splice(idx, 1);
                saveTasks();
                renderTasks();
                updateStats();
                updateProgressBar();
                showToast("Task deleted successfully", "success");
            }
        );
    }
});

deleteSelectedBtn.addEventListener("click", () => {
    const checkboxes = taskList.querySelectorAll("input[type=checkbox]:checked");
    if (checkboxes.length === 0) {
        showToast("No tasks selected", "info");
        return;
    }

    showModal(
        "Delete Selected",
        `Remove ${checkboxes.length} task(s)?`,
        () => {
            const toDelete = Array.from(checkboxes).map((c) => parseInt(c.dataset.index));
            tasks = tasks.filter((_, i) => !toDelete.includes(i));
            saveTasks();
            renderTasks();
            updateStats();
            updateProgressBar();
            showToast("Selected tasks deleted successfully", "success");
        }
    );
});

// Filter by status
totalTasksSpan.addEventListener("click", () => {
    renderTasks();
    showToast("Showing all tasks", "info");
});

completedTasksSpan.addEventListener("click", () => {
    renderTasks("completed");
    showToast("Showing completed tasks", "info");
});

pendingTasksSpan.addEventListener("click", () => {
    renderTasks("pending");
    showToast("Showing pending tasks", "info");
});

// Date filter
dateFilter.addEventListener("change", () => renderTasks());

// Theme toggle
themeIcon.addEventListener("click", () => {
    theme = theme === "light" ? "dark" : "light";
    storageSet("theme", theme);
    document.body.classList.toggle("dark-mode", theme === "dark");
    themeIcon.src = theme === "dark" 
        ? "assets/icons/sun-icon.svg" 
        : "assets/icons/moon-icon.svg";
    showToast(`Switched to ${theme} mode`, "info");
});

// Enter key support
newTaskInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") addBtn.click();
});

// Logout
logoutBtn.addEventListener("click", () => {
    showModal("Logout", "Are you sure you want to log out?", () => {
        storageSet("currentUser", null);
        window.location.href = "../index.html";
    });
});

// Initialize
init();
