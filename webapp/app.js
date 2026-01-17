const storageKey = "abfrage-list";

const form = document.getElementById("query-form");
const queryList = document.getElementById("query-list");
const summary = document.getElementById("summary");
const searchInput = document.getElementById("search");
const statusFilter = document.getElementById("status-filter");
const seedButton = document.getElementById("seed-demo");
const template = document.getElementById("query-template");

const state = {
  queries: loadQueries(),
};

function loadQueries() {
  try {
    const data = localStorage.getItem(storageKey);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Konnte Daten nicht laden", error);
    return [];
  }
}

function saveQueries() {
  localStorage.setItem(storageKey, JSON.stringify(state.queries));
}

function formatDue(dateValue) {
  if (!dateValue) return "Kein Datum";
  const date = new Date(dateValue);
  return date.toLocaleDateString("de-DE");
}

function addQuery(data) {
  const newQuery = {
    id: crypto.randomUUID(),
    title: data.title.trim(),
    category: data.category.trim() || "Allgemein",
    priority: data.priority,
    due: data.due,
    notes: data.notes.trim() || "Keine Beschreibung hinterlegt.",
    status: "offen",
    createdAt: new Date().toISOString(),
  };

  state.queries.unshift(newQuery);
  saveQueries();
  render();
}

function updateStatus(id, status) {
  const item = state.queries.find((query) => query.id === id);
  if (!item) return;
  item.status = status;
  saveQueries();
  render();
}

function removeQuery(id) {
  state.queries = state.queries.filter((query) => query.id !== id);
  saveQueries();
  render();
}

function applyFilters() {
  const term = searchInput.value.toLowerCase();
  const statusValue = statusFilter.value;

  return state.queries.filter((query) => {
    const matchesTerm =
      query.title.toLowerCase().includes(term) ||
      query.category.toLowerCase().includes(term);
    const matchesStatus =
      statusValue === "alle" || query.status === statusValue;

    return matchesTerm && matchesStatus;
  });
}

function updateSummary() {
  const openCount = state.queries.filter(
    (query) => query.status !== "erledigt"
  ).length;
  summary.textContent = `${openCount} offene Abfragen`;
}

function renderEmptyState() {
  queryList.innerHTML =
    "<p class=\"muted\">Noch keine Abfragen. Lege deine erste Anfrage an.</p>";
}

function render() {
  updateSummary();
  const filtered = applyFilters();
  queryList.innerHTML = "";

  if (!filtered.length) {
    renderEmptyState();
    return;
  }

  filtered.forEach((query) => {
    const node = template.content.cloneNode(true);
    const article = node.querySelector(".query");
    const title = node.querySelector(".query__title");
    const meta = node.querySelector(".query__meta");
    const notes = node.querySelector(".query__notes");
    const badge = node.querySelector(".badge");
    const status = node.querySelector(".status");
    const deleteButton = node.querySelector(".delete");

    title.textContent = query.title;
    meta.textContent = `${query.category} • Fällig: ${formatDue(query.due)}`;
    notes.textContent = query.notes;
    badge.textContent = query.priority;
    badge.classList.add(query.priority);
    status.value = query.status;

    status.addEventListener("change", (event) =>
      updateStatus(query.id, event.target.value)
    );
    deleteButton.addEventListener("click", () => removeQuery(query.id));

    article.dataset.status = query.status;
    queryList.append(article);
  });
}

function seedDemo() {
  state.queries = [
    {
      id: crypto.randomUUID(),
      title: "Monatsreport Sales",
      category: "Vertrieb",
      priority: "hoch",
      due: new Date().toISOString().slice(0, 10),
      notes: "Daten aus dem CRM exportieren und zusammenführen.",
      status: "offen",
      createdAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      title: "Kundenumfrage Q4",
      category: "Marketing",
      priority: "mittel",
      due: "",
      notes: "Abfrage vorbereiten, Fragen priorisieren.",
      status: "in-arbeit",
      createdAt: new Date().toISOString(),
    },
    {
      id: crypto.randomUUID(),
      title: "Support-Tickets Auswertung",
      category: "Service",
      priority: "niedrig",
      due: "",
      notes: "Welche Themen treten am häufigsten auf?",
      status: "erledigt",
      createdAt: new Date().toISOString(),
    },
  ];
  saveQueries();
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  addQuery({
    title: data.get("title") ?? "",
    category: data.get("category") ?? "",
    priority: data.get("priority") ?? "mittel",
    due: data.get("due") ?? "",
    notes: data.get("notes") ?? "",
  });
  form.reset();
});

[searchInput, statusFilter].forEach((control) =>
  control.addEventListener("input", render)
);

seedButton.addEventListener("click", seedDemo);

render();
