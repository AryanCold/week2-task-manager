# ⚡ TaskFlow — Interactive Task Manager

A feature-rich task management application built with **vanilla JavaScript**, HTML5, and CSS3. Built as Week 2 project submission.

---

## Project Description

TaskFlow is a client-side task management app that lets users create, organise, and track their daily work with zero page reloads. Tasks persist across sessions via `localStorage` and can be backed up/restored as JSON files.

---

## Features

- **Add, edit, delete tasks** — inline edit via double-click or edit button; full modal for editing
- **Mark tasks complete/incomplete** — checkbox toggle with strikethrough styling
- **Priority levels** — High 🔴 / Medium 🟡 / Low 🟢 with colour-coded left borders
- **Due dates** — overdue, due-soon, and upcoming badges calculated live
- **Filter tasks** — All / Active / Completed
- **Search** — real-time debounced search across task text
- **Sort** — Newest, Oldest, By Priority, By Due Date
- **Drag & drop reordering** — HTML5 native drag-and-drop API
- **Dark / Light mode** — toggle persisted in `localStorage`
- **Task statistics** — Total, Active, Completed, animated SVG progress ring
- **Undo last delete** — `Ctrl+Z` (or `Cmd+Z` on Mac)
- **Export / Import** — download tasks as JSON backup, restore from file
- **Keyboard shortcuts** — `Enter` to add, `Ctrl+/` to focus input, `Ctrl+Z` to undo
- **Responsive** — works on mobile, tablet, and desktop

---

## How to Use

1. Enter a task in the input field and press **Enter** or click **Add Task**
2. Optionally set a **priority** (High / Medium / Low) and **due date**
3. Click the **checkbox** to mark a task complete
4. **Double-click** the task text (or click ✏️) to edit it
5. Click 🗑️ to delete; press **Ctrl+Z** to undo
6. Use the **filter buttons** (All / Active / Completed) to narrow the list
7. Use the **search bar** to find tasks by keyword
8. Use the **sort dropdown** to reorder by date or priority
9. **Drag and drop** tasks to reorder them manually
10. Click **🌙/☀️** in the top-right to switch dark/light mode
11. Use **Export** to download a JSON backup; **Import** to restore

---

## Setup Instructions

This project has **no dependencies or build step**. To run it:

```bash
# Clone / unzip the project folder
cd week2-task-manager

# Open in browser — any of the following:
open index.html                         # macOS
start index.html                        # Windows
xdg-open index.html                     # Linux

# Or serve with a local server (optional):
npx serve .
python3 -m http.server 3000
```

---

## Code Structure

```
week2-task-manager/
├── index.html          # App shell, semantic HTML structure
├── css/
│   ├── style.css       # Component styles, animations, responsive layout
│   └── theme.css       # CSS custom properties for dark/light themes
├── js/
│   ├── utils.js        # Pure helper functions (ID gen, date formatting, escaping)
│   ├── storage.js      # localStorage adapter + export/import logic
│   ├── ui.js           # DOM rendering, template generation, drag-and-drop handlers
│   └── app.js          # TaskManager class — business logic & event wiring
└── README.md
```

### Architecture

The app uses a **separation-of-concerns** approach across four JS modules:

| Module | Responsibility |
|---|---|
| `utils.js` | Stateless pure functions — ID generation, date formatting, HTML escaping, debounce |
| `storage.js` | All `localStorage` I/O, JSON export/import file handling |
| `ui.js` | DOM mutations, HTML template strings, drag-and-drop event handlers |
| `app.js` | `TaskManager` class — holds state, orchestrates `storage` ↔ `ui`, binds events |

### Data Structure

Each task is stored as a plain JSON object:

```json
{
  "id":        "lf3k8abc2",
  "text":      "Write project README",
  "priority":  "high",
  "dueDate":   "2026-06-20",
  "completed": false,
  "createdAt": "2026-06-17T09:18:12.000Z"
}
```

Tasks are stored as an array under the key `taskflow_tasks` in `localStorage`.

---

## Technical Details

### DOM Manipulation
- `taskList.innerHTML` is rebuilt on each `render()` call using template strings
- Event delegation used for checkbox/button clicks via `onchange`/`onclick` attributes pointing to the global `App` instance
- `querySelectorAll` used for filter-button class toggling

### Array Methods Used
- `Array.filter` — status/search filtering
- `Array.find` — O(n) task lookup by ID
- `Array.findIndex` — for delete/reorder index operations
- `Array.map` — template rendering
- `Array.sort` — multi-strategy sort (date, priority, due date)
- `Array.splice` / `Array.unshift` — add/remove/reorder

### Event Handling
- `keydown` on `taskInput` → submit on Enter
- `keydown` globally → `Ctrl+Z` undo, `Ctrl+/` focus
- `input` (debounced 200ms) on search field
- `change` on filter/sort selects
- `dragstart`, `dragover`, `dragleave`, `drop`, `dragend` for reordering
- `click` on modal overlay → close modal

### Data Persistence
- All writes go through `Storage.saveTasks()` → `localStorage.setItem`
- On load, `Storage.loadTasks()` deserialises the saved array
- Theme preference stored separately under `taskflow_theme`
- Export: `Blob` + `URL.createObjectURL` + `<a>.click()` for file download
- Import: `FileReader.readAsText` + `JSON.parse` + validation

---

## Testing Evidence

| Test Case | Expected | Result |
|---|---|---|
| Add empty task | Toast warning shown, no task added | ✅ Pass |
| Add task > 200 chars | Toast warning, blocked | ✅ Pass |
| Toggle complete | Strikethrough applied, stats updated | ✅ Pass |
| Delete → Ctrl+Z | Task restored at original position | ✅ Pass |
| Filter: Active | Only incomplete tasks shown | ✅ Pass |
| Filter: Completed | Only complete tasks shown | ✅ Pass |
| Search "buy" | Only tasks containing "buy" shown | ✅ Pass |
| Sort by Priority | High tasks appear first | ✅ Pass |
| Dark/light toggle | Theme switches, icon updates, persists | ✅ Pass |
| Export JSON | File downloads with all tasks | ✅ Pass |
| Import JSON | Tasks replaced, count matches file | ✅ Pass |
| Drag reorder | Task moves to dropped position | ✅ Pass |
| Overdue due date | Red "Xd overdue" badge shown | ✅ Pass |
| Refresh page | All tasks still present via localStorage | ✅ Pass |
| Mobile (375px) | Stats grid 2×2, input wraps, usable | ✅ Pass |

---

## Visual Documentation

The application renders a task list with:
- Stats bar showing Total / Active / Completed counts with animated progress ring
- Add-task card with priority selector and optional due date
- Filter tabs + live search + sort dropdown
- Individual task rows with priority colour border, due-date badge, edit/delete actions
- Export/Import/Clear bulk action buttons
- Dark and light themes accessible via the header toggle

---

*Built with vanilla JavaScript, HTML5, and CSS3. No frameworks or build tools required.*
