const projects = {
  unwritten: {
    title: "Unwritten Studio",
    type: "Creative software",
    description: "A workspace for designing and animating in the same canvas.",
    url: "/studycase/unwritten-studio",
    views: [
      { label: "Editor", file: "unwritten-editor", alt: "Sora component project in the Unwritten Studio editor" },
      { label: "Workspace", file: "unwritten-home", alt: "Unwritten Studio project workspace" },
    ],
  },
  passflow: {
    title: "PassFlow",
    type: "Event platform",
    description: "Registration, digital passes, and QR check-in for events.",
    url: "/studycase/passflow",
    views: [
      { label: "Homepage", file: "passflow-home", alt: "PassFlow homepage with a fan of colourful event passes" },
      { label: "Organizer", file: "passflow-organizer", alt: "PassFlow’s registration and check-in page for organizers" },
    ],
  },
  atlas: {
    title: "Atlas",
    type: "Industrial design",
    description: "A handheld device with a physical scroll wheel, animated screen, and rotating camera.",
    url: "/studycase/atlas",
    views: [
      { label: "3D render", file: "atlas-render", alt: "Front and rear 3D renders of the Atlas device" },
      { label: "Design board", file: "atlas-board", alt: "Atlas original orthographic design board from Figma" },
    ],
  },
  fishform: {
    title: "Fishform",
    type: "Survey tool",
    description: "A survey experience that moves through one question at a time.",
    url: "/studycase/fishform",
    views: [
      { label: "Start", file: "fishform-home", alt: "Fishform survey homepage" },
      { label: "Question", file: "fishform-question", alt: "Fishform question and response options" },
    ],
  },
};

const tabs = [...document.querySelectorAll("[data-project]")];
const viewButtons = [...document.querySelectorAll("[data-view]")];
const panel = document.querySelector("#project-panel");
const projectTitle = document.querySelector("#project-title");
const media = document.querySelector("#project-image");
const description = document.querySelector("#project-description");
const projectType = document.querySelector("#project-type");
const projectLink = document.querySelector(".project-link");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let activeProject = "unwritten";
let activeView = 0;

function changeView(index) {
  const view = projects[activeProject].views[index];
  if (activeView === index && media.getAttribute("src") === "/assets/showcase/" + view.file + ".webp") return;
  activeView = index;
  media.src = "/assets/showcase/" + view.file + ".webp";
  media.alt = view.alt;
  viewButtons.forEach((button, position) => button.setAttribute("aria-pressed", String(index === position)));
}

function changeTitle(title) {
  projectTitle.setAttribute("aria-label", title);
  if (reduceMotion.matches) {
    projectTitle.textContent = title;
    return;
  }
  const previous = projectTitle.getAttribute("data-title") || projectTitle.textContent;
  projectTitle.setAttribute("data-title", title);
  projectTitle.replaceChildren();
  for (const [index, word] of title.split(" ").entries()) {
    const chunk = document.createElement("span");
    chunk.className = "type-word";
    chunk.setAttribute("aria-hidden", "true");
    for (const [letterIndex, glyph] of [...word].entries()) {
      const letter = document.createElement("span");
      letter.textContent = glyph;
      letter.style.setProperty("--type-delay", (index * 24 + letterIndex * 15) + "ms");
      chunk.append(letter);
    }
    if (index > 0) projectTitle.append(" ");
    projectTitle.append(chunk);
  }
  if (previous !== title) projectTitle.animate([
    { fontVariationSettings: '"wght" 400', letterSpacing: "-.035em" },
    { fontVariationSettings: '"wght" 700', letterSpacing: "-.07em" },
  ], { duration: 460, easing: "cubic-bezier(.18,.72,.25,1)" });
}

function selectProject(tab) {
  if (activeProject === tab.dataset.project) return;
  activeProject = tab.dataset.project;
  const project = projects[activeProject];
  tabs.forEach(button => {
    button.setAttribute("aria-selected", String(button === tab));
    button.tabIndex = button === tab ? 0 : -1;
  });
  panel.setAttribute("aria-labelledby", tab.id);
  projectType.textContent = project.type;
  description.textContent = project.description;
  projectLink.href = project.url;
  projectLink.firstChild.textContent = activeProject === "atlas" ? "Explore Atlas " : "Project details ";
  changeTitle(project.title);
  viewButtons.forEach((button, index) => { button.textContent = project.views[index].label; });
  changeView(0);
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectProject(tab));
  tab.addEventListener("keydown", event => {
    const destinations = { ArrowDown: (index + 1) % tabs.length, ArrowUp: (index + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const next = tabs[destinations[event.key]];
    selectProject(next);
    next.focus();
  });
});
viewButtons.forEach((button, index) => button.addEventListener("click", () => changeView(index)));
