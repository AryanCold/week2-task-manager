// =========================================
// TaskFlow — storage.js
// =========================================

const STORAGE_KEY = 'taskflow_tasks';
const THEME_KEY   = 'taskflow_theme';

const Storage = {
  /** Load tasks array from localStorage */
  loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  /** Save tasks array to localStorage */
  saveTasks(tasks) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error('Storage.saveTasks failed:', e);
    }
  },

  /** Load saved theme preference */
  loadTheme() {
    return localStorage.getItem(THEME_KEY) || 'dark';
  },

  /** Persist theme preference */
  saveTheme(theme) {
    localStorage.setItem(THEME_KEY, theme);
  },

  /** Export tasks as a downloadable JSON file */
  exportTasks(tasks) {
    const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `taskflow-backup-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  /** Parse an imported JSON file and return tasks array (or null on error) */
  importTasks(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);
          if (!Array.isArray(data)) throw new Error('Invalid format');
          resolve(data);
        } catch {
          reject(new Error('File is not a valid TaskFlow backup.'));
        }
      };
      reader.onerror = () => reject(new Error('Could not read file.'));
      reader.readAsText(file);
    });
  }
};
