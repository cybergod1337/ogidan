/* ============================================================
   ALI & SONS LTD — Admin Dashboard logic
   Now backed by Supabase: sign-in is real authentication, and
   every add/edit/delete writes straight to the live database
   that the public site reads from.
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  initLoginGate();
  initNavSwitcher();
  initPropertyModal();
  initProjectModal();
});

/* ---------- Supabase authentication ---------- */
function initLoginGate(){
  const loginScreen = document.getElementById("login-screen");
  const shell = document.getElementById("admin-shell");
  const form = document.getElementById("login-form");
  const errorBox = document.getElementById("login-error");
  const submitBtn = document.getElementById("login-submit");

  function showShell(){
    loginScreen.style.display = "none";
    shell.style.display = "grid";
    renderAll();
  }
  function showLogin(){
    shell.style.display = "none";
    loginScreen.style.display = "block";
  }

  supabaseClient.auth.getSession().then(({ data }) => {
    if(data.session) showShell();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorBox.style.display = "none";
    submitBtn.disabled = true;
    submitBtn.textContent = "Signing in…";
    const email = document.getElementById("admin-email").value.trim();
    const password = document.getElementById("admin-pass").value;
    const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
    submitBtn.disabled = false;
    submitBtn.textContent = "Sign In";
    if(error){
      errorBox.textContent = error.message || "Sign in failed. Check your email and password.";
      errorBox.style.display = "block";
      return;
    }
    showShell();
  });

  document.getElementById("logout-link").addEventListener("click", async (e) => {
    e.preventDefault();
    await supabaseClient.auth.signOut();
    form.reset();
    showLogin();
  });
}

/* ---------- View switching ---------- */
function initNavSwitcher(){
  document.querySelectorAll(".admin-nav a[data-view]").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      document.querySelectorAll(".admin-nav a[data-view]").forEach(a => a.classList.remove("active"));
      link.classList.add("active");
      const view = link.dataset.view;
      ["overview","properties","projects","inquiries"].forEach(v => {
        document.getElementById("view-" + v).style.display = (v === view) ? "block" : "none";
      });
      if(view === "inquiries") renderInquiries();
    });
  });
}

async function renderAll(){
  await Promise.all([renderStats(), renderPropertiesTable(), renderProjectsTable()]);
  renderInquiries();
}

async function renderStats(){
  const [props, projs, inquiries] = await Promise.all([getProperties(), getProjects(), getInquiries().catch(() => [])]);
  const available = props.filter(p => p.status === "Available").length;
  const stats = [
    { num: props.length, lbl: "Total Properties" },
    { num: available, lbl: "Available Now" },
    { num: projs.length, lbl: "Active & Past Projects" },
    { num: inquiries.length, lbl: "Inquiries Received" }
  ];
  document.getElementById("stats-grid").innerHTML = stats.map(s => `
    <div class="card stat-card"><div class="num">${s.num}</div><div class="lbl">${s.lbl}</div></div>`).join("");
}

/* ---------- Properties table ---------- */
async function renderPropertiesTable(){
  const tbody = document.getElementById("properties-tbody");
  const props = await getProperties();
  window._adminProperties = props;
  tbody.innerHTML = props.map(p => `
    <tr>
      <td><img src="${p.images[0]}" alt=""></td>
      <td>${p.title}<br><span class="property-ref">${p.ref}</span></td>
      <td>${p.type}</td>
      <td>${p.location}</td>
      <td>${p.priceLabel}</td>
      <td><span class="property-status ${statusClass(p.status)}" style="position:static; display:inline-block;">${p.status}</span></td>
      <td>${p.featured ? "★ Yes" : "No"}</td>
      <td>
        <button class="icon-btn" onclick="editProperty('${p.id}')">Edit</button>
        <button class="icon-btn" onclick="deleteProperty('${p.id}')">Delete</button>
      </td>
    </tr>`).join("") || `<tr><td colspan="8" style="text-align:center; padding:2rem;">No properties yet — click "Add Property" to create your first listing.</td></tr>`;
}

let currentPropertyId = null;
let currentPropertyImages = [];

function renderPropertyImagePreviews(){
  const grid = document.getElementById("p-images-preview");
  grid.innerHTML = currentPropertyImages.map((url, i) => `
    <div class="image-preview-item">
      <img src="${url}" alt="">
      <button type="button" class="remove-img" data-index="${i}" aria-label="Remove image">✕</button>
    </div>`).join("");
  grid.querySelectorAll(".remove-img").forEach(btn => {
    btn.addEventListener("click", async () => {
      const idx = parseInt(btn.dataset.index);
      const [removed] = currentPropertyImages.splice(idx, 1);
      renderPropertyImagePreviews();
      if(removed) deleteStorageImageByUrl(removed);
    });
  });
  const status = document.getElementById("p-images-status");
  status.textContent = `${currentPropertyImages.length} / 10 images`;
}

