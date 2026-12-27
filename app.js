const plan = [
  { title: "Java fundamentals", desc: "Build confidence in Java and practice core coding patterns.", tasks: [
    "Review OOP, SOLID, interfaces and abstract classes",
    "Explain collections, HashMap, equals and hashCode",
    "Practice streams, lambdas and Optional",
    "Review exceptions and custom exceptions",
    "Study threads, synchronization and ExecutorService",
    "Explain JVM memory and garbage collection",
    "Solve 15–20 array, string, hashing and two pointer problems",
    "Review mistakes and explain three solutions aloud"
  ]},
  { title: "Spring Boot", desc: "Build a secure REST API and explain the Spring request lifecycle.", tasks: [
    "Review dependency injection and Spring architecture",
    "Build controllers, services and repositories",
    "Practice JPA relationships and Hibernate mappings",
    "Add DTOs, validation and global exception handling",
    "Review Spring Security, OAuth and JWT",
    "Write JUnit and Mockito tests",
    "Solve linked list, stack, queue and binary search problems",
    "Explain your API design in a mock interview"
  ]},
  { title: "SQL & databases", desc: "Practice queries, indexing and transaction behavior.", tasks: [
    "Practice joins, GROUP BY and HAVING",
    "Write subqueries and common table expressions",
    "Practice window functions",
    "Review indexes and query plans",
    "Explain ACID and transaction isolation",
    "Review normalization and JPA N+1 queries",
    "Solve 20–30 SQL exercises",
    "Practice sliding window, sorting and recursion"
  ]},
  { title: "Angular", desc: "Connect an Angular dashboard to your Spring Boot API.", tasks: [
    "Review components, services and dependency injection",
    "Build reactive forms and validation",
    "Practice RxJS observables and common operators",
    "Compare switchMap, mergeMap and forkJoin",
    "Implement HTTP interceptors and route guards",
    "Review routing and lazy loading",
    "Build a dashboard connected to your API",
    "Prepare your Angular 11 to 20 migration story"
  ]},
  { title: "AWS & DevOps", desc: "Containerize your API and practice explaining deployment automation.", tasks: [
    "Learn Docker images, containers and Dockerfiles",
    "Practice Docker Compose, volumes and networks",
    "Try multi-stage builds for Spring Boot",
    "Review AWS ECS, ECR, EC2 and load balancers",
    "Review Lambda, S3, IAM and CloudWatch",
    "Build a GitHub Actions workflow for build and test",
    "Study deployment secrets and rollback strategies",
    "Prepare your CI/CD story: half a day to under 5 minutes"
  ]},
  { title: "System design", desc: "Practice explaining architecture choices and trade-offs.", tasks: [
    "Compare monoliths and microservices",
    "Review API gateways and load balancing",
    "Study caching with Redis",
    "Review message queues and asynchronous processing",
    "Study database scaling and authentication",
    "Review logging, monitoring and failure handling",
    "Design a URL shortener",
    "Design a notification service or e-commerce backend"
  ]},
  { title: "Interview preparation", desc: "Practice technical interviews and prepare examples from your work.", tasks: [
    "Practice trees, BSTs and heaps",
    "Solve graph problems with BFS and DFS",
    "Practice backtracking and dynamic programming",
    "Prepare stories about APIs and Dynamics 365",
    "Explain OAuth and your mobile LiDAR plugin",
    "Prepare your MCP integration and mentoring stories",
    "Complete a timed coding mock interview",
    "Review weak topics and repeat missed problems"
  ]},
  { title: "Applications & mocks", desc: "Tailor applications and use mock feedback to close remaining gaps.", tasks: [
    "Complete a Java and Spring Boot mock interview",
    "Complete a DSA mock interview",
    "Complete a system design mock interview",
    "Tailor your resume to relevant job descriptions",
    "Track applications and follow-up dates",
    "Review interview feedback and revise weak areas",
    "Apply to suitable software engineering roles",
    "Review your portfolio and interview readiness"
  ]}
];
const key = "switchboard-study-v1";
const fresh = () => ({ selected: 0, done: {}, notes: {} });
let state = fresh();
function validate(value) {
  if (!value || typeof value !== "object" || !value.done || !value.notes) throw new Error("Invalid backup");
  const result = fresh();
  result.selected = Number.isInteger(value.selected) && value.selected >= 0 && value.selected < plan.length ? value.selected : 0;
  plan.forEach((week, i) => {
    week.tasks.forEach((_, j) => { if (value.done[i + "-" + j] === true) result.done[i + "-" + j] = true; });
    if (typeof value.notes[i] === "string") result.notes[i] = value.notes[i].slice(0, 50000);
  });
  return result;
}
try { const saved = localStorage.getItem(key); if (saved) state = validate(JSON.parse(saved)); } catch (_) {}
const el = id => document.getElementById(id);
function save() {
  try { localStorage.setItem(key, JSON.stringify(state)); el("saveStatus").textContent = "Progress saved on this device"; }
  catch (_) { el("saveStatus").textContent = "Browser storage unavailable. Export a backup to keep your progress."; }
}
function count(i) { return plan[i].tasks.filter((_, j) => state.done[i + "-" + j]).length; }
function renderStats() {
  const total = plan.reduce((s, w) => s + w.tasks.length, 0);
  const done = plan.reduce((s, _, i) => s + count(i), 0);
  const percent = Math.round(done / total * 100);
  el("percent").textContent = percent + "%";
  el("ring").style.background = "conic-gradient(var(--accent) " + percent + "%, #30434e 0%)";
  el("tasksStat").textContent = done + " / " + total;
  el("weeksStat").textContent = plan.filter((w, i) => count(i) === w.tasks.length).length + " / " + plan.length;
  const focus = plan.findIndex((w, i) => count(i) < w.tasks.length);
  el("focusStat").textContent = focus < 0 ? "Complete" : "Week " + (focus + 1);
  el("weekCount").textContent = count(state.selected) + " / " + plan[state.selected].tasks.length + " tasks";
  el("filterCount").textContent = count(state.selected) + " completed";
  el("weekBar").style.width = (100 * count(state.selected) / plan[state.selected].tasks.length) + "%";
}
function renderWeeks() {
  el("weeks").replaceChildren();
  plan.forEach((week, i) => {
    const btn = document.createElement("button");
    btn.className = "week" + (state.selected === i ? " active" : "");
    btn.setAttribute("aria-current", state.selected === i ? "step" : "false");
    btn.innerHTML = '<span class="num">' + String(i + 1).padStart(2, "0") + '</span><span class="weektext"><b></b><small></small><div class="mini"><i></i></div></span>';
    btn.querySelector("b").textContent = week.title;
    btn.querySelector("small").textContent = count(i) + " of " + week.tasks.length + " tasks";
    btn.querySelector("i").style.width = (100 * count(i) / week.tasks.length) + "%";
    btn.onclick = () => select(i);
    el("weeks").append(btn);
  });
}
function select(i) {
  state.selected = Math.max(0, Math.min(plan.length - 1, i));
  save(); render();
}
function render() {
  const i = state.selected, week = plan[i];
  el("weekLabel").textContent = "WEEK " + (i + 1) + " OF " + plan.length;
  el("weekTitle").textContent = week.title;
  el("weekDesc").textContent = week.desc;
  el("notes").value = state.notes[i] || "";
  el("prev").disabled = i === 0;
  el("next").disabled = i === plan.length - 1;
  el("resources").replaceChildren();
  studyResources[i].forEach(resource => {
    const link = document.createElement("a");
    link.className = "resource";
    link.href = resource.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    const title = document.createElement("strong");
    title.textContent = resource.name + " ↗";
    const detail = document.createElement("span");
    detail.textContent = resource.tip;
    link.append(title, detail);
    el("resources").append(link);
  });
  el("checklist").replaceChildren();
  week.tasks.forEach((task, j) => {
    const id = i + "-" + j;
    const label = document.createElement("label");
    label.className = "task" + (state.done[id] ? " done" : "");
    const box = document.createElement("input"); box.type = "checkbox"; box.checked = !!state.done[id];
    const span = document.createElement("span"); span.textContent = task;
    box.onchange = () => {
      state.done[id] = box.checked; label.classList.toggle("done", box.checked);
      save(); renderStats(); renderWeeks();
    };
    label.append(box, span); el("checklist").append(label);
  });
  renderStats(); renderWeeks();
}
el("notes").oninput = () => { state.notes[state.selected] = el("notes").value; save(); };
el("prev").onclick = () => select(state.selected - 1);
el("next").onclick = () => select(state.selected + 1);
el("backup").onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
  const a = document.createElement("a"); a.href = url; a.download = "study-progress.json"; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
el("importBtn").onclick = () => el("importFile").click();
el("importFile").onchange = async () => {
  const file = el("importFile").files[0]; if (!file) return;
  try {
    const imported = validate(JSON.parse(await file.text()));
    if (confirm("Replace current progress and notes with this backup?")) { state = imported; save(); render(); }
  } catch (_) { el("saveStatus").textContent = "Could not read that backup. Select a valid progress JSON file."; }
  el("importFile").value = "";
};
render();
