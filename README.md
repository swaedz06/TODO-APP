# Interactive To-Do List with LocalStorage

A clean, responsive, beginner-friendly To-Do List web application built with HTML5, CSS3, and Vanilla JavaScript. Tasks are automatically persisted in the browser's `localStorage` so your list stays intact across page refreshes and browser restarts.

## Features

- **Add Tasks:** Type a task and click **Add** or press **Enter**. Empty or whitespace-only submissions are rejected with an accessible inline error message.
- **Complete & Undo:** Toggle any task's checkbox to mark it complete (with line-through styling and muted appearance) or undo completion.
- **Delete Tasks:** Remove individual tasks at any time using each task's **Delete** button.
- **Task Filters:** Switch between **All**, **Active**, and **Done** views.
- **Live Task Counter & Stats:** Displays the number of remaining incomplete tasks and completed count, updating immediately on every action.
- **Clear Completed:** Remove all completed tasks in one click and save the updated list.
- **Empty States:** Helpful contextual empty-state messages when no tasks exist or when a filter matches zero tasks.
- **Persistent Storage & Error Handling:** Automatically saves and loads tasks via `localStorage` with `try/catch` protection against corrupted data.
- **Responsive & Accessible:** Works cleanly on desktop, tablet, and mobile screens with semantic HTML, keyboard navigation, and `textContent`-based rendering to prevent XSS.

## Technologies Used

- **HTML5** (Semantic structure and accessible forms)
- **CSS3** (Custom properties, Flexbox, responsive media queries)
- **Vanilla JavaScript (ES6+)** (DOM manipulation, event delegation, state management)
- **Browser `localStorage` API** (`JSON.stringify` / `JSON.parse`)

## Project Structure

```text
TODO-APP/
├── index.html   # Semantic page layout and UI elements
├── style.css    # Clean, responsive minimalist styling
├── app.js       # Task state, DOM rendering, event delegation, and LocalStorage persistence
├── .gitignore   # Excludes OS, editor, log, and local environment files
└── README.md    # Project documentation
```

## Installation & Running Locally

Because this app uses zero build tools or external dependencies, you can clone and run it directly in any modern browser:

### 1. Clone the repository
```bash
git clone https://github.com/swaedz06/TODO-APP.git
cd TODO-APP
```

### 2. Run the app locally
- **Direct file open:** Double-click `index.html` inside the `TODO-APP` folder to open it in your browser.
- **VS Code Live Server:** Right-click `index.html` and select **Open with Live Server**.
- **Python local server (recommended):**
  ```bash
  python -m http.server 8000
  ```
  Then open `http://localhost:8000` in your browser.

## How LocalStorage Saves and Retrieves Tasks

`localStorage` is a built-in browser key-value store that only stores **strings**. Because our central `tasks` variable is a JavaScript array of objects (`{ id, text, done }`), we convert it to and from a JSON string:

1. **Saving (`save()`):**
   - Whenever a task is added, toggled, deleted, or cleared, `JSON.stringify(tasks)` converts the array into a JSON string and writes it under the key `todo_app_tasks` using `localStorage.setItem()`.
2. **Loading (`load()`):**
   - When the app starts, `localStorage.getItem('todo_app_tasks')` reads the saved string.
   - Inside a `try/catch` block, `JSON.parse()` converts the string back into a JavaScript array.
   - If no data exists yet, or if the stored string is corrupted/invalid JSON, the `catch` block safely resets `tasks` to an empty array (`[]`) instead of crashing the application.

## Suggested GitHub Repository Topics

When configuring the repository on GitHub (`swaedz06/TODO-APP`), consider adding these topics:

`todo-list` · `todo-app` · `vanilla-javascript` · `javascript` · `html5` · `css3` · `localstorage` · `responsive-design` · `frontend` · `beginner-friendly`
