// =========================================
// TaskFlow — app.js
// =========================================

class TaskManager {
  constructor() {
    this.tasks         = Storage.loadTasks();
    this.currentFilter = 'all';
    this.searchQuery   = '';
    this.sortOrder     = 'newest';
    this.editingId     = null;
    this._lastDeleted  = null;

    this.init();
  }

  // ── Initialise ──────────────────────────
  init() {
    this._applyTheme(Storage.loadTheme());
    this._bindEvents();
    this.render();
  }

  // ── Core render ─────────────────────────
  render() {
    const visible = this._getVisibleTasks();
    UI.renderTasks(visible);
    UI.updateStats(this.tasks);
    UI.updateBulkInfo(this.tasks);
  }

  // ── Task operations ─────────────────────

  addTask(text, priority, dueDate) {
    text = text.trim();
    if (!text) { UI.showToast('⚠️ Task text cannot be empty.'); return; }
    if (text.length > 200) { UI.showToast('⚠️ Task is too long (max 200 chars).'); return; }

    const task = {
      id:        generateId(),
      text,
      priority:  priority || 'medium',
      dueDate:   dueDate || '',
      completed:  false,
      createdAt:  new Date().toISOString()
    };

    this.tasks.unshift(task);
    this._save();
    this.render();
    UI.showToast('✅ Task added!');
  }

  deleteTask(id) {
    const idx = this.tasks.findIndex(t => t.id === id);
    if (idx === -1) return;
    this._lastDeleted = { task: { ...this.tasks[idx] }, idx };
    this.tasks.splice(idx, 1);
    this._save();
    this.render();
    UI.showToast('🗑️ Task deleted. Ctrl+Z to undo.');
  }

  undoDelete() {
    if (!this._lastDeleted) { UI.showToast('Nothing to undo.'); return; }
    const { task, idx } = this._lastDeleted;
    this.tasks.splice(idx, 0, task);
    this._lastDeleted = null;
    this._save();
    this.render();
    UI.showToast('↩️ Task restored!');
  }

