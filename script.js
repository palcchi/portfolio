const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const STORAGE_KEY = "palcchi-portfolio-projects-v1";
const PROFILE_KEY = "palcchi-portfolio-profile-v1";
// Front-end prototype only. This PIN is visible in source; it is not secure authentication.
const ADMIN_PIN = "change-this-pin";
const basketArtwork = new Map([
  ["unwritten", "assets/bread.webp"],
  ["passflow", "assets/cheese.webp"],
  ["kiiro", "assets/beef.webp"],
  ["fishform", "assets/fish.webp"],
]);
const defaultProjects = [
  {
    id: "unwritten", title: "Unwritten Studio", category: "Product",
    description: "A design and motion workspace for creating interfaces and animating them in the same editor. Unwritten Studio is the working title.",
    tags: ["Design tools", "Motion"],
  },
  {
    id: "passflow", title: "PassFlow", category: "Product",
    description: "An event ticketing platform for claiming tickets and checking in with a QR code.",
    link: "https://passflow.my.id", tags: ["Event ticketing", "QR check-in"],
  },
  {
    id: "kiiro", title: "Kiiro", category: "Motion & Graphics",
    description: "My video edits, motion graphics, and graphic design. Find the edits on YouTube and more visual work on Instagram.",
    link: "https://www.youtube.com/@kiiroffu", tags: ["Video editing", "Motion graphics", "Graphic design"],
  },
  {
    id: "fishform", title: "Fishform", category: "Product",
    description: "A web app for creating and sharing surveys.",
    tags: ["Surveys", "Web app"],
  },
];
const defaultProfile = {
  intro: "I build products for the web and make video edits, motion graphics, and graphic design as Kiiro.",
  email: "",
  availability: "",
};
let projects = loadProjects();
let profile = loadProfile();
let activeFilter = "All";
let searchTerm = "";
let toastTimer;

