document.addEventListener('DOMContentLoaded', () => {
    const newTaskForm = document.getElementById('new-task-form');
    const newTaskInput = document.getElementById('new-task-input');
    const pendingTasksContainer = document.getElementById('pending-tasks-container');
    const completedTasksContainer = document.getElementById('completed-tasks-container');
    const completedHeader = document.getElementById('completed-header');
    const toggleCompletedSpan = document.getElementById('toggle-completed');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    const saveTasks = () => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    };

    const renderTasks = () => {
        pendingTasksContainer.innerHTML = '';
        completedTasksContainer.innerHTML = '';

        let pendingCount = 0;
        let completedCount = 0;

        tasks.forEach(task => {
            const taskElement = document.createElement('div');
            taskElement.classList.add('task');
            taskElement.dataset.id = task.id;

            const checkbox = document.createElement('div');
            checkbox.classList.add('checkbox');
            checkbox.addEventListener('click', () => toggleTaskComplete(task.id));
            
            const content = document.createElement('div');
            content.classList.add('content');

            const text = document.createElement('span');
            text.classList.add('text');
            text.textContent = task.text;

            const timestamp = document.createElement('div');
            timestamp.classList.add('timestamp');
            timestamp.textContent = `Added: ${new Date(task.createdAt).toLocaleString()}`;
            
            content.appendChild(text);
            content.appendChild(timestamp);

            const actions = document.createElement('div');
            actions.classList.add('actions');

            const editButton = document.createElement('button');
            editButton.classList.add('edit-btn');
            editButton.textContent = 'Edit';
            editButton.addEventListener('click', () => enableEditing(text, task.id));

            const deleteButton = document.createElement('button');
            deleteButton.classList.add('delete-btn');
            deleteButton.textContent = 'Delete';
            deleteButton.addEventListener('click', () => deleteTask(task.id));

            actions.appendChild(editButton);
            actions.appendChild(deleteButton);
            
            taskElement.appendChild(checkbox);
            taskElement.appendChild(content);
            taskElement.appendChild(actions);

            if (task.completed) {
                taskElement.classList.add('completed');
                completedTasksContainer.appendChild(taskElement);
                completedCount++;
            } else {
                pendingTasksContainer.appendChild(taskElement);
                pendingCount++;
            }
        });
        
        if (pendingCount === 0) {
             pendingTasksContainer.innerHTML = '<p class="no-tasks-msg">You have no pending tasks. Add one!</p>';
        }

        if (completedCount > 0) {
            completedHeader.style.display = 'flex';
        } else {
            completedHeader.style.display = 'none';
        }
    };

    const addTask = (text) => {
        if (!text) return;

        const newTask = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };
        tasks.unshift(newTask);
        saveTasks();
        renderTasks();
    };
    
    const deleteTask = (id) => {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
    };

    const toggleTaskComplete = (id) => {
        const task = tasks.find(task => task.id === id);
        if (task) {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        }
    };
    
    const enableEditing = (textElement, id) => {
        textElement.setAttribute('contenteditable', 'true');
        textElement.focus();
        
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(textElement);
        selection.removeAllRanges();
        selection.addRange(range);
        
        const originalText = textElement.textContent;

        const saveEdit = () => {
            textElement.removeAttribute('contenteditable');
            const newText = textElement.textContent.trim();
            const task = tasks.find(task => task.id === id);

            if (task && newText) {
                task.text = newText;
                saveTasks();
            } else {
                textElement.textContent = originalText; // Revert if empty
            }
            
            textElement.removeEventListener('blur', saveEdit);
        };

        textElement.addEventListener('blur', saveEdit);
        textElement.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                textElement.blur();
            } else if (e.key === 'Escape') {
                textElement.textContent = originalText;
                textElement.blur();
            }
        });
    };

    newTaskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        addTask(newTaskInput.value.trim());
        newTaskInput.value = '';
    });

    completedHeader.addEventListener('click', () => {
        const isCollapsed = completedTasksContainer.classList.toggle('collapsed');
        toggleCompletedSpan.textContent = isCollapsed ? '(Show)' : '(Hide)';
    });

    renderTasks();
});