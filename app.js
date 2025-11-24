 (() => {
  const STORAGE_KEY = 'todos-v1';
  /** @type {{id:string, text:string, completed:boolean}[]} */
  let tasks = [];

  // Elements
  const input = document.getElementById('taskInput');
  const addBtn = document.getElementById('addBtn');
  const list = document.getElementById('taskList');
  const emptyState = document.getElementById('emptyState');
  const count = document.getElementById('count');
  const clearDone = document.getElementById('clearDone');
  const clearAll = document.getElementById('clearAll');

  // Utils
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
  const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  const load = () => {
    try { tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); }
    catch 
    { tasks = []; }
  };
  const updateEmptyState = () => {
    emptyState.style.display = tasks.length ? 'none' : 'block';
    count.textContent = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`;
  };

  // CRUD (no inline edit)
  function addTask(text){
    const t = text.trim();
    if(!t) return;
    tasks.push({ id: uid(), text: t, completed:false });
    save();
    render();
    input.value = '';
  }           
  function deleteTask(id){
    tasks = tasks.filter(t => t.id !== id);
    save();
    render();
  }
  function toggleComplete(id){
    const t = tasks.find(x => x.id === id);
    if(t){ t.completed = !t.completed; save(); render(false); }
  }

  // Drag & Drop reorder
  let dragId = null;
  function attachDrag(li){
    li.draggable = true;
    const handle = li.querySelector('.handle');
    handle.setAttribute('draggable','true');

    li.addEventListener('dragstart', (e)=>{
      dragId = li.dataset.id;
      li.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
    });
    li.addEventListener('dragend', ()=>{
      li.classList.remove('dragging');
      dragId = null;
      persistOrderFromDOM();
    });

    li.addEventListener('dragover', (e)=>{
      e.preventDefault();
      const dragging = list.querySelector('.dragging');
      if(!dragging || dragging === li) return;
      const rect = li.getBoundingClientRect();
      const after = (e.clientY - rect.top) > rect.height/2;
      list.insertBefore(dragging, after ? li.nextSibling : li);
    });
  }
  function persistOrderFromDOM(){
    const order = Array.from(list.children).map(li => li.dataset.id);
    tasks.sort((a,b)=> order.indexOf(a.id) - order.indexOf(b.id));
    save();
    updateEmptyState();
  }

    // Render
    function render(resetList=true){
    if(resetList) list.innerHTML = '';
    updateEmptyState();
    for(const t of tasks){
      let li = resetList ? null : list.querySelector(`[data-id="${t.id}"]`);
      if(!li){
        li = document.createElement('li');
        li.className = 'item';
        li.dataset.id = t.id;

        // Order: checkbox | handle (dots) | text | actions
        
        
        li.innerHTML = `
          <label class="check">
            <input type="checkbox" aria-label="Mark complete" />
          </label>

          <span class="handle" aria-label="Drag to reorder" title="Drag to reorder">⋮⋮</span>

          <div class="text" aria-label="Task text"></div>

          <div class="actions">
            <button class="iconbtn delete" title="Delete" aria-label="Delete task">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M6 7h12M9 7v10m6-10v10M4 7h16l-1 13a2 2 0 01-2 2H7a2 2 0 01-2-2L4 7zm3-3h10l1 3H6l1-3z"
                      stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </button>
          </div>`;
        list.appendChild(li);
        attachDrag(li);
      }

      const checkbox = li.querySelector('input[type="checkbox"]');
      const textEl = li.querySelector('.text');
      
      checkbox.checked = !!t.completed;
      textEl.textContent = t.text;
      textEl.classList.toggle('completed', !!t.completed);

      // Events (no edit handlers)
      checkbox.addEventListener('change', () => toggleComplete(t.id));
      li.querySelector('.delete').onclick = () => deleteTask(t.id);
    }
  }

  // Bindings
  addBtn.addEventListener('click', ()=> addTask(input.value));
  input.addEventListener('keydown', (e)=>{ if(e.key === 'Enter') addTask(input.value); });
  clearDone.addEventListener('click', ()=>{ tasks = tasks.filter(t=>!t.completed); save(); render(); });
  clearAll.addEventListener('click', ()=>{ if(confirm('Delete all tasks?')){ tasks = []; save(); render(); } });

  // Init
  load();
  render();
})();
