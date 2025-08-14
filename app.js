/***** CONFIG *****/
const DEFAULT_ITEMS = [
  { title: "Procesador XML", desc: "Generador CFDI con estructura original", url: "https://gaho754.github.io/Archivosxml/Index.html", icon: "🧾" },
  { title: "OpenSync – Reportes", desc: "Altas, bajas y movimientos", url: "https://tusitio.com/opensync", icon: "📊" },
  { title: "Captive Portal 2.0", desc: "WiFi + marketing con UniFi", url: "https://tusitio.com/portal", icon: "📶" },
  { title: "Escáner Documentos", desc: "OCR + ZIP + Firebase", url: "https://appreclutameinto.firebaseapp.com/index.html", icon: "📄" },
  { title: "Descarga Mix y ventas", desc: "Crear formato de ventas y mix Little Pizza", url: "https://mix-y-vtas-gaho.web.app/", icon: "🍔" },
  { title: "Descarga Mix y ventas 40", desc: "Crear formato de ventas y mix Little Pizza 40", url: "https://allenber.github.io/GAHOArchivosMixyVtas/index.html", icon: "🍔" },
 { title: "Loyalty Applebee’s", desc: "Puntos y recompensas", url: "https://tusitio.com/loyalty", icon: "🎁" },
];


const KEY = "devhub.items";
const THEME_KEY = "devhub.theme";

/***** DOM *****/
const grid = document.getElementById("grid");
const template = document.getElementById("cardTemplate");
const searchInput = document.getElementById("searchInput");
const addBtn = document.getElementById("addCardBtn");
const dialogEl = document.getElementById("cardDialog");
const formEl = document.getElementById("cardForm");
const titleEl = document.getElementById("titulo");
const descEl = document.getElementById("descripcion");
const urlEl = document.getElementById("url");
const iconEl = document.getElementById("icono");
const editIndexEl = document.getElementById("editIndex");
const dialogTitle = document.getElementById("dialogTitle");
const themeToggle = document.getElementById("themeToggle");

/***** STATE *****/
let items = loadItems();

/***** INIT *****/
render(items);
initTheme();
addUtilitiesBar(); // Botones Exportar/Importar opcionales

/***** THEME *****/
function initTheme(){
  try{
    const saved = localStorage.getItem(THEME_KEY);
    if(saved){ document.documentElement.setAttribute("data-theme", saved); }
  }catch(e){ /* ignore */ }

  themeToggle?.addEventListener("click", () => {
    const curr = document.documentElement.getAttribute("data-theme");
    const next = curr === "light" ? null : "light";
    if(next){ document.documentElement.setAttribute("data-theme", next); }
    else { document.documentElement.removeAttribute("data-theme"); }
    try{
      localStorage.setItem(THEME_KEY, next || "");
    }catch(e){
      console.warn("No se pudo guardar el tema:", e);
    }
  });
}

/***** SEARCH *****/
searchInput?.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  const filtered = items.filter(it =>
    it.title.toLowerCase().includes(q) ||
    (it.desc || "").toLowerCase().includes(q)
  );
  render(filtered);
});

/***** ADD *****/
addBtn?.addEventListener("click", () => {
  formEl.reset();
  editIndexEl.value = "";
  dialogTitle.textContent = "Nuevo apartado";
  dialogEl.showModal();
});

/***** SAVE (ADD/EDIT) *****/
formEl?.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = {
    title: titleEl.value.trim(),
    desc: (descEl.value || "").trim(),
    url: urlEl.value.trim(),
    icon: (iconEl.value || "").trim()
  };

  if(!data.title || !data.url){
    alert("Título y URL son obligatorios.");
    return;
  }

  const idx = editIndexEl.value;
  if(idx !== ""){
    // Editar
    const i = Number(idx);
    if (Number.isInteger(i) && i >= 0 && i < items.length){
      items[i] = data;
    }
  }else{
    // Agregar
    items.push(data);
  }

  const ok = saveItems(items);
  if(!ok){
    alert("No se pudo guardar en tu navegador. Revisa que no esté en modo incógnito o que el almacenamiento no esté bloqueado.");
    return;
  }

  // Limpia el buscador para que no parezca que “desapareció” por filtro
  if (searchInput) searchInput.value = "";
  render(items);
  dialogEl.close();
});