  toggleComplete(id) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return;
    task.completed = !task.completed;
    this._save();
    this.render();
    UI.showToast(task.completed ? '🎉 Task completed!' : '🔄 Task reopened.');
  }

  updateTask(id, text, priority, dueDate) {
    text = text.trim();
    if (!text) { UI.showToast('⚠️ Task text cannot be empty.'); return; }
    const task = this.tasks.find(t => t.id === id);
    if (!task) {
      UI.showToast('❌ Could not find task to update.');
      return;
    }
    task.text     = text;
    task.priority = priority;
    task.dueDate  = dueDate;
    this._save();
    this.render();
    UI.showToast('✏️ Task updated.');
  }

  clearCompleted() {
    const count = this.tasks.filter(t => t.completed).length;
    if (!count) { UI.showToast('No completed tasks to clear.'); return; }
    if (!confirm(`Clear ${count} completed task${count !== 1 ? 's' : ''}?`)) return;
    this.tasks = this.tasks.filter(t => !t.completed);
    this._save();
    this.render();
    UI.showToast(`🧹 Cleared ${count} completed task${count !== 1 ? 's' : ''}.`);
  }

  clearAll() {
    if (!this.tasks.length) { UI.showToast('No tasks to clear.'); return; }
    if (!confirm('Delete ALL tasks? This cannot be undone.')) return;
    this.tasks = [];
    this._lastDeleted = null;
    this._save();
    this.render();
    UI.showToast('🗑️ All tasks cleared.');
  }

  reorderTasks(fromId, toId) {
    const fromIdx = this.tasks.findIndex(t => t.id === fromId);
    const toIdx   = this.tasks.findIndex(t => t.id === toId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = this.tasks.splice(fromIdx, 1);
    this.tasks.splice(toIdx, 0, moved);
    this._save();
    this.render();
  }

  // ── Edit modal ──────────────────────────
  openEdit(id) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return;
    this.editingId = id;
    UI.openEditModal(task);
  }

  saveEdit() {
    const id = this.editingId;
    if (!id) {
      UI.showToast('⚠️ No task selected for editing.');
      UI.closeEditModal();
      return;
    }
    const text     = document.getElementById('editInput').value;
    const priority = document.getElementById('editPriority').value;
    const dueDate  = document.getElementById('editDueDate').value;
    this.editingId = null;
    this.updateTask(id, text, priority, dueDate);
    UI.closeEditModal();
  }

  cancelEdit() {
    this.editingId = null;
    UI.closeEditModal();
  }

  // ── Export / Import ─────────────────────
  exportTasks() {
    Storage.exportTasks(this.tasks);
    UI.showToast('⬇️ Backup downloaded.');
  }

  async importTasks(file) {
    try {
      const imported = await Storage.importTasks(file);
      if (!confirm(`Import ${imported.length} tasks? Existing tasks will be replaced.`)) return;
      this.tasks = imported;
      this._save();
      this.render();
      UI.showToast(`⬆️ Imported ${imported.length} tasks.`);
    } catch (e) {
      UI.showToast('❌ ' + e.message);
    }
  }

  // ── Filtering, search, sort ─────────────
  setFilter(filter) {
    this.currentFilter = filter;
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    this.render();
  }

  setSearch(query) {
    this.searchQuery = query.toLowerCase();
    this.render();
  }

  setSort(order) {
    this.sortOrder = order;
    this.render();
  }

  _getVisibleTasks() {
    let list = [...this.tasks];

    if (this.currentFilter === 'active')    list = list.filter(t => !t.completed);
    if (this.currentFilter === 'completed') list = list.filter(t => t.completed);

    if (this.searchQuery) {
      list = list.filter(t => t.text.toLowerCase().includes(this.searchQuery));
    }

    const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };
    switch (this.sortOrder) {
      case 'oldest':
        list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'priority':
        list.sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
        break;
      case 'duedate':
        list.sort((a, b) => {
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate) - new Date(b.dueDate);
        });
        break;
      default:
        list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return list;
  }

  // ── Theme ───────────────────────────────
  _applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.getElementById('themeToggle').querySelector('.theme-icon').textContent =
      theme === 'dark' ? '🌙' : '☀️';
    Storage.saveTheme(theme);
  }

  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    this._applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  // ── Private helpers ─────────────────────
  _save() { Storage.saveTasks(this.tasks); }

  // ── Event bindings ──────────────────────
  _bindEvents() {
    const addBtn    = document.getElementById('addBtn');
    const taskInput = document.getElementById('taskInput');

    addBtn.addEventListener('click', () => this._submitNewTask());
    taskInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this._submitNewTask();
    });

    document.getElementById('searchInput').addEventListener('input',
      debounce(e => this.setSearch(e.target.value), 200)
    );

    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => this.setFilter(btn.dataset.filter));
    });

    document.getElementById('sortSelect').addEventListener('change',
      e => this.setSort(e.target.value)
    );

    document.getElementById('clearCompletedBtn').addEventListener('click', () => this.clearCompleted());
    document.getElementById('clearAllBtn').addEventListener('click', () => this.clearAll());
    document.getElementById('exportBtn').addEventListener('click', () => this.exportTasks());
    document.getElementById('importFile').addEventListener('change', e => {
      if (e.target.files[0]) this.importTasks(e.target.files[0]);
      e.target.value = '';
    });

    document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());

    // Edit modal buttons
    document.getElementById('modalSave').addEventListener('click', () => this.saveEdit());
    document.getElementById('modalCancel').addEventListener('click', () => this.cancelEdit());

    // Click outside modal to close
    document.getElementById('editModal').addEventListener('click', (e) => {
      if (e.target === document.getElementById('editModal')) this.cancelEdit();
    });

    // Keyboard inside modal
    document.getElementById('editInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.saveEdit();
      if (e.key === 'Escape') this.cancelEdit();
    });

    // Global keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        this.undoDelete();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        taskInput.focus();
      }
    });
  }

  _submitNewTask() {
    const text     = document.getElementById('taskInput').value;
    const priority = document.getElementById('prioritySelect').value;
    const dueDate  = document.getElementById('dueDateInput').value;
    this.addTask(text, priority, dueDate);
    document.getElementById('taskInput').value    = '';
    document.getElementById('dueDateInput').value = '';
  }
}

// ── Bootstrap ─────────────────────────────
const App = new TaskManager();
