/* ==========================
   ELEMENTS
========================== */

const taskInput = document.getElementById('taskInput');
const dueDate = document.getElementById('dueDate');
const priority = document.getElementById('priority');
const category = document.getElementById('category');

const addBtn = document.getElementById('addBtn');

const taskList = document.getElementById('taskList');

const searchInput = document.getElementById('searchInput');
const filterSelect = document.getElementById('filterSelect');
const sortSelect = document.getElementById('sortSelect');

const totalTasks = document.getElementById('totalTasks');
const completedTasks = document.getElementById('completedTasks');
const pendingTasks = document.getElementById('pendingTasks');

const progressFill =
  document.getElementById('progressFill');

const progressPercent =
  document.getElementById('progressPercent');

const themeToggle =
  document.getElementById('themeToggle');

const toast =
  document.getElementById('toast');

const modal =
  document.getElementById('editModal');

const editTaskInput =
  document.getElementById('editTaskInput');

const saveEditBtn =
  document.getElementById('saveEditBtn');

const cancelEditBtn =
  document.getElementById('cancelEditBtn');

/* ==========================
   STORAGE
========================== */

let tasks =
  JSON.parse(
    localStorage.getItem('tasks')
  ) || [];

let editingTaskId = null;

/* ==========================
   TOAST
========================== */

function showToast(message){

  toast.textContent = message;

  toast.style.opacity = '1';

  setTimeout(() => {
    toast.style.opacity = '0';
  },2500);
}

/* ==========================
   THEME
========================== */

const savedTheme =
  localStorage.getItem('theme');

if(savedTheme === 'dark'){

  document.body.classList.add('dark');

  themeToggle.textContent = '☀️';
}

themeToggle.addEventListener(
  'click',
  () => {

    document.body.classList.toggle('dark');

    const darkMode =
      document.body.classList.contains(
        'dark'
      );

    localStorage.setItem(
      'theme',
      darkMode ? 'dark' : 'light'
    );

    themeToggle.textContent =
      darkMode ? '☀️' : '🌙';
  }
);

/* ==========================
   SAVE
========================== */

function saveTasks(){

  localStorage.setItem(
    'tasks',
    JSON.stringify(tasks)
  );
}

/* ==========================
   ADD TASK
========================== */

function addTask(){

  const title =
    taskInput.value.trim();

  if(!title){

    showToast(
      'Enter a task first'
    );

    return;
  }

  tasks.push({

    id: Date.now(),

    title,

    dueDate:
      dueDate.value,

    priority:
      priority.value,

    category:
      category.value,

    completed:false

  });

  saveTasks();

  taskInput.value = '';
  dueDate.value = '';

  showToast('Task Added');

  renderTasks();
}

addBtn.addEventListener(
  'click',
  addTask
);

/* ==========================
   DELETE
========================== */

function deleteTask(id){

  tasks =
    tasks.filter(
      task =>
        task.id !== id
    );

  saveTasks();

  showToast(
    'Task Deleted'
  );

  renderTasks();
}

/* ==========================
   COMPLETE
========================== */

function toggleComplete(id){

  tasks =
    tasks.map(task => {

      if(task.id === id){

        return {
          ...task,
          completed:
            !task.completed
        };
      }

      return task;
    });

  saveTasks();

  renderTasks();
}

/* ==========================
   EDIT
========================== */

function openEditModal(id){

  const task =
    tasks.find(
      task =>
        task.id === id
    );

  editingTaskId = id;

  editTaskInput.value =
    task.title;

  modal.classList.add(
    'active'
  );
}

saveEditBtn.addEventListener(
  'click',
  () => {

    const value =
      editTaskInput.value.trim();

    if(!value) return;

    tasks =
      tasks.map(task => {

        if(
          task.id ===
          editingTaskId
        ){

          return {
            ...task,
            title:value
          };
        }

        return task;
      });

    saveTasks();

    modal.classList.remove(
      'active'
    );

    showToast(
      'Task Updated'
    );

    renderTasks();
  }
);

cancelEditBtn.addEventListener(
  'click',
  () => {

    modal.classList.remove(
      'active'
    );
  }
);

/* ==========================
   STATS
========================== */

function updateStats(){

  totalTasks.textContent =
    tasks.length;

  const completed =
    tasks.filter(
      task =>
        task.completed
    ).length;

  completedTasks.textContent =
    completed;

  pendingTasks.textContent =
    tasks.length - completed;
}

/* ==========================
   PROGRESS
========================== */

function updateProgress(){

  const completed =
    tasks.filter(
      task =>
        task.completed
    ).length;

  const percentage =
    tasks.length
      ? Math.round(
          completed /
          tasks.length * 100
        )
      : 0;

  progressFill.style.width =
    percentage + '%';

  progressPercent.textContent =
    percentage + '%';
}

/* ==========================
   SORTING
========================== */

