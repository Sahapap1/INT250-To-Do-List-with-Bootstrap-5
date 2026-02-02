
//  DOM 
const taskInput = document.getElementById("task-name-input");
const prioritySelect = document.getElementById("priority");
const addBtn = document.getElementById("add-task-btn");
const taskList = document.getElementById("task-list");
const searchInput = document.getElementById("search-input");
const filterRadios = document.querySelectorAll("input[name='btnradio']");
const counterText = document.querySelector("#counter-task span")?.parentElement;


let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";


function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function formatDate(date) {
    return new Date(date).toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

function priorityBadge(priority) {
    const map = {
        Low: "success",
        Medium: "warning",
        High: "danger"
    };
    return `<span class="badge text-bg-${map[priority]}">${priority}</span>`;
}


function renderTasks() {
    taskList.innerHTML = "";

    const keyword = searchInput.value.toLowerCase();

    let filtered = tasks.filter(task => {
        if (currentFilter === "active") return !task.completed;
        if (currentFilter === "completed") return task.completed;
        return true;
    }).filter(task =>
        task.title.toLowerCase().includes(keyword)
    );

    if (filtered.length === 0) {
        taskList.innerHTML = `
      <div class="card p-3 fs-5">
        <div class="card-body px-5 d-flex gap-4">
          <i class="fa-solid fa-cat fs-2 mt-2"></i>
          <div>
            <div>No tasks found</div>
            <div>Add something above, or try changing the filter/search.</div>
          </div>
        </div>
      </div>
    `;
        updateCounter();
        return;
    }

    filtered.forEach(task => {
        taskList.innerHTML += `
      <div class="card p-3 fs-5" data-id="${task.id}">
        <div class="card-body px-5 d-flex gap-4 align-items-center">
          <i class="fa-regular ${task.completed ? "fa-circle-check" : "fa-circle"} toggle fs-2"></i>

          <div class="flex-grow-1">
            <b>
              <div class="${task.completed ? "text-decoration-line-through text-muted" : ""}">
                ${task.title} ${priorityBadge(task.priority)}
              </div>
            </b>
            <div><i class="fa-regular fa-clock"></i> ${formatDate(task.createdAt)}</div>
          </div>

          <div class="d-flex gap-2">
            <button class="btn btn-primary edit"><i class="fa-regular fa-pen-to-square"></i></button>
            <button class="btn btn-danger delete"><i class="fa-regular fa-trash-can"></i></button>
          </div>
        </div>
      </div>
    `;
    });

    updateCounter();
}

// COUNTER 
function updateCounter() {
    const total = tasks.length;
    const active = tasks.filter(t => !t.completed).length;
    document.querySelector(".text-light span:nth-child(1)").textContent = total;
    document.querySelector(".text-light span:nth-child(2)").textContent = active;
}

// ADD TASK 
function addTask() {
    const title = taskInput.value.trim();
    const priority = prioritySelect.value;

    if (!priority || !title) {
        if (!priority) {
            prioritySelect.classList.add('is-invalid')
        }

        if (!title) {
            taskInput.classList.add('is-invalid')
        }
        return
    }


    tasks.push({
        id: Date.now(),
        title,
        priority,
        completed: false,
        createdAt: new Date().toISOString()
    });

    saveTasks();
    renderTasks();

    taskInput.value = "";
    prioritySelect.value = "";
}

// EVENTS 
addBtn.addEventListener("click", addTask);
taskInput.addEventListener("keypress", e => {
    if (e.key === "Enter") addTask();
});

searchInput.addEventListener("input", renderTasks);

filterRadios.forEach(radio => {
    radio.addEventListener("change", () => {
        currentFilter =
            radio.id === "btnradio2" ? "active" :
                radio.id === "btnradio3" ? "completed" :
                    "all";
        renderTasks();
    });
});

// EVENT DELEGATION
taskList.addEventListener("click", e => {
    const card = e.target.closest(".card");
    if (!card) return;

    const id = Number(card.dataset.id);
    const task = tasks.find(t => t.id === id);

    if (e.target.closest(".toggle")) {
        task.completed = !task.completed;
    }

    if (e.target.closest(".delete")) {
        tasks = tasks.filter(t => t.id !== id);
    }

    if (e.target.closest(".edit")) {
        const newTitle = prompt("Edit task", task.title);
        if (newTitle) task.title = newTitle;
    }

    saveTasks();
    renderTasks();
});

prioritySelect.addEventListener('change', () => {
    prioritySelect.classList.remove('is-invalid')
})

taskInput.addEventListener('input', () => {
    taskInput.classList.remove('is-invalid')
})

taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        addTask();
    }
})

// INIT 
renderTasks();
