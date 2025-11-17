const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Estado inicial INMUTABLE
const initialTasks = [
  { title: 'tarea1', description: 'descripcion1', difficulty: 1, status: 1 },
  { title: 'tarea2', description: 'descripcion2', difficulty: 2, status: 2 },
  { title: 'tarea3', description: 'descripcion3', difficulty: 3, status: 3 },
];

// ---- Mensajes
const MENU_MSG =
  '\nQue deseas hacer?\n \n[1] Ver mis tareas.\n[2] Buscar mis tareas.\n[3] Agregar una tarea.\n[0] Salir.\n-->';

const SHOW_LIST_MSG =
  '\nQue tareas deseas ver?\n \n[1] Todas. \n[2] Pendientes. \n[3] En curso. \n[4] Terminadas. \n[0] Volver.\n-->';

const SELECT_TASK_MSG =
  '\nDeseas ver los detalles de alguna?\nIntroduce el numero para verla o 0 para volver\n-->';

const EDIT_SELECTED_MSG =
  '\nSi deseas editarla, presiona E, o presiona 0 para volver\n-->';

// ---- Funciones auxiliares
function ask(msg) {
  return new Promise((resolve) => rl.question(msg, resolve));
}

const getStatus = (n) =>
  ['', 'Pendiente', 'En curso', 'Terminado', 'Cancelado'][n];

const getDifficulty = (n) => ['', '🌕🌑🌑', '🌕🌕🌑', '🌕🌕🌕'][n];

// ---- FUNCIONES PURAS (no tocan la consola ni readline)
const addTaskPure = (tasks, newTask) => [...tasks, newTask];

const updateTaskPure = (tasks, taskID, newData) =>
  tasks.map((t, i) => (i === taskID ? { ...t, ...newData } : t));

const filterTasksPure = (tasks, filter) =>
  filter === 0 ? tasks : tasks.filter((t) => t.status === filter);

// ---- I/O (interacción con usuario)
async function menu(tasks) {
  const option = await ask(MENU_MSG);

  switch (option) {
    case '1':
      return menuTasks(tasks);
    case '2':
      return searchTask(tasks);
    case '3':
      return addTask(tasks);
    case '0':
      rl.close();
      return;
    default:
      console.log('Opcion incorrecta');
      return menu(tasks);
  }
}

// ---- VISTA DE TAREAS
async function menuTasks(tasks) {
  const opt = await ask(SHOW_LIST_MSG);
  const filters = { 1: 0, 2: 1, 3: 2, 4: 3 };
  if (opt === '0') return menu(tasks);
  const filter = filters[opt];
  const list = filterTasksPure(tasks, filter);

  console.log('\nTareas:\n');
  list.forEach((t, i) => console.log(`[${i + 1}]`, t.title));

  const taskID = await ask(SELECT_TASK_MSG);
  if (taskID === '0') return menu(tasks);

  const t = list[taskID - 1];
  showTaskDetails(t);
  const globalID = tasks.indexOf(t);

  const edit = await ask(EDIT_SELECTED_MSG);
  if (edit.toLowerCase() === 'e') return editTask(tasks, globalID);

  return menu(tasks);
}

function showTaskDetails(task) {
  console.log(
    `\n${task.title}\n${task.description}\nEstado: ${getStatus(
      task.status
    )}\nDificultad: ${getDifficulty(task.difficulty)}\n`
  );
}

// ---- BUSCAR
async function searchTask(tasks) {
  const title = await ask('Introduce el titulo de una tarea:\n--> ');
  const results = tasks.filter((x) => x.title === title);

  if (results.length === 0) {
    console.log('No encontrada');
    return menu(tasks);
  }

  results.forEach((t, i) => console.log(`[${i + 1}]`, t.title));
  const taskID = await ask(SELECT_TASK_MSG);
  if (taskID === '0') return menu(tasks);

  const selected = results[taskID - 1];
  showTaskDetails(selected);

  const edit = await ask(EDIT_SELECTED_MSG);
  if (edit.toLowerCase() === 'e')
    return editTask(tasks, tasks.indexOf(selected));

  return menu(tasks);
}

// ---- AGREGAR
async function addTask(tasks) {
  console.log('Estas creando una nueva tarea\nNO se permiten vacíos.');

  const title = await ask('Titulo: ');
  const description = await ask('Descripcion: ');
  const status = parseInt(await ask('Estado (1-4): '));
  const difficulty = parseInt(await ask('Dificultad (1-3): '));

  const newTask = { title, description, status, difficulty };
  const newList = addTaskPure(tasks, newTask);

  console.log('\nGuardado!\n');
  return menu(newList);
}

// ---- EDITAR
async function editTask(tasks, id) {
  console.log(`\nEditando: ${tasks[id].title}`);
  console.log('Deja vacío para mantener el valor actual.');

  const desc = await ask('Descripcion: ');
  const status = await ask('Estado (1-4): ');
  const diff = await ask('Dificultad (1-3): ');

  const newData = {};
  if (desc !== '') newData.description = desc;
  if (status !== '') newData.status = parseInt(status);
  if (diff !== '') newData.difficulty = parseInt(diff);

  const newList = updateTaskPure(tasks, id, newData);
  console.log('\nActualizado!\n');
  return menu(newList);
}

// ---- START
console.log('********* BIENVENIDO *********');
menu(initialTasks);
