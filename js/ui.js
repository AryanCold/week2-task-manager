// =========================================
// TaskFlow — ui.js
// =========================================

const UI = {
  /** Render the filtered + sorted task list */
  renderTasks(tasks) {
    const list  = document.getElementById('taskList');
    const empty = document.getElementById('emptyState');

    if (tasks.length === 0) {
      list.innerHTML = '';
      empty.hidden = false;
      return;
    }

    empty.hidden = true;
    list.innerHTML = tasks.map(t => UI.taskTemplate(t)).join('');

    // Wire drag-and-drop handles
    list.querySelectorAll('.task-item').forEach(el => {
      el.addEventListener('dragstart',  UI.onDragStart);
      el.addEventListener('dragover',   UI.onDragOver);
      el.addEventListener('dragleave',  UI.onDragLeave);
      el.addEventListener('drop',       UI.onDrop);
      el.addEventListener('dragend',    UI.onDragEnd);
    });
  },

  /** Build the HTML string for a single task row */
  taskTemplate(task) {
    const dueStatus = getDueStatus(task.dueDate);
    const dueLabel  = formatDue(task.dueDate);
    const created   = formatDate(task.createdAt);

    const dueBadge = dueStatus
      ? `<span class="task-due ${dueStatus}">${escapeHtml(dueLabel)}</span>`
      : '';

    return `
      <li
        class="task-item${task.completed ? ' completed' : ''}"
        data-id="${task.id}"
        data-priority="${task.priority}"
        draggable="true"
        aria-label="Task: ${escapeHtml(task.text)}"
      >
        <input
          type="checkbox"
          class="task-checkbox"
          ${task.completed ? 'checked' : ''}
          aria-label="Mark complete"
          onchange="App.toggleComplete('${task.id}')"
        />
        <div class="task-body">
          <span class="task-text" ondblclick="App.openEdit('${task.id}')" title="Double-click to edit">
            ${escapeHtml(task.text)}
          </span>
          <div class="task-meta">
            <span class="task-date">${created}</span>
            <span class="priority-badge ${task.priority}">${task.priority}</span>
            ${dueBadge}
          </div>
        </div>
        <div class="task-actions">
          <button class="action-btn" onclick="App.openEdit('${task.id}')" aria-label="Edit task" title="Edit">✏️</button>
          <button class="action-btn delete" onclick="App.deleteTask('${task.id}')" aria-label="Delete task" title="Delete">🗑️</button>
        </div>
      </li>`;
  },

  /** Update the stats bar and progress ring */
  updateStats(tasks) {
    const total     = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const active    = total - completed;
    const pct       = total ? Math.round((completed / total) * 100) : 0;

    document.getElementById('totalTasks').textContent     = total;
    document.getElementById('activeTasks').textContent    = active;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('progressPct').textContent    = pct + '%';

    // SVG ring: circumference = 2π×20 ≈ 125.66
    const circ   = 125.66;
    const offset = circ - (circ * pct / 100);
    document.getElementById('progressRing').style.strokeDashoffset = offset;
  },

  /** Update the bulk-actions info line */
  updateBulkInfo(tasks) {
    const completed = tasks.filter(t => t.completed).length;
    document.getElementById('bulkInfo').textContent =
      completed ? `${completed} task${completed !== 1 ? 's' : ''} completed` : '';
  },

  /** Show / hide the edit modal */
  openEditModal(task) {
    const input = document.getElementById('editInput');
    input.value = task.text || '';
    document.getElementById('editPriority').value = task.priority || 'medium';
    document.getElementById('editDueDate').value  = task.dueDate || '';
    document.getElementById('editModal').hidden   = false;
    // Small delay ensures the modal is visible before focusing
    setTimeout(() => { input.focus(); input.select(); }, 50);
  },

  closeEditModal() {
    document.getElementById('editModal').hidden = true;
  },

  /** Show a transient toast notification */
  showToast(message, duration = 2500) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(UI._toastTimer);
    UI._toastTimer = setTimeout(() => toast.classList.remove('show'), duration);
  },

  // ── Drag & Drop ───────────────────────
  _dragId: null,

  onDragStart(e) {
    UI._dragId = e.currentTarget.dataset.id;
    e.currentTarget.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
  },

  onDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    e.currentTarget.classList.add('drag-over');
  },

  onDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
  },

  onDrop(e) {
    e.preventDefault();
    const targetId = e.currentTarget.dataset.id;
    e.currentTarget.classList.remove('drag-over');
    if (UI._dragId && UI._dragId !== targetId) {
      App.reorderTasks(UI._dragId, targetId);
    }
  },

  onDragEnd(e) {
    e.currentTarget.classList.remove('dragging');
    UI._dragId = null;
  }
};