/***** RENDER CARDS *****/
function render(list){
  grid.innerHTML = "";
  list.forEach((it) => {
    const node = template.content.cloneNode(true);
    const card = node.querySelector(".card");
    const frontTitle = node.querySelector(".card-front .card-title");
    const backTitle  = node.querySelector(".card-back .card-title");
    const descNodes  = node.querySelectorAll(".card-desc");
    const ingresar   = node.querySelector(".card-back a");
    const editBtn    = node.querySelector(".card-back .edit");
    const deleteBtn  = node.querySelector(".card-back .delete");
    const iconBox    = node.querySelector(".card-icon");

    frontTitle.textContent = it.title;
    backTitle.textContent  = it.title;
    descNodes.forEach(d => d.textContent = it.desc || "Sin descripción");
    ingresar.href = it.url;

    // Icono (emoji o imagen)
    iconBox.innerHTML = "";
    if (it.icon && (it.icon.startsWith("http://") || it.icon.startsWith("https://") || /\.(png|jpg|jpeg|webp|gif|svg)$/i.test(it.icon))) {
      const img = document.createElement("img");
      img.src = it.icon;
      img.alt = "";
      iconBox.appendChild(img);
    } else {
      iconBox.textContent = it.icon || "↗";
    }

    // Flip móvil
    card.addEventListener("click", (ev) => {
      if(ev.target.closest("a,button")) return;
      card.classList.toggle("flipped");
    });

    // Editar
    editBtn.addEventListener("click", () => {
      titleEl.value = it.title;
      descEl.value  = it.desc || "";
      urlEl.value   = it.url;
      iconEl.value  = it.icon || "";
      editIndexEl.value = String(items.indexOf(it));
      dialogTitle.textContent = "Editar apartado";
      dialogEl.showModal();
    });

    // Eliminar
    deleteBtn.addEventListener("click", () => {
      const ok = confirm(`¿Eliminar "${it.title}"?`);
      if(!ok) return;
      const index = items.indexOf(it);
      if(index >= 0){
        items.splice(index,1);
        const saved = saveItems(items);
        if(!saved){
          alert("No se pudo guardar el cambio en el navegador.");
        }
        render(items);
      }
    });

    grid.appendChild(node);
  });

  if(list.length === 0){
    grid.innerHTML = `<p style="color:var(--muted)">No hay resultados. Prueba con otro término o agrega un apartado.</p>`;
  }
}

/***** STORAGE ROBUSTO *****/
function loadItems(){
  try{
    const raw = localStorage.getItem(KEY);
    if(raw === null || raw === undefined){
      // Primera vez: guarda semilla y regresa copia
      localStorage.setItem(KEY, JSON.stringify(DEFAULT_ITEMS));
      return [...DEFAULT_ITEMS];
    }
    if(!raw){ // string vacío u otro raro
      return [...DEFAULT_ITEMS];
    }
    const parsed = JSON.parse(raw);
    if(!Array.isArray(parsed)) throw new Error("Formato inválido");
    return parsed;
  }catch(e){
    console.warn("No se pudieron cargar items, usando por defecto:", e);
    try{ localStorage.setItem(KEY, JSON.stringify(DEFAULT_ITEMS)); }catch(_) {}
    return [...DEFAULT_ITEMS];
  }
}

function saveItems(arr){
  try{
    const json = JSON.stringify(arr);
    localStorage.setItem(KEY, json);
    // Verificación rápida
    const check = localStorage.getItem(KEY);
    return !!check;
  }catch(e){
    console.error("Error guardando en localStorage:", e);
    return false;
  }
}

/***** UTILIDADES (opcional): Exportar/Importar/Reset *****/
function addUtilitiesBar(){
  const bar = document.createElement("div");
  bar.style.display = "flex";
  bar.style.gap = "8px";
  bar.style.margin = "10px 18px 0";
  bar.innerHTML = `
    <button id="exportBtn" class="icon-btn" title="Exportar">Exportar</button>
    <button id="importBtn" class="icon-btn" title="Importar">Importar</button>
    <button id="resetBtn"  class="icon-btn" title="Reset (cargar demo)">Reset</button>
  `;
  document.querySelector(".topbar")?.after(bar);

  document.getElementById("exportBtn")?.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "centro_desarrollos_backup.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  document.getElementById("importBtn")?.addEventListener("click", () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json";
    input.addEventListener("change", () => {
      const file = input.files?.[0];
      if(!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try{
          const data = JSON.parse(reader.result);
          if(Array.isArray(data)){
            items = data;
            const ok = saveItems(items);
            if(!ok) alert("No se pudo guardar en el navegador.");
            if (searchInput) searchInput.value = "";
            render(items);
          }else{
            alert("Archivo inválido.");
          }
        }catch(e){
          alert("No se pudo leer el JSON.");
        }
      };
      reader.readAsText(file, "utf-8");
    });
    input.click();
  });

  document.getElementById("resetBtn")?.addEventListener("click", () => {
    const ok = confirm("Esto reemplazará tus apartados por los de demo. ¿Continuar?");
    if(!ok) return;
    items = [...DEFAULT_ITEMS];
    const saved = saveItems(items);
    if(!saved) alert("No se pudo guardar en el navegador.");
    if (searchInput) searchInput.value = "";
    render(items);
  });
}