function sortTasks(list){

  const sortType =
    sortSelect.value;

  if(sortType === 'date'){

    list.sort(
      (a,b)=>
        new Date(
          a.dueDate ||
          '9999-12-31'
        ) -
        new Date(
          b.dueDate ||
          '9999-12-31'
        )
    );
  }

  if(sortType === 'priority'){

    const rank = {
      High:1,
      Medium:2,
      Low:3
    };

    list.sort(
      (a,b)=>
        rank[a.priority] -
        rank[b.priority]
    );
  }

  return list;
}

/* ==========================
   CHARTS
========================== */

let statusChart;
let categoryChart;

function renderCharts(){

  const completed =
    tasks.filter(
      t=>t.completed
    ).length;

  const pending =
    tasks.length -
    completed;

  const categories = {};

  tasks.forEach(task=>{

    categories[
      task.category
    ] =
      (categories[
        task.category
      ] || 0) + 1;
  });

  if(statusChart)
    statusChart.destroy();

  if(categoryChart)
    categoryChart.destroy();

  statusChart =
    new Chart(
      document
        .getElementById(
          'taskStatusChart'
        ),
      {
        type:'pie',
        data:{
          labels:[
            'Completed',
            'Pending'
          ],
          datasets:[{
            data:[
              completed,
              pending
            ]
          }]
        }
      }
    );

  categoryChart =
    new Chart(
      document
        .getElementById(
          'categoryChart'
        ),
      {
        type:'bar',
        data:{
          labels:
            Object.keys(
              categories
            ),
          datasets:[{
            label:'Tasks',
            data:
              Object.values(
                categories
              )
          }]
        }
      }
    );
}

/* ==========================
   EXPORT CSV
========================== */

document
.getElementById(
  'exportBtn'
)
.addEventListener(
  'click',
  exportCSV
);

function exportCSV(){

  let csv =
    'Task,Priority,Category,Due Date,Completed\n';

  tasks.forEach(task=>{

    csv +=
      `"${task.title}",
       "${task.priority}",
       "${task.category}",
       "${task.dueDate}",
       "${task.completed}"\n`;
  });

  const blob =
    new Blob(
      [csv],
      {type:'text/csv'}
    );

  const url =
    URL.createObjectURL(
      blob
    );

  const a =
    document.createElement(
      'a'
    );

  a.href = url;

  a.download =
    'tasks.csv';

  a.click();
}

/* ==========================
   RENDER
========================== */

function renderTasks(){

  let filtered =
    [...tasks];

  const search =
    searchInput.value
    .toLowerCase();

  filtered =
    filtered.filter(task =>
      task.title
      .toLowerCase()
      .includes(search)
    );

  if(
    filterSelect.value
    === 'active'
  ){

    filtered =
      filtered.filter(
        task =>
          !task.completed
      );
  }

  if(
    filterSelect.value
    === 'completed'
  ){

    filtered =
      filtered.filter(
        task =>
          task.completed
      );
  }

  sortTasks(filtered);

  taskList.innerHTML = '';

  filtered.forEach(task=>{

    const card =
      document.createElement(
        'div'
      );

    card.className =
      `task-card ${
        task.completed
        ? 'completed'
        : ''
      }`;

    card.innerHTML = `
      <div class="task-left">

        <input
          type="checkbox"
          ${
            task.completed
            ? 'checked'
            : ''
          }
        >

        <div>

          <div class="task-title">
            ${task.title}
          </div>

          <div class="task-meta">

            <span class="badge priority-${task.priority.toLowerCase()}">
              ${task.priority}
            </span>

            <span class="badge category">
              ${task.category}
            </span>

            ${
              task.dueDate
              ? `
                <span>
                📅 ${task.dueDate}
                </span>
              `
              : ''
            }

          </div>

        </div>

      </div>

      <div class="task-actions">

        <button
          class="edit-btn"
        >
          Edit
        </button>

        <button
          class="delete-btn"
        >
          Delete
        </button>

      </div>
    `;

    card
      .querySelector(
        'input'
      )
      .addEventListener(
        'change',
        ()=>toggleComplete(
          task.id
        )
      );

    card
      .querySelector(
        '.edit-btn'
      )
      .addEventListener(
        'click',
        ()=>openEditModal(
          task.id
        )
      );

    card
      .querySelector(
        '.delete-btn'
      )
      .addEventListener(
        'click',
        ()=>deleteTask(
          task.id
        )
      );

    taskList.appendChild(
      card
    );
  });

  updateStats();
  updateProgress();
  renderCharts();
}

/* ==========================
   EVENTS
========================== */

searchInput.addEventListener(
  'input',
  renderTasks
);

filterSelect.addEventListener(
  'change',
  renderTasks
);

sortSelect.addEventListener(
  'change',
  renderTasks
);

taskInput.addEventListener(
  'keypress',
  e => {

    if(
      e.key === 'Enter'
    ){

      addTask();
    }
  }
);

/* ==========================
   DRAG DROP
========================== */

new Sortable(
  taskList,
  {
    animation:150
  }
);

/* ==========================
   INIT
========================== */

renderTasks();