const API_BASE = "/api"; // when i need to talk to the backend(the api) this is the address ill go to

const listEl = document.getElementById("todo-list");
const formEl = document.getElementById("add-form");
const inputEl = document.getElementById("new-title");
const dueDateEl = document.getElementById("new-due-date");
const priorityEl = document.getElementById("new-priority");
const statusEl = document.getElementById("status");

function setStatus(message, isError = false) {
  statusEl.textContent = message || "";
  statusEl.classList.toggle("error", isError);
}

// Normalize a date to MM-DD, stripping a leading YYYY- if present.
function toMonthDay(value) {
  return String(value).replace(/^\d{4}-/, "");
}

async function api(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.error || detail;
    } catch (_) {}
    throw new Error(detail);
  }
  return res.status === 204 ? null : res.json();
}

async function loadTodos() {
  try {
    setStatus("Loading…");
    const todos = await api("/todos");
    render(todos);
    setStatus("");
  } catch (err) {
    setStatus(`Could not load todos: ${err.message}`, true);
  }
}

function render(todos) {
  listEl.innerHTML = "";

  if (todos.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "No todos yet. Add one above!";
    listEl.appendChild(li);
    return;
  }

  for (const todo of todos) {
    listEl.appendChild(createItem(todo));
  }
}

function createItem(todo) {
  const li = document.createElement("li");
  li.className = "todo-item" + (todo.completed ? " completed" : "");

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = todo.completed;
  checkbox.addEventListener("change", () =>
    updateTodo(todo.id, { completed: checkbox.checked })
  );

  const content = document.createElement("div");
  content.className = "todo-content";

  const title = document.createElement("span");
  title.className = "todo-title";
  title.textContent = todo.title;
  content.appendChild(title);

  if (todo.due_date) {
    const due = document.createElement("span");
    due.className = "todo-due";
    due.textContent = `Due ${toMonthDay(todo.due_date)}`;
    content.appendChild(due);
  }

  if (todo.priority) {
    const priority = document.createElement("span");
    priority.className = `todo-priority priority-${todo.priority}`;
    priority.textContent =
      todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1);
    content.appendChild(priority);
  }

  const actions = document.createElement("div");
  actions.className = "todo-actions";

  const editBtn = document.createElement("button");
  editBtn.className = "icon-btn";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => startEdit(li, todo));

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "icon-btn danger";
  deleteBtn.textContent = "Delete";
  deleteBtn.addEventListener("click", () => deleteTodo(todo.id));

  actions.append(editBtn, deleteBtn);
  li.append(checkbox, content, actions);
  return li;
}

function startEdit(li, todo) {
  li.innerHTML = "";

  const input = document.createElement("input");
  input.className = "todo-title-input";
  input.value = todo.title;

  const prioritySelect = document.createElement("select");
  prioritySelect.className = "todo-priority-select";
  for (const level of ["low", "medium", "high"]) {
    const option = document.createElement("option");
    option.value = level;
    option.textContent = level;
    prioritySelect.appendChild(option);
  }
  prioritySelect.value = todo.priority || "medium";

  const actions = document.createElement("div");
  actions.className = "todo-actions";

  const saveBtn = document.createElement("button");
  saveBtn.className = "icon-btn";
  saveBtn.textContent = "Save";

  const cancelBtn = document.createElement("button");
  cancelBtn.className = "icon-btn";
  cancelBtn.textContent = "Cancel";

  const save = () => {
    const title = input.value.trim();
    if (!title) {
      setStatus("Title cannot be empty", true);
      return;
    }
    updateTodo(todo.id, { title, priority: prioritySelect.value });
  };

  saveBtn.addEventListener("click", save);
  cancelBtn.addEventListener("click", loadTodos);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") save();
    if (e.key === "Escape") loadTodos();
  });

  actions.append(saveBtn, cancelBtn);
  li.append(input, prioritySelect, actions);
  input.focus();
  input.select();
}

async function addTodo(title, dueDate, priority) {
  try {
    const payload = { title };
    // Accept MM-DD directly; strip a leading YYYY- just in case.
    if (dueDate) payload.due_date = toMonthDay(dueDate.trim());
    if (priority) payload.priority = priority;
    console.log("Creating todo, sending to API:", payload);
    const created = await api("/todos", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    console.log("Create todo API response:", created);
    inputEl.value = "";
    dueDateEl.value = "";
    priorityEl.value = "medium";
    await loadTodos();
  } catch (err) {
    setStatus(`Could not add todo: ${err.message}`, true);
  }
}

async function updateTodo(id, changes) {
  try {
    console.log(`Updating todo ${id}, sending to API:`, changes);
    const updated = await api(`/todos/${id}`, {
      method: "PUT",
      body: JSON.stringify(changes),
    });
    console.log(`Update todo ${id} API response:`, updated);
    await loadTodos();
  } catch (err) {
    setStatus(`Could not update todo: ${err.message}`, true);
  }
}

async function deleteTodo(id) {
  try {
    await api(`/todos/${id}`, { method: "DELETE" });
    await loadTodos();
  } catch (err) {
    setStatus(`Could not delete todo: ${err.message}`, true);
  }
}

formEl.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = inputEl.value.trim();
  if (!title) return;
  addTodo(title, dueDateEl.value, priorityEl.value);
});

loadTodos();
