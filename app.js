const STORAGE_CURRENT = 'atelier.currentPlan';
const STORAGE_HISTORY = 'atelier.history';

const state = {
  currentIdea: '',
  currentPlan: null,
};

const $ = (id) => document.getElementById(id);
const elements = {
  ideaInput: $('ideaInput'), captureStatus: $('captureStatus'), generatePlanBtn: $('generatePlanBtn'),
  planContent: $('planContent'), toolsList: $('toolsList'), toolInput: $('toolInput'), quickNoteInput: $('quickNoteInput'),
  notesList: $('notesList'), progressCount: $('progressCount'), progressPercent: $('progressPercent'),
  progressBar: $('progressBar'), progressTasks: $('progressTasks'), historyList: $('historyList'), toast: $('toast'),
  promptOutput: $('promptOutput'), blueprintOutput: $('blueprintOutput'),
};

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => elements.toast.classList.remove('show'), 2200);
}

function safeRead(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function safeWrite(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function scrollToSection(id) { document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

function getCategory(text) {
  const value = text.toLowerCase();
  const rules = [
    ['IA', ['app', 'ia', 'chat', 'automatizar', 'software']],
    ['Negocio', ['vender', 'cliente', 'tienda', 'producto']],
    ['Música', ['beat', 'música', 'canción', 'artista']],
    ['Construcción', ['casa', 'obra', 'construcción', 'cemento']],
    ['Finanzas', ['invertir', 'dinero', 'trading', 'finanzas']],
    ['Salud', ['salud', 'energía', 'rutina', 'ejercicio']],
    ['Personal', ['personal', 'familia', 'vida', 'hábito', 'aprender']],
  ];
  return rules.find(([, words]) => words.some((word) => value.includes(word)))?.[0] || 'General';
}

function relevantWords(text) {
  const stop = ['quiero', 'para', 'una', 'uno', 'con', 'mis', 'las', 'los', 'que', 'de', 'del', 'crear', 'hacer', 'tener'];
  return text.toLowerCase().replace(/[^a-záéíóúñ0-9\s]/gi, ' ').split(/\s+/).filter((word) => word.length > 2 && !stop.includes(word)).slice(0, 4);
}
function titleCase(words) { return words.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' '); }

function generateProjectTitle(ideaText, category) {
  const words = relevantWords(ideaText);
  if (category === 'Música' && words.includes('beats')) return 'Organizador de Beats';
  if (!words.length) return `Proyecto ${category}`;
  const base = words.length > 2 ? words.slice(0, 3) : words;
  return `${category === 'General' ? 'Proyecto' : category} ${titleCase(base)}`.trim();
}

function generateObjective(ideaText, category) {
  const result = relevantWords(ideaText).join(' ') || category.toLowerCase();
  return `Crear una primera versión funcional que permita ${result} de forma simple y usable.`;
}

function generateNextAction(category) {
  return {
    IA: 'Diseñar la pantalla principal y definir la primera acción que debe hacer la herramienta.',
    Negocio: 'Definir el cliente ideal y la oferta mínima que se puede vender esta semana.',
    Música: 'Organizar 5 ideas musicales y elegir una para terminar primero.',
    Construcción: 'Definir materiales, medidas y primer paso seguro antes de ejecutar.',
    Finanzas: 'Definir monto, riesgo y regla de entrada antes de mover dinero.',
    Salud: 'Elegir una rutina pequeña que puedas repetir hoy sin excusas.',
    Personal: 'Elegir una acción pequeña que mejore tu vida hoy.',
    General: 'Convertir la idea en una tarea de 15 minutos.',
  }[category];
}

function generateTasks(category) {
  const sets = {
    IA: ['Definir el problema exacto', 'Diseñar la pantalla principal', 'Crear la estructura base', 'Probar con un caso real', 'Guardar feedback'],
    Negocio: ['Definir cliente ideal', 'Escribir oferta mínima', 'Crear lista de prospectos', 'Publicar una prueba', 'Medir respuestas'],
    Música: ['Reunir 5 ideas musicales', 'Elegir una idea principal', 'Ordenar estructura', 'Grabar demo rápido', 'Compartir para feedback'],
    Construcción: ['Tomar medidas', 'Listar materiales', 'Calcular costo básico', 'Definir primer paso seguro', 'Registrar avance con fotos'],
    Finanzas: ['Definir monto disponible', 'Establecer riesgo máximo', 'Crear regla de entrada', 'Crear regla de salida', 'Registrar cada decisión'],
    Salud: ['Elegir rutina pequeña', 'Preparar recordatorio', 'Hacer primera sesión', 'Registrar energía', 'Repetir mañana'],
    Personal: ['Definir intención', 'Elegir una acción pequeña', 'Bloquear 15 minutos', 'Registrar avance', 'Repetir mañana'],
    General: ['Escribir resultado deseado', 'Dividir en pasos pequeños', 'Elegir una tarea de 15 minutos', 'Ejecutar el primer paso', 'Revisar lo aprendido'],
  };
  return (sets[category] || sets.General).map((text, index) => ({ id: `task-${Date.now()}-${index}`, text, done: false }));
}

function generateTools(category) {
  const sets = {
    IA: ['Codex', 'GitHub', 'OpenAI', 'localStorage', 'n8n más adelante'],
    Negocio: ['Shopify', 'Canva', 'Google Sheets', 'TikTok', 'Stripe más adelante'],
    Música: ['FL Studio', 'Splice', 'Voice Memos', 'YouTube', 'DistroKid más adelante'],
    Construcción: ['Cámara', 'Lista de materiales', 'Calculadora', 'Notas', 'BobGPT más adelante'],
    Finanzas: ['Google Sheets', 'Calculadora', 'TradingView', 'Notas', 'Broker más adelante'],
    Salud: ['Notas', 'Timer', 'Apple Health', 'Calendario', 'Coach más adelante'],
    Personal: ['Notas', 'Calendario', 'Recordatorios', 'Timer', 'Coach más adelante'],
    General: ['Notas', 'Calendario', 'Recordatorios', 'GitHub', 'n8n más adelante'],
  };
  return sets[category] || sets.General;
}

function analyzeIdea(ideaText) {
  const category = getCategory(ideaText);
  const summary = ideaText.length > 140 ? `${ideaText.slice(0, 137)}...` : ideaText;
  return {
    title: generateProjectTitle(ideaText, category), category, summary,
    objective: generateObjective(ideaText, category), nextAction: generateNextAction(category),
    tasks: generateTasks(category), tools: generateTools(category),
    difficulty: category === 'General' ? 'Baja' : 'Media', estimatedTime: category === 'Construcción' ? '1-2 días' : '45-90 minutos', notes: [],
  };
}

function captureIdea() {
  const text = elements.ideaInput.value.trim();
  if (!text) { showToast('Escribe una idea primero.'); return; }
  state.currentIdea = text;
  elements.generatePlanBtn.disabled = false;
  elements.captureStatus.textContent = 'Idea capturada';
  showToast('Idea capturada');
}

function savePlan(planObject) {
  const plan = { ...planObject, createdAt: planObject.createdAt || new Date().toISOString() };
  state.currentPlan = plan;
  safeWrite(STORAGE_CURRENT, plan);
  const history = safeRead(STORAGE_HISTORY, []).filter((item) => item.createdAt !== plan.createdAt);
  history.unshift(plan);
  safeWrite(STORAGE_HISTORY, history.slice(0, 10));
}

function renderPlan(planObject) {
  if (!planObject) { elements.planContent.textContent = 'Crea un plan para ver tu próxima acción.'; updateProgress(); renderTools(); renderNotes(); return; }
  elements.planContent.innerHTML = `<article class="plan-card plan-grid">
    <h3>${planObject.title}</h3>
    <div class="kv"><span>Categoría</span><strong>${planObject.category}</strong></div>
    <div class="kv"><span>Resumen</span><p>${planObject.summary}</p></div>
    <div class="kv"><span>Objetivo</span><p>${planObject.objective}</p></div>
    <div class="kv"><span>Próxima acción</span><p>${planObject.nextAction}</p></div>
    <div class="kv"><span>Dificultad</span><strong>${planObject.difficulty}</strong></div>
    <div class="kv"><span>Tiempo estimado</span><strong>${planObject.estimatedTime}</strong></div>
    <div class="kv"><span>Tareas</span><div class="task-list">${taskMarkup(planObject.tasks)}</div></div>
    <div class="kv"><span>Herramientas sugeridas</span><div class="chip-list">${planObject.tools.map((tool) => `<span class="chip">${tool}</span>`).join('')}</div></div>
  </article>`;
  bindTaskCheckboxes(); renderTools(); renderNotes(); updateProgress();
}

function taskMarkup(tasks = []) { return tasks.map((task) => `<label class="task-item ${task.done ? 'done' : ''}"><input type="checkbox" data-task-id="${task.id}" ${task.done ? 'checked' : ''}><span>${task.text}</span></label>`).join(''); }
function bindTaskCheckboxes() { document.querySelectorAll('[data-task-id]').forEach((box) => box.addEventListener('change', () => toggleTask(box.dataset.taskId))); }

function generatePlan() {
  if (!state.currentIdea) captureIdea();
  if (!state.currentIdea) return;
  const plan = analyzeIdea(state.currentIdea);
  savePlan(plan); renderPlan(plan); renderHistory(); scrollToSection('plan'); showToast('Plan generado');
}

function loadLastPlan() {
  const plan = safeRead(STORAGE_CURRENT, null);
  state.currentPlan = plan;
  renderPlan(plan); renderHistory();
  if (plan) elements.captureStatus.textContent = 'Último plan cargado';
}

function toggleTask(taskId) {
  if (!state.currentPlan) return;
  state.currentPlan.tasks = state.currentPlan.tasks.map((task) => task.id === taskId ? { ...task, done: !task.done } : task);
  savePlan(state.currentPlan); renderPlan(state.currentPlan); renderHistory();
}

function updateProgress() {
  const tasks = state.currentPlan?.tasks || [];
  const done = tasks.filter((task) => task.done).length;
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  elements.progressCount.textContent = `${done} de ${tasks.length} tareas completadas`;
  elements.progressPercent.textContent = `${percent}% de avance`;
  elements.progressBar.style.width = `${percent}%`;
  elements.progressTasks.innerHTML = tasks.length ? taskMarkup(tasks) : 'Crea un plan para ver tareas.';
  bindTaskCheckboxes();
}

function planToText(plan = state.currentPlan) {
  if (!plan) return '';
  return `${plan.title}\nCategoría: ${plan.category}\nResumen: ${plan.summary}\nObjetivo: ${plan.objective}\nPróxima acción: ${plan.nextAction}\nDificultad: ${plan.difficulty}\nTiempo estimado: ${plan.estimatedTime}\n\nTareas:\n${plan.tasks.map((task) => `- [${task.done ? 'x' : ' '}] ${task.text}`).join('\n')}\n\nHerramientas:\n${plan.tools.map((tool) => `- ${tool}`).join('\n')}`;
}

async function copyPlan() {
  if (!state.currentPlan) { showToast('Crea un plan primero.'); return; }
  const text = planToText();
  if (navigator.clipboard) await navigator.clipboard.writeText(text); else fallbackCopy(text);
  showToast('Plan copiado.');
}
function fallbackCopy(text) { const area = document.createElement('textarea'); area.value = text; document.body.appendChild(area); area.select(); document.execCommand('copy'); area.remove(); }

function downloadPlan() {
  if (!state.currentPlan) { showToast('Crea un plan primero.'); return; }
  const blob = new Blob([planToText()], { type: 'text/plain;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `atelier-plan-${new Date().toISOString().slice(0, 10)}.txt`;
  link.click(); URL.revokeObjectURL(link.href); showToast('Plan descargado.');
}

function resetCurrentPlan() {
  if (!confirm('¿Borrar idea y plan actual? El historial se conserva.')) return;
  state.currentIdea = ''; state.currentPlan = null; localStorage.removeItem(STORAGE_CURRENT);
  elements.ideaInput.value = ''; elements.generatePlanBtn.disabled = true; elements.captureStatus.textContent = 'Todavía no hay idea capturada.';
  elements.promptOutput.hidden = true; elements.blueprintOutput.hidden = true; renderPlan(null); showToast('Nuevo comienzo listo.');
}

function addCustomTool() {
  const tool = elements.toolInput.value.trim();
  if (!tool) { showToast('Escribe una herramienta primero.'); return; }
  if (!state.currentPlan) { showToast('Crea un plan primero.'); return; }
  state.currentPlan.tools.push(tool); elements.toolInput.value = ''; savePlan(state.currentPlan); renderPlan(state.currentPlan); renderHistory(); showToast('Herramienta añadida');
}
function renderTools() { elements.toolsList.innerHTML = state.currentPlan?.tools?.length ? state.currentPlan.tools.map((tool) => `<span class="chip">${tool}</span>`).join('') : 'Crea un plan para ver herramientas.'; }

function saveQuickNote() {
  const note = elements.quickNoteInput.value.trim();
  if (!note) { showToast('Escribe una nota primero.'); return; }
  if (!state.currentPlan) { showToast('Crea un plan primero.'); return; }
  state.currentPlan.notes = [...(state.currentPlan.notes || []), { text: note, createdAt: new Date().toISOString() }];
  elements.quickNoteInput.value = ''; savePlan(state.currentPlan); renderNotes(); renderHistory(); showToast('Nota guardada');
}
function renderNotes() { elements.notesList.innerHTML = (state.currentPlan?.notes || []).map((note) => `<div class="note">${note.text}</div>`).join(''); }

function exportPromptForCodex() {
  if (!state.currentPlan) { showToast('Crea un plan primero.'); return; }
  const prompt = `Construye una herramienta llamada ${state.currentPlan.title}. Objetivo: ${state.currentPlan.objective}. Debe tener estas funciones: ${state.currentPlan.tasks.map((task) => task.text).join(', ')}. Estilo: móvil, minimalista, Apple-like.`;
  elements.promptOutput.hidden = false;
  elements.promptOutput.innerHTML = `<p>${prompt}</p><button class="secondary-btn full" id="copyPromptBtn" type="button">Copiar prompt</button>`;
  $('copyPromptBtn').addEventListener('click', () => { if (navigator.clipboard) navigator.clipboard.writeText(prompt); else fallbackCopy(prompt); showToast('Prompt copiado.'); });
}

function createToolBlueprint() {
  const idea = elements.ideaInput.value.trim() || state.currentIdea || state.currentPlan?.summary || '';
  if (!idea) { showToast('Escribe una idea primero.'); return; }
  const category = getCategory(idea);
  const title = generateProjectTitle(idea, category);
  const blueprint = `<article class="plan-card plan-grid"><h3>${title}</h3><div class="kv"><span>Problema que resuelve</span><p>Ordena y ejecuta: ${idea}</p></div><div class="kv"><span>Usuario objetivo</span><p>Persona que necesita avanzar rápido sin complejidad.</p></div><div class="kv"><span>Funciones principales</span><p>${generateTasks(category).map((task) => task.text).join(', ')}.</p></div><div class="kv"><span>Pantallas necesarias</span><p>Inicio, captura, plan, herramientas y progreso.</p></div><div class="kv"><span>Datos que debe guardar</span><p>Idea, tareas, herramientas, notas, progreso e historial.</p></div><div class="kv"><span>Primera versión MVP</span><p>Una PWA local con localStorage y acciones claras.</p></div></article>`;
  elements.blueprintOutput.hidden = false; elements.blueprintOutput.innerHTML = blueprint; scrollToSection('tools'); showToast('Blueprint creado');
}

function renderHistory() {
  const history = safeRead(STORAGE_HISTORY, []);
  if (!history.length) { elements.historyList.textContent = 'Tu historial aparecerá aquí cuando guardes planes.'; return; }
  elements.historyList.innerHTML = history.map((plan) => `<article class="history-item"><strong>${plan.title}</strong><small>${new Date(plan.createdAt).toLocaleString()}</small><div class="history-actions"><button class="secondary-btn" data-load-plan="${plan.createdAt}" type="button">Cargar</button><button class="danger-btn" data-delete-plan="${plan.createdAt}" type="button">Borrar</button></div></article>`).join('');
  document.querySelectorAll('[data-load-plan]').forEach((btn) => btn.addEventListener('click', () => { const plan = safeRead(STORAGE_HISTORY, []).find((item) => item.createdAt === btn.dataset.loadPlan); if (plan) { state.currentPlan = plan; safeWrite(STORAGE_CURRENT, plan); renderPlan(plan); scrollToSection('plan'); } }));
  document.querySelectorAll('[data-delete-plan]').forEach((btn) => btn.addEventListener('click', () => { const next = safeRead(STORAGE_HISTORY, []).filter((item) => item.createdAt !== btn.dataset.deletePlan); safeWrite(STORAGE_HISTORY, next); renderHistory(); showToast('Plan borrado.'); }));
}

document.querySelectorAll('.bottom-nav button').forEach((button) => button.addEventListener('click', () => scrollToSection(button.dataset.target)));
$('newIdeaBtn').addEventListener('click', () => { scrollToSection('idea'); elements.ideaInput.focus(); });
$('viewLastPlanBtn').addEventListener('click', () => { loadLastPlan(); scrollToSection('plan'); });
$('homeBlueprintBtn').addEventListener('click', createToolBlueprint);
$('ideaBlueprintBtn').addEventListener('click', createToolBlueprint);
$('captureIdeaBtn').addEventListener('click', captureIdea);
$('generatePlanBtn').addEventListener('click', generatePlan);
$('clearIdeaBtn').addEventListener('click', resetCurrentPlan);
$('copyPlanBtn').addEventListener('click', copyPlan);
$('downloadPlanBtn').addEventListener('click', downloadPlan);
$('exportPromptBtn').addEventListener('click', exportPromptForCodex);
$('resetPlanBtn').addEventListener('click', resetCurrentPlan);
$('addToolBtn').addEventListener('click', addCustomTool);
$('saveNoteBtn').addEventListener('click', saveQuickNote);

window.captureIdea = captureIdea;
window.analyzeIdea = analyzeIdea;
window.generateProjectTitle = generateProjectTitle;
window.generateObjective = generateObjective;
window.generateNextAction = generateNextAction;
window.generateTasks = generateTasks;
window.generateTools = generateTools;
window.renderPlan = renderPlan;
window.savePlan = savePlan;
window.loadLastPlan = loadLastPlan;
window.toggleTask = toggleTask;
window.updateProgress = updateProgress;
window.copyPlan = copyPlan;
window.downloadPlan = downloadPlan;
window.resetCurrentPlan = resetCurrentPlan;
window.addCustomTool = addCustomTool;
window.saveQuickNote = saveQuickNote;
window.exportPromptForCodex = exportPromptForCodex;
window.createToolBlueprint = createToolBlueprint;
window.renderHistory = renderHistory;

loadLastPlan();