function initPropertyModal(){
  const modal = document.getElementById("property-modal");
  const form = document.getElementById("property-form");
  const fileInput = document.getElementById("p-images-input");
  document.getElementById("btn-add-property").addEventListener("click", () => openPropertyModal(null));
  document.getElementById("property-modal-cancel").addEventListener("click", () => modal.classList.remove("open"));

  fileInput.addEventListener("change", async () => {
    const files = Array.from(fileInput.files || []);
    fileInput.value = ""; // allow re-selecting the same file later
    const room = 10 - currentPropertyImages.length;
    if(room <= 0){ alert("Maximum of 10 images per property."); return; }
    const toUpload = files.slice(0, room);
    if(files.length > room) alert(`Only ${room} more image(s) can be added (10 max). The rest were skipped.`);

    const status = document.getElementById("p-images-status");
    for(const file of toUpload){
      status.textContent = `Uploading ${file.name}…`;
      try{
        const url = await uploadImageFile(currentPropertyId, file);
        currentPropertyImages.push(url);
        renderPropertyImagePreviews();
      }catch(err){
        alert(`Could not upload ${file.name}: ` + (err.message || err));
      }
    }
    renderPropertyImagePreviews();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if(currentPropertyImages.length === 0){
      alert("Please add at least one photo before saving.");
      return;
    }
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true; submitBtn.textContent = "Saving…";
    try{
      const existingId = document.getElementById("p-id").value;
      const id = currentPropertyId;
      const existing = existingId ? (window._adminProperties || []).find(p => p.id === existingId) : null;
      const record = {
        id,
        ref: existing ? existing.ref : "REF-" + id.toUpperCase(),
        title: document.getElementById("p-title").value,
        type: document.getElementById("p-type").value,
        purpose: document.getElementById("p-purpose").value,
        location: document.getElementById("p-location").value,
        price: parseFloat(document.getElementById("p-price").value) || 0,
        priceLabel: document.getElementById("p-priceLabel").value,
        size: document.getElementById("p-size").value,
        bedrooms: document.getElementById("p-bedrooms").value ? parseInt(document.getElementById("p-bedrooms").value) : null,
        bathrooms: document.getElementById("p-bathrooms").value ? parseInt(document.getElementById("p-bathrooms").value) : null,
        status: document.getElementById("p-status").value,
        featured: document.getElementById("p-featured").value === "true",
        desc: document.getElementById("p-desc").value,
        images: currentPropertyImages,
        features: existing ? existing.features : [],
        docs: existing ? existing.docs : []
      };
      await saveProperty(record);
      modal.classList.remove("open");
      await renderAll();
    }catch(err){
      alert("Could not save this property: " + (err.message || err));
    }finally{
      submitBtn.disabled = false; submitBtn.textContent = "Save Property";
    }
  });
}
function openPropertyModal(id){
  const modal = document.getElementById("property-modal");
  const props = window._adminProperties || [];
  const p = props.find(x => x.id === id);
  currentPropertyId = p ? p.id : ("ak-" + Math.random().toString(36).slice(2,7));
  currentPropertyImages = p ? [...p.images] : [];
  document.getElementById("property-modal-title").textContent = p ? "Edit Property" : "Add Property";
  document.getElementById("p-id").value = p ? p.id : "";
  document.getElementById("p-title").value = p ? p.title : "";
  document.getElementById("p-type").value = p ? p.type : "Land";
  document.getElementById("p-purpose").value = p ? p.purpose : "Sale";
  document.getElementById("p-location").value = p ? p.location : "";
  document.getElementById("p-price").value = p ? p.price : "";
  document.getElementById("p-priceLabel").value = p ? p.priceLabel : "";
  document.getElementById("p-size").value = p ? p.size : "";
  document.getElementById("p-bedrooms").value = p && p.bedrooms ? p.bedrooms : "";
  document.getElementById("p-bathrooms").value = p && p.bathrooms ? p.bathrooms : "";
  document.getElementById("p-status").value = p ? p.status : "Available";
  document.getElementById("p-featured").value = p ? String(!!p.featured) : "false";
  document.getElementById("p-desc").value = p ? p.desc : "";
  renderPropertyImagePreviews();
  modal.classList.add("open");
}
function editProperty(id){ openPropertyModal(id); }
async function deleteProperty(id){
  if(!confirm("Delete this property? This cannot be undone.")) return;
  try{
    await deletePropertyRemote(id);
    await renderAll();
  }catch(err){
    alert("Could not delete this property: " + (err.message || err));
  }
}

