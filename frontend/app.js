const API_URL = "http://localhost:5003/api/tasks";

let editTaskId = null;

/* ===============================
   LIVE VALIDATION LISTENERS
================================= */
document.getElementById("title-input").addEventListener("input", validateInputs);
document.getElementById("desc-input").addEventListener("input", validateInputs);

document.getElementById("edit-title").addEventListener("input", validateEditInputs);
document.getElementById("edit-desc").addEventListener("input", validateEditInputs);

/* ===============================
   VALIDATION – CREATE
================================= */
function validateInputs() {
    const title = document.getElementById("title-input");
    const desc = document.getElementById("desc-input");

    let valid = true;

    // Reset
    title.classList.remove("error", "valid");
    desc.classList.remove("error", "valid");

    document.getElementById("title-error").textContent = "";
    document.getElementById("desc-error").textContent = "";

    // Title
    if (title.value.trim().length < 3) {
        document.getElementById("title-error").textContent = "Title must be at least 3 characters long.";
        title.classList.add("error");
        valid = false;
    } else {
        title.classList.add("valid");
    }

    // Description
    if (desc.value.trim().length < 5) {
        document.getElementById("desc-error").textContent = "Description must be at least 5 characters long.";
        desc.classList.add("error");
        valid = false;
    } else {
        desc.classList.add("valid");
    }

    // Enable/disable Create button
    document.getElementById("create-btn").disabled = !valid;

    return valid;
}

/* ===============================
   VALIDATION – EDIT
================================= */
function validateEditInputs() {
    const title = document.getElementById("edit-title");
    const desc = document.getElementById("edit-desc");

    let valid = true;

    // Reset
    title.classList.remove("error", "valid");
    desc.classList.remove("error", "valid");

    document.getElementById("edit-title-error").textContent = "";
    document.getElementById("edit-desc-error").textContent = "";

    // Title
    if (title.value.trim().length < 3) {
        document.getElementById("edit-title-error").textContent = "Title must be at least 3 characters long.";
        title.classList.add("error");
        valid = false;
    } else {
        title.classList.add("valid");
    }

    // Description
    if (desc.value.trim().length < 5) {
        document.getElementById("edit-desc-error").textContent = "Description must be at least 5 characters long.";
        desc.classList.add("error");
        valid = false;
    } else {
        desc.classList.add("valid");
    }

    return valid;
}

/* ===============================
   FEEDBACK
================================= */
function showFeedback(message, type = "success") {
    const fb = document.getElementById("feedback");
    fb.textContent = message;
    fb.className = type;

    setTimeout(() => {
        fb.textContent = "";
        fb.className = "";
    }, 3000);
}

/* ===============================
   LOAD TASKS
================================= */
async function loadTasks() {
    const response = await fetch(API_URL);
    const tasks = await response.json();
    displayTasks(tasks);
}

/* ===============================
   DISPLAY TASKS
================================= */
function displayTasks(tasks) {
    const container = document.getElementById("task-container");
    container.innerHTML = "";

    tasks.forEach(task => {
        const div = document.createElement("div");
        div.classList.add("task");

        div.innerHTML = `
            <input type="checkbox" class="task-select" value="${task.id}">
            <div class="task-text">
                <div class="task-title">${task.title}</div>
                <div class="task-desc">${task.description}</div>
            </div>
        `;

        container.appendChild(div);
    });
}

/* ===============================
   CREATE TASK
================================= */
async function createTask() {
    if (!validateInputs()) {
        showFeedback("Invalid input.", "error");
        return;
    }

    const title = document.getElementById("title-input").value;
    const description = document.getElementById("desc-input").value;

    const newTask = { title, description };

    const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTask)
    });

    const data = await response.json();

    if (!response.ok) {
        const messages = Object.values(data).flat().join(" ");
        showFeedback(messages, "error");
        return;
    }

    showFeedback("Task created!");

    // Reset fields
    document.getElementById("title-input").value = "";
    document.getElementById("desc-input").value = "";
    document.getElementById("title-input").classList.remove("valid");
    document.getElementById("desc-input").classList.remove("valid");
    document.getElementById("create-btn").disabled = true;

    loadTasks();
}

// -------------------------------
// Delete selected (opens modal)
// -------------------------------
function deleteSelected() {
    const selected = [...document.querySelectorAll(".task-select:checked")];

    if (selected.length === 0) {
        showFeedback("No tasks selected.", "error");
        return;
    }

    // Update modal text
    document.getElementById("delete-message").textContent =
        `Are you sure you want to delete ${selected.length} task(s)?`;

    // Show modal
    document.getElementById("delete-modal").style.display = "flex";

    // Save selected IDs
    window.tasksToDelete = selected.map(x => x.value);
}


/* ===============================
   EDIT SELECTED
================================= */
function editSelected() {
    const selected = [...document.querySelectorAll(".task-select:checked")];

    if (selected.length === 0) {
        showFeedback("No task selected.", "error");
        return;
    }

    if (selected.length > 1) {
        showFeedback("Select only one task to edit.", "error");
        return;
    }

    const id = selected[0].value;
    const taskDiv = selected[0].parentElement;

    const title = taskDiv.querySelector(".task-title").textContent;
    const desc = taskDiv.querySelector(".task-desc").textContent;

    editTask(id, title, desc);
}

/* ===============================
   OPEN EDIT MODAL
================================= */
function editTask(id, oldTitle, oldDesc) {
    editTaskId = id;

    document.getElementById("edit-title").value = oldTitle;
    document.getElementById("edit-desc").value = oldDesc;

    // Reset validation state
    document.getElementById("edit-title").classList.remove("error", "valid");
    document.getElementById("edit-desc").classList.remove("error", "valid");
    document.getElementById("edit-title-error").textContent = "";
    document.getElementById("edit-desc-error").textContent = "";

    document.getElementById("edit-modal").style.display = "flex";
}

/* ===============================
   CLOSE MODAL
================================= */
document.getElementById("close-modal-btn").addEventListener("click", () => {
    document.getElementById("edit-modal").style.display = "none";
});

/* ===============================
   SAVE EDITED TASK
================================= */
document.getElementById("save-edit-btn").addEventListener("click", async () => {

    if (!validateEditInputs()) {
        showFeedback("Invalid input.", "error");
        return;
    }

    const title = document.getElementById("edit-title").value;
    const description = document.getElementById("edit-desc").value;

    const updatedTask = { id: editTaskId, title, description };

    const response = await fetch(`${API_URL}/${editTaskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedTask)
    });

    const data = await response.json();

    if (!response.ok) {
        const messages = Object.values(data).flat().join(" ");
        showFeedback(messages, "error");
        return;
    }

    showFeedback("Task updated!");
    document.getElementById("edit-modal").style.display = "none";
    loadTasks();
});

// Confirm delete
document.getElementById("confirm-delete-btn").addEventListener("click", async () => {
    for (const id of window.tasksToDelete) {
        await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    }

    showFeedback("Tasks deleted!");
    document.getElementById("delete-modal").style.display = "none";
    loadTasks();
});

// Cancel delete
document.getElementById("cancel-delete-btn").addEventListener("click", () => {
    document.getElementById("delete-modal").style.display = "none";
});


/* ===============================
   INIT
================================= */
loadTasks();
