// script.js — Task Manager

(function () {
  // --- DOM References ---
  const taskInput = document.getElementById("taskInput");
  const addBtn    = document.getElementById("addBtn");
  const taskList  = document.getElementById("taskList");
  const taskCount = document.getElementById("taskCount");
  const errorMsg  = document.getElementById("errorMsg");
  const emptyMsg  = document.getElementById("emptyMsg");

  // --- State ---
  let tasks = loadTasks();

  // --- Init ---
  renderAll();

  // --- Event Listeners ---
  addBtn.addEventListener("click", handleAdd);

  taskInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") handleAdd();
  });

  taskInput.addEventListener("input", function () {
    if (taskInput.value.trim() !== "") hideError();
  });

  // --- Functions ---

  function handleAdd() {
    const text = taskInput.value.trim();
    if (!text) {
      showError();
      taskInput.focus();
      return;
    }

    hideError();

    const newTask = {
      id:        Date.now(),
      text:      text,
      completed: false
    };

    tasks.push(newTask);
    saveTasks();
    appendTaskToDOM(newTask);
    updateMeta();

    taskInput.value = "";
    taskInput.focus();
  }

  function toggleComplete(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    task.completed = !task.completed;
    saveTasks();

    const li = taskList.querySelector("[data-id='" + id + "']");
    if (li) {
      li.classList.toggle("done", task.completed);
    }

    updateMeta();
  }

  function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();

    const li = taskList.querySelector("[data-id='" + id + "']");
    if (li) {
      li.remove();
    }

    updateMeta();
  }

  function renderAll() {
    taskList.innerHTML = "";
    tasks.forEach(function (task) {
      appendTaskToDOM(task);
    });
    updateMeta();
  }

  function appendTaskToDOM(task) {
    const li = document.createElement("li");
    li.className  = "task-item" + (task.completed ? " done" : "");
    li.dataset.id = task.id;

    // Checkbox
    const check = document.createElement("div");
    check.className = "task-check";
    check.setAttribute("role", "button");
    check.setAttribute("aria-label", "Mark as " + (task.completed ? "incomplete" : "complete"));
    check.setAttribute("tabindex", "0");
    check.innerHTML = `
      <svg viewBox="0 0 12 12" xmlns="http://www.w3.org/2000/svg">
        <polyline points="1.5,6 4.5,9.5 10.5,2.5"/>
      </svg>`;

    check.addEventListener("click", function () {
      toggleComplete(task.id);
    });
    check.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleComplete(task.id);
      }
    });

    // Task Text
    const span = document.createElement("span");
    span.className   = "task-text";
    span.textContent = task.text;

    // Delete Button
    const del = document.createElement("button");
    del.className   = "task-delete";
    del.setAttribute("aria-label", "Delete task");
    del.innerHTML = `
      <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
        <line x1="3" y1="3" x2="13" y2="13"/>
        <line x1="13" y1="3" x2="3" y2="13"/>
      </svg>`;

    del.addEventListener("click", function () {
      deleteTask(task.id);
    });

    li.appendChild(check);
    li.appendChild(span);
    li.appendChild(del);
    taskList.appendChild(li);
  }

  function updateMeta() {
    const total     = tasks.length;
    const completed = tasks.filter(t => t.completed).length;

    if (total === 0) {
      taskCount.textContent = "0 tasks";
      emptyMsg.style.display = "block";
    } else {
      taskCount.textContent  = completed + " / " + total + " done";
      emptyMsg.style.display = "none";
    }
  }

  function showError() {
    errorMsg.classList.remove("hidden");
  }

  function hideError() {
    errorMsg.classList.add("hidden");
  }

  // --- Persistence (localStorage) ---
  function saveTasks() {
    localStorage.setItem("tm_tasks", JSON.stringify(tasks));
  }

  function loadTasks() {
    try {
      const raw = localStorage.getItem("tm_tasks");
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }
})();
