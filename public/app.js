const API_URL = '/api/achievements';

const form = document.getElementById('brag-form');
const formTitle = document.getElementById('form-title');
const idInput = document.getElementById('achievement-id');
const titleInput = document.getElementById('title');
const categoryInput = document.getElementById('category');
const dateInput = document.getElementById('achieved_at');
const descInput = document.getElementById('description');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const listContainer = document.getElementById('achievements-list');
const counterBadge = document.getElementById('counter');

let achievementsCache = [];

// Define a data padrão como hoje
const setTodayDate = () => {
  dateInput.value = new Date().toISOString().split('T')[0];
};

// Previne injeção de HTML (XSS)
const escapeHTML = (str) => {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
};

// Formata data YYYY-MM-DD para DD/MM/YYYY
const formatDate = (isoDate) => {
  const datePart = isoDate.split('T')[0];
  const [year, month, day] = datePart.split('-');
  return `${day}/${month}/${year}`;
};

// Busca registros na API
const fetchAchievements = async () => {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Falha ao buscar registros');
    achievementsCache = await response.json();
    renderAchievements();
  } catch (error) {
    console.error(error);
    listContainer.innerHTML = '<p>Erro ao carregar o histórico.</p>';
  }
};

// Renderiza a lista na tela
const renderAchievements = () => {
  counterBadge.textContent = `${achievementsCache.length} ${achievementsCache.length === 1 ? 'registro' : 'registros'}`;

  if (achievementsCache.length === 0) {
    listContainer.innerHTML = '<div class="card"><p>Nenhuma realização registrada ainda. Comece adicionando a primeira ao lado.</p></div>';
    return;
  }

  listContainer.innerHTML = achievementsCache.map((item) => `
    <article class="achievement-item">
      <div class="achievement-meta">
        <div class="tags">
          <span class="tag">${escapeHTML(item.category)}</span>
        </div>
        <time>${formatDate(item.achieved_at)}</time>
      </div>
      <h3 class="achievement-title">${escapeHTML(item.title)}</h3>
      <p class="achievement-desc">${escapeHTML(item.description)}</p>
      <div class="item-actions">
        <button class="btn-link" onclick="startEdit(${item.id})">Editar</button>
        <button class="btn-link delete" onclick="deleteAchievement(${item.id})">Excluir</button>
      </div>
    </article>
  `).join('');
};

// Criar ou Atualizar
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const id = idInput.value;
  const payload = {
    title: titleInput.value,
    category: categoryInput.value,
    achieved_at: dateInput.value,
    description: descInput.value,
  };

  const method = id ? 'PUT' : 'POST';
  const endpoint = id ? `${API_URL}/${id}` : API_URL;

  try {
    const response = await fetch(endpoint, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const err = await response.json();
      alert(err.error || 'Erro ao salvar registro');
      return;
    }

    resetForm();
    await fetchAchievements();
  } catch (error) {
    console.error(error);
    alert('Erro de conexão com o servidor.');
  }
});

// Prepara o formulário para edição
window.startEdit = (id) => {
  const item = achievementsCache.find((a) => a.id === id);
  if (!item) return;

  idInput.value = item.id;
  titleInput.value = item.title;
  categoryInput.value = item.category;
  dateInput.value = item.achieved_at.split('T')[0];
  descInput.value = item.description;

  formTitle.textContent = 'Editar Realização';
  submitBtn.textContent = 'Atualizar Registro';
  cancelBtn.classList.remove('hidden');
  titleInput.focus();
};

// Exclui um registro
window.deleteAchievement = async (id) => {
  if (!confirm('Deseja realmente excluir este registro do seu histórico?')) return;

  try {
    const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Erro ao excluir');
    await fetchAchievements();
  } catch (error) {
    console.error(error);
    alert('Não foi possível excluir o registro.');
  }
};

// Reseta o formulário para o estado inicial
const resetForm = () => {
  form.reset();
  idInput.value = '';
  setTodayDate();
  formTitle.textContent = 'Nova Realização';
  submitBtn.textContent = 'Salvar Registro';
  cancelBtn.classList.add('hidden');
};

cancelBtn.addEventListener('click', resetForm);

// Inicialização
setTodayDate();
fetchAchievements();
