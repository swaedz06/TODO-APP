// ============================================================================
// TaskFlow — Interactive To-Do List (Vanilla JS + LocalStorage)
// ============================================================================

const STORAGE_KEY = 'todo_app_tasks';

// Central application state
let tasks = [];
let currentFilter = 'all';
let nextId = 1;

// DOM element references
const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskError = document.getElementById('task-error');
const taskList = document.getElementById('task-list');
const taskCounter = document.getElementById('task-counter');
const completedStats = document.getElementById('completed-stats');
const filterGroup = document.querySelector('.filter-group');
const filterButtons = document.querySelectorAll('.filter-btn');
const clearCompletedBtn = document.getElementById('clear-completed-btn');
const emptyState = document.getElementById('empty-state');
const emptyTitle = document.getElementById('empty-title');
const emptySubtitle = document.getElementById('empty-subtitle');

// ============================================================================
// Persistence (LocalStorage)
// ============================================================================

/**
 * Load tasks from localStorage and safely handle missing or corrupted data.
 */
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      tasks = [];
      nextId = 1;
      return;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      tasks = [];
      nextId = 1;
      return;
    }

    // Validate each stored item so malformed entries cannot break rendering
    tasks = parsed
      .filter(
        (item) =>
          item &&
          typeof item === 'object' &&
          typeof item.text === 'string' &&
          item.text.trim().length > 0
      )
      .map((item, index) => ({
        id: Number.isFinite(Number(item.id)) ? Number(item.id) : index + 1,
        text: item.text.trim(),
        done: Boolean(item.done),
      }));

    // Ensure future task IDs stay strictly unique
    const maxId = tasks.reduce((max, task) => Math.max(max, task.id), 0);
    nextId = maxId + 1;
  } catch (error) {
    console.warn('Could not parse saved tasks from localStorage. Resetting to empty list.', error);
    tasks = [];
    nextId = 1;
  }
}

/**
 * Save the central tasks array to localStorage as JSON.
 */
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Failed to save tasks to localStorage:', error);
  }
}

// ============================================================================
// State Mutations
// ============================================================================

/**
 * Add a new task if the trimmed input text is non-empty.
 * @param {string} rawText
 * @returns {boolean} True if a task was added, false if rejected.
 */
function addTask(rawText) {
  const text = rawText.trim();
  if (!text) {
    showError('Please enter a task before adding.');
    return false;
  }

  const newTask = {
    id: nextId++,
    text,
    done: false,
  };

  tasks.push(newTask);
  clearError();
  save();
  render();
  return true;
}

/**
 * Toggle the completed state of a task by its ID.
 * @param {number} id
 */
function toggleTask(id) {
  const target = tasks.find((task) => task.id === id);
  if (!target) return;

  target.done = !target.done;
  save();
  render();
}

/**
 * Delete a task by its ID.
 * @param {number} id
 */
function deleteTask(id) {
  const initialLength = tasks.length;
  tasks = tasks.filter((task) => task.id !== id);

  if (tasks.length !== initialLength) {
    save();
    render();
  }
}

/**
 * Remove all completed tasks from the list.
 */
function clearCompleted() {
  const hasCompleted = tasks.some((task) => task.done);
  if (!hasCompleted) return;

  tasks = tasks.filter((task) => !task.done);
  save();
  render();
}

// ============================================================================
// Rendering & UI Updates
// ============================================================================

/**
 * Return tasks matching the currently selected filter.
 * @returns {Array<{id: number, text: string, done: boolean}>}
 */
function getFilteredTasks() {
  if (currentFilter === 'active') {
    return tasks.filter((task) => !task.done);
  }
  if (currentFilter === 'done') {
    return tasks.filter((task) => task.done);
  }
  return tasks;
}

/**
 * Update the remaining task counter, completed count, and Clear Completed button.
 */
function updateCounter() {
  const remainingCount = tasks.filter((task) => !task.done).length;
  const completedCount = tasks.length - remainingCount;

  const taskWord = remainingCount === 1 ? 'task' : 'tasks';
  taskCounter.textContent = `${remainingCount} ${taskWord} left`;
  completedStats.textContent = `${completedCount} completed`;
  clearCompletedBtn.disabled = completedCount === 0;
}