function loadProjects(){try{const saved=localStorage.getItem(STORAGE_KEY);if(saved){const parsed=JSON.parse(saved);if(Array.isArray(parsed))return parsed;}}catch(e){console.warn("Could not read saved projects",e)}return structuredClone(defaultProjects)}
function loadProfile(){try{return {...defaultProfile,...JSON.parse(localStorage.getItem(PROFILE_KEY)||"{}")}}catch(e){return {...defaultProfile}}}
function persistProjects(){localStorage.setItem(STORAGE_KEY,JSON.stringify(projects))}
function persistProfile(){localStorage.setItem(PROFILE_KEY,JSON.stringify(profile))}
function escapeHTML(value=""){return String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]))}
function safeURL(value){try{const url=new URL(value);return ["http:","https:"].includes(url.protocol)?url.href:""}catch{return ""}}
function placeholderCover(title,category){const palettes={Product:["#d8caff","#3d315d"],"UI/UX":["#c8dfb9","#344832"],Experiments:["#ffc2a8","#7c382b"]};const [bg,fg]=palettes[category]||palettes.Product;const label=escapeHTML(title.slice(0,22));return "data:image/svg+xml;charset=UTF-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="'+bg+'"/><circle cx="590" cy="160" r="160" fill="'+fg+'" opacity=".12"/><path d="M0 470 280 250l180 150 170-220 170 100v320H0Z" fill="'+fg+'" opacity=".15"/><text x="54" y="490" fill="'+fg+'" font-family="Arial,sans-serif" font-size="48" font-weight="700">'+label+'</text><text x="56" y="535" fill="'+fg+'" opacity=".7" font-family="Arial,sans-serif" font-size="17" letter-spacing="4">'+escapeHTML(category.toUpperCase())+'</text></svg>')}
function projectImage(project) {
  return safeURL(project.image) || basketArtwork.get(project.id) || placeholderCover(project.title, project.category || "Product");
}

function buildProjectCard(project) {
  const card = document.createElement("article");
  card.className = "project-card";
  const button = document.createElement("button");
  button.className = "project-open";
  button.type = "button";
  button.addEventListener("click", () => openProject(project));

  const cover = document.createElement("img");
  cover.src = projectImage(project);
  cover.alt = "";
  cover.loading = "lazy";
  cover.addEventListener("error", () => {
    cover.src = placeholderCover(project.title, project.category || "Product");
  }, { once: true });

  const name = document.createElement("h3");
  name.textContent = project.title;
  const category = document.createElement("span");
  category.textContent = project.category || "Project";
  button.append(cover, name, category);
  card.append(button);
  return card;
}

function renderProjects() {
  const query = searchTerm.trim().toLowerCase();
  const filtered = projects.filter(project =>
    (activeFilter === "All" || project.category === activeFilter) &&
    [project.title, project.description, project.category, project.tags].flat().join(" ").toLowerCase().includes(query)
  );
  $("#projectCount").textContent = String(projects.length).padStart(2, "0");
  $("#resultsLabel").textContent = query || activeFilter !== "All"
    ? filtered.length + (filtered.length === 1 ? " project" : " projects")
    : "";
  $("#projectGrid").replaceChildren(...filtered.map(buildProjectCard));
  $("#emptyState").hidden = filtered.length > 0;
  $("#projectGrid").hidden = filtered.length === 0;

  $$("[data-basket-project]").forEach(button => {
    const project = projects.find(item => item.id === button.dataset.basketProject);
    button.hidden = !project;
    if (project) $("span", button).textContent = project.title;
  });
}

const basketDialog = $("#basketDialog");
const basketDialogContent = $("#basketDialogContent");

function openProject(project) {
  const title = document.createElement("h2");
  title.id = "basketDialogTitle";
  title.textContent = project.title;

  const description = document.createElement("p");
  description.textContent = project.description || "";
  const tags = document.createElement("p");
  tags.className = "basket-availability";
  tags.textContent = (Array.isArray(project.tags) ? project.tags : []).join(" · ");

  const links = document.createElement("div");
  links.className = "basket-dialog-links";
  const destination = safeURL(project.link);
  if (destination) {
    const link = document.createElement("a");
    link.href = destination;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = project.id === "kiiro" ? "YouTube ↗" : "Open project ↗";
    links.append(link);
  }
  if (project.id === "kiiro") {
    const instagram = document.createElement("a");
    instagram.href = "https://www.instagram.com/ft.kiiro/";
    instagram.target = "_blank";
    instagram.rel = "noopener noreferrer";
    instagram.textContent = "Instagram ↗";
    links.append(instagram);
  }
  basketDialogContent.replaceChildren(title, description);
  if (tags.textContent) basketDialogContent.append(tags);
  if (links.childElementCount) basketDialogContent.append(links);
  basketDialog.showModal();
}

function openAbout() {
  const content = $("#basketAbout").content.cloneNode(true);
  $("[data-profile-intro]", content).textContent = profile.intro || defaultProfile.intro;
  const availability = $("[data-profile-availability]", content);
  availability.textContent = profile.availability;
  availability.hidden = !profile.availability;
  if (profile.email && profile.email !== "hello@example.com") {
    const email = $("[data-profile-email]", content);
    email.href = "mailto:" + profile.email;
    email.hidden = false;
  }
  basketDialogContent.replaceChildren(content);
  basketDialog.showModal();
}

$$("[data-basket-project]").forEach(button => button.addEventListener("click", () => {
  const project = projects.find(item => item.id === button.dataset.basketProject);
  if (project) openProject(project);
}));
$$("[data-about]").forEach(button => button.addEventListener("click", openAbout));
basketDialog.addEventListener("click", event => {
  if (event.target === basketDialog) basketDialog.close();
});

function renderAdminList(){
 $("#adminProjectList").innerHTML=projects.map(p=>'<div class="admin-project-row"><img class="admin-thumb" src="'+projectImage(p)+'" alt="" onerror="this.style.visibility=\'hidden\'"><div class="admin-project-row-copy"><strong>'+escapeHTML(p.title)+'</strong><span>'+escapeHTML(p.category)+(p.featured?" · Featured":"")+'</span></div><div class="row-actions"><button class="small-action" data-edit="'+escapeHTML(p.id)+'" type="button">Edit</button><button class="small-action delete" data-delete="'+escapeHTML(p.id)+'" type="button">Delete</button></div></div>').join("")||'<p>No projects yet. Add your first one.</p>';
}
function showToast(message){const toast=$("#toast");toast.textContent=message;toast.classList.add("visible");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("visible"),2600)}
function openAdmin(){ $("#adminModal").hidden=false;document.body.style.overflow="hidden";$("#adminPin").focus()}
function closeAdmin(){ $("#adminModal").hidden=true;document.body.style.overflow=""; }
function unlockAdmin(){ $("#adminLogin").hidden=true;$("#adminWorkspace").hidden=false;renderAdminList();fillProfileForm(); }
function lockAdmin(){ $("#adminLogin").hidden=false;$("#adminWorkspace").hidden=true;$("#adminPin").value="";$("#loginError").textContent=""; }
function resetProjectForm(){ $("#projectForm").reset();$("#editId").value="";$("#projectFormTitle").textContent="New project";$("#projectSaveNotice").textContent="";$("#projectForm").hidden=true; }
function editProject(id){const p=projects.find(item=>item.id===id);if(!p)return;$("#editId").value=p.id;$("#projectTitle").value=p.title;$("#projectCategory").value=p.category;$("#projectDescription").value=p.description;$("#projectImage").value=p.image||"";$("#projectLink").value=p.link||"";$("#projectTags").value=(p.tags||[]).join(", ");$("#projectFeatured").checked=!!p.featured;$("#projectFormTitle").textContent="Edit project";$("#projectForm").hidden=false;$("#projectForm").scrollIntoView({behavior:"smooth",block:"start"});$("#projectTitle").focus();}
function exportBackup(){const payload={version:1,exportedAt:new Date().toISOString(),projects,profile};const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="palcchi-portfolio-backup.json";a.click();URL.revokeObjectURL(url);showToast("Portfolio backup exported")}
function fillProfileForm(){$("#profileIntro").value=profile.intro;$("#profileEmail").value=profile.email;$("#profileAvailability").value=profile.availability}
$("#year").textContent=new Date().getFullYear();
$("#searchInput").addEventListener("input",event=>{searchTerm=event.target.value;renderProjects()});
function selectFilter(filter) {
  activeFilter = filter;
  $$(".filter-chip").forEach(chip => {
    const selected = chip.dataset.filter === filter;
    chip.classList.toggle("selected", selected);
    chip.setAttribute("aria-pressed", String(selected));
  });
  renderProjects();
}

