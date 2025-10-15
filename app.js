// ============================================
// ESTADO DE LA APLICACIÓN
// ============================================
let tasks = JSON.parse(localStorage.getItem('tasks')) || [
  { id: 1, text: 'Estudiar paradigmas de programación', completed: false },
  { id: 2, text: 'Hacer ejercicio', completed: true },
  { id: 3, text: 'Leer un libro', completed: false },
  { id: 4, text: 'Preparar presentación', completed: true },
  { id: 5, text: 'Comprar víveres', completed: false }
];

let currentFilter = localStorage.getItem('currentFilter') || 'all';

// ============================================
// FUNCIONES DECLARATIVAS (LÓGICA PURA)
// ============================================

// Declaramos QUÉ tareas queremos filtrar
const getFilteredTasks = (tasks, filter) => {
  return tasks
    .filter(task => {
      if (filter === 'active') return !task.completed;
      if (filter === 'completed') return task.completed;
      return true; // 'all'
    })
    .sort((a, b) => {
      if (a.completed === b.completed) return 0;
      return a.completed ? 1 : -1;
    });
};

// Calculamos estadísticas de forma declarativa
const getStats = (tasks) => ({
  total: tasks.length,
  active: tasks.filter(t => !t.completed).length,
  completed: tasks.filter(t => t.completed).length
});

// ============================================
// FUNCIONES DE MANIPULACIÓN DE DATOS
// ============================================
const addTask = (text) => {
  if (text.trim()) {
    tasks = [{ 
      id: Date.now(), 
      text: text.trim(), 
      completed: false 
    }, ...tasks];
    localStorage.setItem('tasks', JSON.stringify(tasks));
    render();
  }
};

const toggleTask = (id) => {
  tasks = tasks.map(task => 
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  localStorage.setItem('tasks', JSON.stringify(tasks));
  render();
};

const deleteTask = (id) => {
  tasks = tasks.filter(task => task.id !== id);
  localStorage.setItem('tasks', JSON.stringify(tasks));
  render();
};

const setFilter = (filter) => {
  currentFilter = filter;
  localStorage.setItem('currentFilter', filter);
  render();
};

// ============================================
// RENDERIZADO (ACTUALIZACIÓN DEL DOM)
// ============================================

const render = () => {
  // Obtenemos tareas filtradas y ordenadas de forma declarativa
  const filteredTasks = getFilteredTasks(tasks, currentFilter);
  const stats = getStats(tasks);
  
  // Actualizar lista de tareas
  const taskList = document.getElementById('taskList');
  const emptyMessage = document.getElementById('emptyMessage');
  
  if (filteredTasks.length === 0) {
    taskList.innerHTML = '';
    emptyMessage.classList.remove('hidden');
    
    let message = 'No hay tareas';
    if (currentFilter === 'active') message = 'No hay tareas activas';
    if (currentFilter === 'completed') message = 'No hay tareas completadas';
    emptyMessage.textContent = message;
  } else {
    emptyMessage.classList.add('hidden');
    
    // Renderizar tareas de forma declarativa
    taskList.innerHTML = filteredTasks
      .map(task => `
        <li class="task-item ${task.completed ? 'completed' : 'active'}" data-id="${task.id}">
          <div class="task-checkbox ${task.completed ? 'completed' : 'active'}">
            ${task.completed ? `
              <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
              </svg>
            ` : ''}
          </div>
          <span class="task-text ${task.completed ? 'completed' : ''}">
            ${task.text}
          </span>
          <div class="delete-btn">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </div>
        </li>
      `)
      .join('');
    
    // Event listeners para las tareas
    taskList.querySelectorAll('.task-item').forEach(item => {
      const id = parseInt(item.dataset.id);
      
      item.querySelector('.task-checkbox').addEventListener('click', () => toggleTask(id));
      item.querySelector('.delete-btn').addEventListener('click', () => deleteTask(id));
    });
  }
  
  // Actualizar contadores
  document.getElementById('countAll').textContent = stats.total;
  document.getElementById('countActive').textContent = stats.active;
  document.getElementById('countCompleted').textContent = stats.completed;
  
  // Actualizar botones de filtro
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  document.getElementById(`filter${currentFilter.charAt(0).toUpperCase() + currentFilter.slice(1)}`).classList.add('active');
};

// ============================================
// INICIALIZACIÓN Y EVENT LISTENERS
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  // Event listener para agregar tarea
  const input = document.getElementById('newTaskInput');
  const addBtn = document.getElementById('addTaskBtn');
  
  addBtn.addEventListener('click', () => {
    addTask(input.value);
    input.value = '';
  });
  
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      addTask(input.value);
      input.value = '';
    }
  });
  
  // Event listeners para filtros
  document.getElementById('filterAll').addEventListener('click', () => setFilter('all'));
  document.getElementById('filterActive').addEventListener('click', () => setFilter('active'));
  document.getElementById('filterCompleted').addEventListener('click', () => setFilter('completed'));
  
  // Renderizado inicial
  render();
});
// ============================================