/* ---------- Projects table ---------- */
async function renderProjectsTable(){
  const tbody = document.getElementById("projects-tbody");
  const projs = await getProjects();
  window._adminProjects = projs;
  tbody.innerHTML = projs.map(p => `
    <tr>
      <td><img src="${p.image}" alt=""></td>
      <td>${p.name}</td>
      <td>${p.type}</td>
      <td>${p.location}</td>
      <td><span class="project-status ${projectStatusClass(p.status)}" style="position:static; display:inline-block;">${p.status}</span></td>
      <td>
        <button class="icon-btn" onclick="editProject('${p.id}')">Edit</button>
        <button class="icon-btn" onclick="deleteProject('${p.id}')">Delete</button>
      </td>
    </tr>`).join("") || `<tr><td colspan="6" style="text-align:center; padding:2rem;">No projects yet — click "Add Project" to create your first entry.</td></tr>`;
}

let currentProjectId = null;
let currentProjectImage = null;

function renderProjectImagePreview(){
  const grid = document.getElementById("pr-image-preview");
  grid.innerHTML = currentProjectImage ? `
    <div class="image-preview-item">
      <img src="${currentProjectImage}" alt="">
      <button type="button" class="remove-img" id="pr-image-remove" aria-label="Remove image">✕</button>
    </div>` : "";
  const removeBtn = document.getElementById("pr-image-remove");
  if(removeBtn){
    removeBtn.addEventListener("click", () => {
      const removed = currentProjectImage;
      currentProjectImage = null;
      renderProjectImagePreview();
      if(removed) deleteStorageImageByUrl(removed);
    });
  }
}

function initProjectModal(){
  const modal = document.getElementById("project-modal");
  const form = document.getElementById("project-form");
  const fileInput = document.getElementById("pr-image-input");
  document.getElementById("btn-add-project").addEventListener("click", () => openProjectModal(null));
  document.getElementById("project-modal-cancel").addEventListener("click", () => modal.classList.remove("open"));

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files && fileInput.files[0];
    fileInput.value = "";
    if(!file) return;
    try{
      const url = await uploadImageFile(currentProjectId, file);
      if(currentProjectImage) deleteStorageImageByUrl(currentProjectImage);
      currentProjectImage = url;
      renderProjectImagePreview();
    }catch(err){
      alert("Could not upload image: " + (err.message || err));
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if(!currentProjectImage){
      alert("Please add a photo before saving.");
      return;
    }
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.disabled = true; submitBtn.textContent = "Saving…";
    try{
      const id = currentProjectId;
      const record = {
        id,
        name: document.getElementById("pr-name").value,
        type: document.getElementById("pr-type").value,
        location: document.getElementById("pr-location").value,
        status: document.getElementById("pr-status").value,
        image: currentProjectImage,
        desc: document.getElementById("pr-desc").value
      };
      await saveProject(record);
      modal.classList.remove("open");
      await renderAll();
    }catch(err){
      alert("Could not save this project: " + (err.message || err));
    }finally{
      submitBtn.disabled = false; submitBtn.textContent = "Save Project";
    }
  });
}
function openProjectModal(id){
  const modal = document.getElementById("project-modal");
  const projs = window._adminProjects || [];
  const p = projs.find(x => x.id === id);
  currentProjectId = p ? p.id : ("pr-" + Math.random().toString(36).slice(2,7));
  currentProjectImage = p ? p.image : null;
  document.getElementById("project-modal-title").textContent = p ? "Edit Project" : "Add Project";
  document.getElementById("pr-id").value = p ? p.id : "";
  document.getElementById("pr-name").value = p ? p.name : "";
  document.getElementById("pr-type").value = p ? p.type : "";
  document.getElementById("pr-location").value = p ? p.location : "";
  document.getElementById("pr-status").value = p ? p.status : "Ongoing";
  document.getElementById("pr-desc").value = p ? p.desc : "";
  renderProjectImagePreview();
  modal.classList.add("open");
}
function editProject(id){ openProjectModal(id); }
async function deleteProject(id){
  if(!confirm("Delete this project? This cannot be undone.")) return;
  try{
    await deleteProjectRemote(id);
    await renderAll();
  }catch(err){
    alert("Could not delete this project: " + (err.message || err));
  }
}

/* ---------- Inquiries ---------- */
async function renderInquiries(){
  const tbody = document.getElementById("inquiries-tbody");
  if(!tbody) return;
  try{
    const list = await getInquiries();
    tbody.innerHTML = list.map(i => `
      <tr>
        <td>${new Date(i.created_at).toLocaleDateString()}</td>
        <td>${i.full_name || ""}</td>
        <td>${i.phone || ""}</td>
        <td>${i.property_interest || ""}</td>
        <td>${i.message || ""}</td>
      </tr>`).join("") || `<tr><td colspan="5" style="text-align:center; padding:2rem;">No inquiries submitted yet.</td></tr>`;
  }catch(err){
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:2rem;">Could not load inquiries: ${err.message || err}</td></tr>`;
  }
}