$("#filters").addEventListener("click", event => {
  const button = event.target.closest("[data-filter]");
  if (button) selectFilter(button.dataset.filter);
});
$("#resetFilters").addEventListener("click", () => {
  searchTerm = "";
  $("#searchInput").value = "";
  selectFilter("All");
});
$("#openAdmin").addEventListener("click",openAdmin);$("#closeAdmin").addEventListener("click",closeAdmin);$("#adminModal").addEventListener("click",event=>{if(event.target===$("#adminModal"))closeAdmin()});document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!$("#adminModal").hidden)closeAdmin()});
$("#loginForm").addEventListener("submit",event=>{event.preventDefault();if($("#adminPin").value===ADMIN_PIN){unlockAdmin()}else{$("#loginError").textContent="That PIN doesn't match. Try again."}});
$("#lockAdmin").addEventListener("click",lockAdmin);
$("#newProject").addEventListener("click",()=>{resetProjectForm();$("#projectForm").hidden=false;$("#projectForm").scrollIntoView({behavior:"smooth",block:"start"});$("#projectTitle").focus()});
$("#cancelEdit").addEventListener("click",resetProjectForm);
$("#adminProjectList").addEventListener("click",event=>{const edit=event.target.closest("[data-edit]");const del=event.target.closest("[data-delete]");if(edit)editProject(edit.dataset.edit);if(del){const project=projects.find(p=>p.id===del.dataset.delete);if(project&&confirm('Delete "'+project.title+'"?')){projects=projects.filter(p=>p.id!==del.dataset.delete);persistProjects();renderAdminList();renderProjects();resetProjectForm();showToast("Project deleted")}}});
$("#projectForm").addEventListener("submit",event=>{event.preventDefault();const existingId=$("#editId").value;const old=projects.find(p=>p.id===existingId);const title=$("#projectTitle").value.trim();const project={id:existingId||("project-"+Date.now()),title,category:$("#projectCategory").value,description:$("#projectDescription").value.trim(),image:$("#projectImage").value.trim(),link:$("#projectLink").value.trim(),tags:$("#projectTags").value.split(",").map(tag=>tag.trim()).filter(Boolean).slice(0,8),featured:$("#projectFeatured").checked,year:old?.year||String(new Date().getFullYear())};if(project.image&&!safeURL(project.image)){showToast("Please enter a valid public image URL");return}if(project.link&&!safeURL(project.link)){showToast("Please enter a valid project URL");return}if(old)projects=projects.map(p=>p.id===existingId?project:p);else projects.unshift(project);try{persistProjects();renderAdminList();renderProjects();resetProjectForm();showToast(old?"Project updated":"Project added")}catch(error){$("#projectSaveNotice").textContent="Could not save. Browser storage may be full."}});
$("#exportData").addEventListener("click",exportBackup);$("#downloadBackup").addEventListener("click",exportBackup);
$("#importBackup").addEventListener("change",async event=>{const file=event.target.files[0];if(!file)return;try{const parsed=JSON.parse(await file.text());const imported=Array.isArray(parsed)?parsed:parsed.projects;if(!Array.isArray(imported)||!imported.every(p=>p&&typeof p.title==="string"&&typeof p.id==="string"))throw new Error("Invalid project backup");if(!confirm("Replace the current project list with "+imported.length+" projects from this backup?"))return;projects=imported;persistProjects();if(parsed.profile&&typeof parsed.profile==="object"){profile={...defaultProfile,...parsed.profile};persistProfile();fillProfileForm()}renderAdminList();renderProjects();showToast("Backup imported")}catch(error){showToast("That backup file isn't valid")}finally{event.target.value=""}});
$("#profileForm").addEventListener("submit",event=>{event.preventDefault();profile={intro:$("#profileIntro").value.trim(),email:$("#profileEmail").value.trim(),availability:$("#profileAvailability").value.trim()};try{persistProfile();$("#profileSaveNotice").textContent="Profile saved in this browser.";showToast("Profile updated")}catch(error){$("#profileSaveNotice").textContent="Could not save profile."}});
$$(".admin-tab").forEach(button=>button.addEventListener("click",()=>{$$(".admin-tab").forEach(tab=>tab.classList.toggle("active",tab===button));$$(".admin-tab-content").forEach(content=>content.hidden=content.id!==button.dataset.tab)}));
renderProjects();
