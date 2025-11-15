const API = 'http://localhost:3000/api/games'; 

const gamesList = document.getElementById('gamesList'); 
const btnRefresh = document.getElementById('btnRefresh'); 
const btnNew = document.getElementById('btnNew'); 
const searchField = document.getElementById('search');
const filterField = document.getElementById('filterStatus');

const modal = document.getElementById('gameModal'); 
const form = document.getElementById('gameForm'); 
const modalTitle = document.getElementById('modalTitle'); 

const idField = document.getElementById('gameId'); 
const titleField = document.getElementById('title'); 
const platformField = document.getElementById('platform'); 
const statusField = document.getElementById('status'); 
const progressField = document.getElementById('progress'); 
const notesField = document.getElementById('notes'); 
const imageField = document.getElementById('imageUrl');
const cancelBtn = document.getElementById('cancelBtn');
const toast = document.getElementById('toast');

let gamesCache = [];
let loading = false;

function imageSrc(u){
  if (!u) return '';
  const base = API.replace('/api/games','');
  return base + '/api/image-proxy?url=' + encodeURIComponent(u);
}

async function fetchGames(){ 
  setLoading(true);
  try {
    const res = await fetch(API);
    const data = await res.json();
    gamesCache = Array.isArray(data) ? data : [];
    renderGames(applyFilters(gamesCache));
  } catch(e) {
    showToast('Error al cargar');
  } finally {
    setLoading(false);
  }
} 

function renderGames(games){ 
  gamesList.innerHTML = ''; 
  if (!games || games.length ===0) { 
    gamesList.innerHTML = '<p>No hay juegos aún.</p>'; 
    return; 
  } 
  games.forEach(g => { 
    const card = document.createElement('article'); 
    card.className = 'card'; 
    card.innerHTML = ` 
      ${g.image ? `<img src="${imageSrc(g.image)}" alt="${escapeHtml(g.title)}" class="cover" onerror="this.style.display='none'">` : '<div class="cover ph">Sin imagen</div>'}
      <h4>${escapeHtml(g.title)}</h4> 
      <div class="meta"><span class="badge ${escapeHtml(g.status)}">${escapeHtml(g.status)}</span>${escapeHtml(g.platform || '')} · ${g.progress}%</div> 
      <div class="progress"><div style="width:${g.progress}%"></div></div> 
      <p>${escapeHtml(g.notes || '')}</p> 
      <div style="display:flex;gap:.5rem;margin-top:.6rem"> 
        <button data-id="${g.id}" class="edit">Editar</button> 
        <button data-id="${g.id}" class="del">Eliminar</button> 
      </div> 
    `; 
    gamesList.appendChild(card); 
  }); 
  document.querySelectorAll('.edit').forEach(b => b.addEventListener('click', onEdit)); 
  document.querySelectorAll('.del').forEach(b => b.addEventListener('click', onDelete)); 
} 

function escapeHtml(s='') { 
  return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); 
} 

async function onEdit(e){ 
  const id = e.currentTarget.dataset.id; 
  const res = await fetch(`${API}/${id}`); 
  const data = await res.json(); 
  idField.value = data.id; 
  titleField.value = data.title; 
  platformField.value = data.platform || ''; 
  statusField.value = data.status || 'to-play'; 
  progressField.value = data.progress || 0; 
  notesField.value = data.notes || ''; 
  imageField.value = data.image || ''; 
  modalTitle.textContent = 'Editar juego'; 
  modal.showModal(); 
} 

async function onDelete(e){ 
  const id = e.currentTarget.dataset.id; 
  if (!confirm('¿Eliminar este juego?')) return; 
  try {
    setLoading(true);
    await fetch(`${API}/${id}`, { method: 'DELETE' });
    showToast('Eliminado');
  } finally {
    setLoading(false);
    fetchGames();
  }
} 

btnRefresh.addEventListener('click', fetchGames); 
btnNew.addEventListener('click', ()=>{ 
  idField.value = ''; 
  titleField.value = ''; 
  platformField.value = ''; 
  statusField.value = 'to-play'; 
  progressField.value = 0; 
  notesField.value = ''; 
  imageField.value = ''; 
  modalTitle.textContent = 'Nuevo juego'; 
  modal.showModal(); 
}); 

form.addEventListener('submit', async (ev)=>{ 
  ev.preventDefault(); 
  const payload = { 
    title: titleField.value.trim(), 
    platform: platformField.value.trim(), 
    status: statusField.value, 
    progress: Number(progressField.value) || 0, 
    notes: notesField.value.trim(), 
    image: imageField.value.trim() 
  }; 
  if (!payload.title) { showToast('Título requerido'); return; }
  const id = idField.value; 
  try {
    setLoading(true);
    if (id){ 
      await fetch(`${API}/${id}`, { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload) }); 
      showToast('Actualizado');
    } else { 
      await fetch(API, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload) }); 
      showToast('Creado');
    }
  } finally {
    setLoading(false);
    modal.close();
    fetchGames();
  }
}); 

fetchGames(); 

cancelBtn.addEventListener('click', ()=>{ modal.close(); });
searchField.addEventListener('input', ()=>{ renderGames(applyFilters(gamesCache)); });
filterField.addEventListener('change', ()=>{ renderGames(applyFilters(gamesCache)); });
document.addEventListener('keydown', (e)=>{ if (e.key==='Escape'){ modal.close(); } if (e.ctrlKey && e.key.toLowerCase()==='n'){ btnNew.click(); } if (e.ctrlKey && e.key.toLowerCase()==='r'){ fetchGames(); } });

function applyFilters(list){
  const q = (searchField.value||'').toLowerCase();
  const s = filterField.value||'';
  return list.filter(g=>{
    const byQ = !q || (String(g.title||'').toLowerCase().includes(q));
    const byS = !s || g.status===s;
    return byQ && byS;
  });
}

function showToast(msg){
  if (!toast) return;
  toast.textContent = msg;
  toast.hidden = false;
  setTimeout(()=>{ toast.hidden = true; }, 1800);
}

function setLoading(v){
  loading = v;
  btnRefresh.disabled = v;
  btnNew.disabled = v;
}