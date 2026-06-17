const STORAGE_KEY = 'nomada.store-plan.v1';
const steps = ['customer', 'offer', 'prospects', 'test', 'results'];
const state = {
  fields: {},
  prospects: [],
  completed: [],
};

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    showToast('No se pudo guardar en este navegador.');
  }
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) {
      state.fields = saved.fields || {};
      state.prospects = saved.prospects || [];
      state.completed = saved.completed || [];
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function collectFields() {
  $$('[name]').forEach((field) => {
    state.fields[field.name] = field.value;
  });
  save();
  updateSummary();
  updateInsight();
}

function hydrateFields() {
  $$('[name]').forEach((field) => {
    if (state.fields[field.name] !== undefined) field.value = state.fields[field.name];
  });
}

function showStep(step) {
  $$('.step-tab').forEach((tab) => tab.classList.toggle('active', tab.dataset.step === step));
  $$('.step-panel').forEach((panel) => panel.classList.toggle('active', panel.dataset.panel === step));
  if (window.innerWidth < 781) $('.editor-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function completeStep(step) {
  collectFields();
  if (!validateStep(step)) return;
  if (!state.completed.includes(step)) state.completed.push(step);
  save();
  updateProgress();
  const next = steps[steps.indexOf(step) + 1];
  if (next) {
    showStep(next);
    showToast('Paso guardado. Seguimos avanzando.');
  } else {
    showToast('¡Experimento completado!');
    $('#resumen').scrollIntoView({ behavior: 'smooth' });
  }
}

function validateStep(step) {
  const rules = {
    customer: () => state.fields.customerWho?.trim() && state.fields.customerProblem?.trim(),
    offer: () => state.fields.offerName?.trim() && state.fields.offerPromise?.trim(),
    prospects: () => state.prospects.length > 0,
    test: () => state.fields.testCopy?.trim(),
    results: () => state.fields.learning?.trim() || Number(state.fields.replies) > 0 || Number(state.fields.sales) > 0,
  };
  if (!rules[step]()) {
    showToast(step === 'prospects' ? 'Añade al menos un prospecto.' : 'Completa los campos principales para continuar.');
    return false;
  }
  return true;
}

function updateProgress() {
  const count = state.completed.length;
  const percent = count * 20;
  $('#progressLabel').textContent = `${count} de 5 pasos`;
  $('#progressPercent').textContent = `${percent}%`;
  $('#progressFill').style.width = `${percent}%`;
  const next = steps.find((step) => !state.completed.includes(step));
  const labels = {
    customer: 'Empieza definiendo a quién quieres ayudar.',
    offer: 'Ahora convierte ese problema en una oferta simple.',
    prospects: 'Busca personas reales con las que puedas hablar.',
    test: 'Tu lista está lista. Publica una prueba imperfecta.',
    results: 'Registra las respuestas y decide tu siguiente movimiento.',
  };
  $('#nextStepText').textContent = next ? labels[next] : 'Experimento completo. Revisa tu resumen y decide qué mejorar.';
  $$('.step-tab').forEach((tab) => {
    const done = state.completed.includes(tab.dataset.step);
    tab.classList.toggle('completed', done);
    tab.querySelector(':scope > span').textContent = done ? '✓' : String(steps.indexOf(tab.dataset.step) + 1).padStart(2, '0');
  });
}

function addProspect() {
  const name = $('#prospectName').value.trim();
  const channel = $('#prospectChannel').value;
  if (!name) return showToast('Escribe un nombre o usuario.');
  state.prospects.push({ id: Date.now(), name, channel });
  $('#prospectName').value = '';
  save();
  renderProspects();
  updateSummary();
}

function removeProspect(id) {
  state.prospects = state.prospects.filter((prospect) => prospect.id !== id);
  save();
  renderProspects();
  updateSummary();
}

function renderProspects() {
  const list = $('#prospectList');
  if (!state.prospects.length) {
    list.innerHTML = '<div class="prospect-empty">Tu lista está vacía. Empieza con 5 personas que ya conozcas.</div>';
    return;
  }
  list.innerHTML = state.prospects.map((prospect) => `
    <div class="prospect-item">
      <strong>${escapeHtml(prospect.name)}</strong>
      <small>${escapeHtml(prospect.channel)}</small>
      <button type="button" data-remove="${prospect.id}" aria-label="Eliminar ${escapeHtml(prospect.name)}">×</button>
    </div>`).join('');
  $$('[data-remove]', list).forEach((button) => button.addEventListener('click', () => removeProspect(Number(button.dataset.remove))));
}

function escapeHtml(value = '') {
  const node = document.createElement('div');
  node.textContent = value;
  return node.innerHTML;
}

function generateCopy() {
  collectFields();
  const name = state.fields.offerName || 'un nuevo producto';
  const promise = state.fields.offerPromise || 'hacerte la vida un poco más fácil';
  const price = state.fields.offerPrice ? ` por ${state.fields.offerPrice}` : '';
  $('#testCopy').value = `Estoy creando ${name} para ${state.fields.customerWho || 'personas como tú'}.\n\nLa idea es ${promise}${price}. Estoy buscando a las primeras personas que quieran probarlo y darme su opinión.\n\n¿Te interesa? Respóndeme “QUIERO” y te cuento.`;
  collectFields();
  showToast('Mensaje listo para personalizar.');
}

function updateInsight() {
  const views = Number(state.fields.views || 0);
  const replies = Number(state.fields.replies || 0);
  const interested = Number(state.fields.interested || 0);
  const sales = Number(state.fields.sales || 0);
  let message = 'Completa tus métricas para obtener una lectura rápida de la prueba.';
  if (views > 0) {
    const responseRate = Math.round((replies / views) * 100);
    message = `Tu tasa de respuesta es ${responseRate}%. `;
    if (sales > 0) message += `Validaste intención real con ${sales} ${sales === 1 ? 'venta' : 'ventas'}. Repite la prueba con más personas.`;
    else if (interested > 0) message += `Hay ${interested} ${interested === 1 ? 'persona interesada' : 'personas interesadas'}. Habla con ellas antes de cambiar la oferta.`;
    else message += 'Prueba primero un mensaje más específico antes de cambiar el producto.';
  }
  $('#insightCard p').textContent = message;
}

function updateSummary() {
  const title = state.fields.offerName || 'Mi primera tienda';
  $('#summaryTitle').textContent = title;
  $('#summaryCustomer').textContent = state.fields.customerWho || 'Aún por definir';
  $('#summaryOffer').textContent = state.fields.offerPromise
    ? `${state.fields.offerPromise}${state.fields.offerPrice ? ` · ${state.fields.offerPrice}` : ''}`
    : 'Aún por definir';
  $('#summaryProspects').textContent = `${state.prospects.length} ${state.prospects.length === 1 ? 'persona' : 'personas'} en tu lista`;
  $('#summaryTest').textContent = state.completed.includes('test')
    ? `Publicado en ${state.fields.testChannel || 'tu canal'}`
    : 'Pendiente de publicar';
  $('#summaryResult').textContent = state.fields.sales || '—';
  $('#summaryResultLabel').textContent = Number(state.fields.sales) === 1 ? 'venta registrada' : 'ventas registradas';
}

function summaryText() {
  return `${$('#summaryTitle').textContent}

CLIENTE IDEAL
${$('#summaryCustomer').textContent}

OFERTA
${$('#summaryOffer').textContent}

PROSPECTOS
${$('#summaryProspects').textContent}

PRUEBA
${$('#summaryTest').textContent}

RESULTADO
${$('#summaryResult').textContent} ${$('#summaryResultLabel').textContent}`;
}

async function copySummary() {
  try {
    await navigator.clipboard.writeText(summaryText());
  } catch {
    const area = document.createElement('textarea');
    area.value = summaryText();
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
  showToast('Resumen copiado.');
}

function resetProject() {
  if (!window.confirm('¿Reiniciar todo el proyecto? Esta acción no se puede deshacer.')) return;
  localStorage.removeItem(STORAGE_KEY);
  state.fields = {};
  state.prospects = [];
  state.completed = [];
  $$('[name]').forEach((field) => {
    if (field.type === 'number') field.value = '0';
    else field.value = field.tagName === 'SELECT' ? field.options[0].value : '';
  });
  renderProspects();
  updateProgress();
  updateSummary();
  updateInsight();
  showStep('customer');
  showToast('Proyecto reiniciado.');
}

function init() {
  load();
  hydrateFields();
  renderProspects();
  updateProgress();
  updateSummary();
  updateInsight();
  $('#paperDate').textContent = new Intl.DateTimeFormat('es', { month: 'short', year: 'numeric' }).format(new Date()).toUpperCase();

  $$('.step-tab').forEach((tab) => tab.addEventListener('click', () => showStep(tab.dataset.step)));
  $$('.complete-button').forEach((button) => button.addEventListener('click', () => completeStep(button.dataset.complete)));
  $$('[name]').forEach((field) => field.addEventListener('input', collectFields));
  $('#startBtn').addEventListener('click', () => $('#plan').scrollIntoView({ behavior: 'smooth' }));
  $('#addProspectBtn').addEventListener('click', addProspect);
  $('#prospectName').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      addProspect();
    }
  });
  $('#generateCopyBtn').addEventListener('click', generateCopy);
  $('#copySummaryBtn').addEventListener('click', copySummary);
  $('#resetBtn').addEventListener('click', resetProject);
}

init();