/**
 * Update the empty state visibility and message based on total & filtered tasks.
 * @param {number} visibleCount
 */
function updateEmptyState(visibleCount) {
  if (visibleCount > 0) {
    emptyState.hidden = true;
    return;
  }

  emptyState.hidden = false;

  if (tasks.length === 0) {
    emptyTitle.textContent = 'No tasks yet';
    emptySubtitle.textContent = 'Add your first task above to get started.';
  } else if (currentFilter === 'active') {
    emptyTitle.textContent = 'No active tasks';
    emptySubtitle.textContent = 'Everything on your list is completed!';
  } else if (currentFilter === 'done') {
    emptyTitle.textContent = 'No completed tasks';
    emptySubtitle.textContent = 'Check off a task to see it here.';
  }
}

/**
 * Create a DOM element for a single task using safe textContent assignment.
 * @param {{id: number, text: string, done: boolean}} task
 * @returns {HTMLLIElement}
 */
function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = task.done ? 'task-item completed' : 'task-item';
  li.dataset.id = String(task.id);

  const label = document.createElement('label');
  label.className = 'task-label';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-checkbox';
  checkbox.checked = task.done;
  checkbox.setAttribute('aria-label', `Mark "${task.text}" as ${task.done ? 'incomplete' : 'complete'}`);

  const textSpan = document.createElement('span');
  textSpan.className = 'task-text';
  textSpan.textContent = task.text;

  label.append(checkbox, textSpan);

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'delete-btn';
  deleteBtn.textContent = 'Delete';
  deleteBtn.setAttribute('aria-label', `Delete "${task.text}"`);

  li.append(label, deleteBtn);
  return li;
}

/**
 * Rebuild the visible task list from the central tasks array and update counters.
 */
function render() {
  const visibleTasks = getFilteredTasks();

  // Clear current list before rebuilding
  taskList.textContent = '';

  const fragment = document.createDocumentFragment();
  visibleTasks.forEach((task) => {
    fragment.appendChild(createTaskElement(task));
  });
  taskList.appendChild(fragment);

  updateEmptyState(visibleTasks.length);
  updateCounter();
}

function showError(message) {
  taskError.textContent = message;
  taskInput.setAttribute('aria-invalid', 'true');
  taskInput.focus();
}

function clearError() {
  taskError.textContent = '';
  taskInput.removeAttribute('aria-invalid');
}

/**
 * Switch active filter and update filter button states.
 * @param {'all'|'active'|'done'} filter
 */
function setFilter(filter) {
  currentFilter = filter;
  filterButtons.forEach((btn) => {
    const isActive = btn.dataset.filter === filter;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
  render();
}

// ============================================================================
// Event Listeners
// ============================================================================

taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (addTask(taskInput.value)) {
    taskInput.value = '';
    taskInput.focus();
  }
});

taskInput.addEventListener('input', () => {
  if (taskError.textContent && taskInput.value.trim().length > 0) {
    clearError();
  }
});

// Event delegation for task completion checkboxes
taskList.addEventListener('change', (event) => {
  const checkbox = event.target.closest('.task-checkbox');
  if (!checkbox) return;

  const taskItem = checkbox.closest('.task-item');
  if (!taskItem) return;

  const id = Number(taskItem.dataset.id);
  toggleTask(id);
});

// Event delegation for task Delete buttons
taskList.addEventListener('click', (event) => {
  const deleteBtn = event.target.closest('.delete-btn');
  if (!deleteBtn) return;

  const taskItem = deleteBtn.closest('.task-item');
  if (!taskItem) return;

  const id = Number(taskItem.dataset.id);
  deleteTask(id);
});

// Event delegation for filter buttons
filterGroup.addEventListener('click', (event) => {
  const btn = event.target.closest('.filter-btn');
  if (!btn) return;

  const filter = btn.dataset.filter;
  if (filter) {
    setFilter(filter);
  }
});

clearCompletedBtn.addEventListener('click', clearCompleted);

// ============================================================================
// Initialize Application
// ============================================================================

load();
render();
