const todoList = [];

function renderTodoList() {

    let todoListElement = '';

    if (todoList.length === 0) {

        document.querySelector('.js-todo-list').innerHTML = `
            <div class="empty-state">
                <h3>No Tasks Yet 🚀</h3>
                <p>Add your first task above.</p>
            </div>
        `;
        return;
    }

    for (let i = 0; i < todoList.length; i++) {

        const todo = todoList[i];

        const html = `
            <div class="todo-item">

                <div class="task-info">
                    <h3>${todo.name}</h3>
                    <p>📅 Due Date: ${todo.dueDate || "Not Set"}</p>
                </div>

                <button
                    class="delete-btn"
                    onclick="
                        todoList.splice(${i},1);
                        renderTodoList();
                    "
                >
                    Delete
                </button>

            </div>
        `;

        todoListElement += html;
    }

    document.querySelector('.js-todo-list').innerHTML =
        todoListElement;
}

function Addtodo() {

    const inputElement =
        document.querySelector('.js-todoname');

    const dateElement =
        document.querySelector('.js-due-date');

    const name = inputElement.value.trim();
    const dueDate = dateElement.value;

    if (!name) {
        alert('Please enter a task.');
        return;
    }

    todoList.push({
        name,
        dueDate
    });

    inputElement.value = '';
    dateElement.value = '';

    renderTodoList();
}

renderTodoList();
