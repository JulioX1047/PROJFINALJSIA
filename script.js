// Classe para gerenciar as tarefas
class TaskManager {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.init();
    }

    // Inicializa o gerenciador de tarefas
    init() {
        this.loadFromLocalStorage();
        this.setupEventListeners();
        this.render();
    }

    // Configura os event listeners
    setupEventListeners() {
        // Formulário de adicionar tarefa
        const form = document.getElementById('task-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        // Botões de filtro
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });
    }

    // Adiciona uma nova tarefa
    addTask() {
        const input = document.getElementById('task-input');
        const taskText = input.value.trim();

        if (taskText === '') {
            this.shakeInput(input);
            return;
        }

        const task = {
            id: Date.now(),
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveToLocalStorage();
        this.render();
        
        input.value = '';
        input.focus();

        // Animação de sucesso
        this.showSuccessAnimation();
    }

    // Edita uma tarefa existente
    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        const newText = prompt('Editar tarefa:', task.text);
        
        if (newText !== null && newText.trim() !== '') {
            task.text = newText.trim();
            this.saveToLocalStorage();
            this.render();
        }
    }

    // Remove uma tarefa
    deleteTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;

        const confirmed = confirm(`Deseja realmente excluir a tarefa "${task.text}"?`);
        
        if (confirmed) {
            this.tasks = this.tasks.filter(t => t.id !== id);
            this.saveToLocalStorage();
            this.render();
        }
    }

    // Alterna o status de conclusão da tarefa
    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveToLocalStorage();
            this.render();
        }
    }

    // Define o filtro atual
    setFilter(filter) {
        this.currentFilter = filter;
        
        // Atualiza os botões de filtro
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            }
        });

        this.render();
    }

    // Obtém as tarefas filtradas
    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'pending':
                return this.tasks.filter(t => !t.completed);
            case 'completed':
                return this.tasks.filter(t => t.completed);
            default:
                return this.tasks;
        }
    }

    // Renderiza a lista de tarefas
    render() {
        const taskList = document.getElementById('task-list');
        const emptyState = document.getElementById('empty-state');
        const filteredTasks = this.getFilteredTasks();

        // Limpa a lista
        taskList.innerHTML = '';

        // Mostra/oculta o estado vazio
        if (filteredTasks.length === 0) {
            emptyState.classList.add('show');
            taskList.style.display = 'none';
        } else {
            emptyState.classList.remove('show');
            taskList.style.display = 'flex';
        }

        // Renderiza cada tarefa
        filteredTasks.forEach(task => {
            const li = this.createTaskElement(task);
            taskList.appendChild(li);
        });

        // Atualiza o contador
        this.updateCounter();
    }

    // Cria o elemento HTML de uma tarefa
    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'task-checkbox';
        checkbox.checked = task.completed;
        checkbox.addEventListener('change', () => this.toggleTask(task.id));

        const content = document.createElement('div');
        content.className = 'task-content';

        const text = document.createElement('div');
        text.className = 'task-text';
        text.textContent = task.text;

        const date = document.createElement('div');
        date.className = 'task-date';
        date.textContent = this.formatDate(task.createdAt);

        content.appendChild(text);
        content.appendChild(date);

        const actions = document.createElement('div');
        actions.className = 'task-actions';

        const editBtn = document.createElement('button');
        editBtn.className = 'btn-edit';
        editBtn.textContent = '✏️ Editar';
        editBtn.addEventListener('click', () => this.editTask(task.id));

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'btn-delete';
        deleteBtn.textContent = '🗑️ Excluir';
        deleteBtn.addEventListener('click', () => this.deleteTask(task.id));

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        li.appendChild(checkbox);
        li.appendChild(content);
        li.appendChild(actions);

        return li;
    }

    // Formata a data de criação
    formatDate(isoString) {
        const date = new Date(isoString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            const hours = date.getHours().toString().padStart(2, '0');
            const minutes = date.getMinutes().toString().padStart(2, '0');
            return `Hoje às ${hours}:${minutes}`;
        } else if (diffDays === 1) {
            return 'Ontem';
        } else if (diffDays < 7) {
            return `${diffDays} dias atrás`;
        } else {
            const day = date.getDate().toString().padStart(2, '0');
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const year = date.getFullYear();
            return `${day}/${month}/${year}`;
        }
    }

    // Atualiza o contador de tarefas
    updateCounter() {
        const counter = document.getElementById('task-count');
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const pending = total - completed;

        let text = '';
        switch (this.currentFilter) {
            case 'pending':
                text = `${pending} ${pending === 1 ? 'tarefa pendente' : 'tarefas pendentes'}`;
                break;
            case 'completed':
                text = `${completed} ${completed === 1 ? 'tarefa concluída' : 'tarefas concluídas'}`;
                break;
            default:
                text = `${total} ${total === 1 ? 'tarefa' : 'tarefas'} (${completed} ${completed === 1 ? 'concluída' : 'concluídas'})`;
        }

        counter.textContent = text;
    }

    // Salva as tarefas no Local Storage
    saveToLocalStorage() {
        try {
            localStorage.setItem('tasks', JSON.stringify(this.tasks));
        } catch (error) {
            console.error('Erro ao salvar no Local Storage:', error);
            alert('Erro ao salvar as tarefas. Por favor, verifique o armazenamento do navegador.');
        }
    }

    // Carrega as tarefas do Local Storage
    loadFromLocalStorage() {
        try {
            const stored = localStorage.getItem('tasks');
            if (stored) {
                this.tasks = JSON.parse(stored);
            }
        } catch (error) {
            console.error('Erro ao carregar do Local Storage:', error);
            this.tasks = [];
        }
    }

    // Animação de shake no input
    shakeInput(input) {
        input.classList.add('shake');
        setTimeout(() => {
            input.classList.remove('shake');
        }, 300);
    }

    // Animação de sucesso ao adicionar tarefa
    showSuccessAnimation() {
        const form = document.getElementById('task-form');
        const originalBg = form.style.background;
        
        form.style.transition = 'background 0.3s ease';
        form.style.background = 'rgba(16, 185, 129, 0.1)';
        
        setTimeout(() => {
            form.style.background = originalBg;
        }, 300);
    }
}

// Inicializa o gerenciador de tarefas quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    const taskManager = new TaskManager();
    
    // Expõe o taskManager globalmente para debug (opcional)
    window.taskManager = taskManager;
    
    console.log('✅ Aplicação To-Do List iniciada com sucesso!');
    console.log('📦 Tarefas carregadas:', taskManager.tasks.length);
});

// Tratamento de erros global
window.addEventListener('error', (event) => {
    console.error('Erro na aplicação:', event.error);
});

// Aviso antes de sair da página se houver tarefas não salvas
window.addEventListener('beforeunload', (event) => {
    const taskManager = window.taskManager;
    if (taskManager && taskManager.tasks.length > 0) {
        // Nota: Alguns navegadores modernos ignoram mensagens personalizadas
        event.preventDefault();
        event.returnValue = '';
    }
});

