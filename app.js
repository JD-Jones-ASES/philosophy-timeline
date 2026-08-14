import {
  works,
  eras,
  questions,
  traditions,
  encounters,
  paths,
  stats,
  formatYear,
  eraForYear,
  authorNames,
  peopleForWork,
  worksForPerson,
  worksForQuestion,
  worksForTradition,
  worksForEra,
  termsForWork,
  termsForPerson,
  relatedWorks,
  contemporaries,
  filterWorks,
  searchWorks,
  searchPeople,
  groupPeopleByLetter,
  searchTerms,
  atlasCounts,
  dailyWork,
  randomWork,
  neighborWorks,
  suggestions,
  getWork,
  getPerson,
  getTerm,
  getQuestion,
  getTradition,
  getEncounter,
  getPath,
  getRegion
} from "./corpus.js";
import { parseHash, letterId } from "./route.js";

const THEME_KEY = "long-conversation-theme";
const stage = document.getElementById("stage");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const suggestionBox = document.getElementById("search-suggestions");
const themeBtn = document.getElementById("theme-btn");
const themeLabel = document.getElementById("theme-label");

let suggestionIndex = -1;
let lastList = works;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function yearLabel(work) {
  return formatYear(work.year, work.yearNote);
}

function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function href(path, query) {
  const qs = query && Object.keys(query).length
    ? `?${new URLSearchParams(query)}`
    : "";
  return `#/${path}${qs}`.replace("#//", "#/");
}

function applyTheme(theme) {
  const next = theme === "ink" ? "ink" : "parchment";
  document.documentElement.dataset.theme = next;
  themeLabel.textContent = next === "ink" ? "Ink" : "Parchment";
  localStorage.setItem(THEME_KEY, next);
}

function loadTheme() {
  applyTheme(localStorage.getItem(THEME_KEY) || "parchment");
}

function setNav(name) {
  document.querySelectorAll("[data-nav]").forEach((link) => {
    link.setAttribute("aria-current", link.dataset.nav === name ? "page" : "false");
  });
}

function chips(items, hrefFn) {
  return `<div class="chips">${items
    .map((item) => `<a class="chip" href="${hrefFn(item)}">${escapeHtml(item.label || item.term || item.name)}</a>`)
    .join("")}</div>`;
}

function workCard(work, extra = "") {
  return `<a class="work-card" href="#/work/${work.id}">
    <span class="year">${escapeHtml(yearLabel(work))}</span>
    <b>${escapeHtml(work.title)}</b>
    <p>${escapeHtml(authorNames(work))}${extra ? ` · ${escapeHtml(extra)}` : ""}</p>
  </a>`;
}

function personCard(person) {
  return `<a class="person-card" href="#/person/${person.id}">
    <b>${escapeHtml(person.name)}</b>
    <p>${escapeHtml(person.lived)} · ${escapeHtml(person.place)}</p>
  </a>`;
}

function renderHome() {
  setNav("home");
  const snapshot = stats();
  const today = dailyWork();
  const doors = [
    { href: "#/atlas", label: "Atlas", blurb: "Eight questions across eight ages. A cell is a way in." },
    { href: "#/river", label: "River", blurb: "The chronological spine, filterable by era, tradition, and region." },
    { href: "#/questions", label: "Questions", blurb: "The arguments that keep returning, answered from more than one side." },
    { href: "#/encounters", label: "Encounters", blurb: "Paired voices, each seated at full strength. No winner is declared." },
    { href: "#/paths", label: "Paths", blurb: "Guided sittings: a first table, the city, knowing, market and state." },
    { href: "#/lexicon", label: "Lexicon", blurb: "Words the table uses, linked back to the works that made them famous." }
  ];
  stage.innerHTML = `
    <section class="panel">
      <ul class="stats">
        <li><span>Works</span><strong>${snapshot.works}</strong></li>
        <li><span>People</span><strong>${snapshot.people}</strong></li>
        <li><span>Questions</span><strong>${snapshot.questions}</strong></li>
        <li><span>Encounters</span><strong>${snapshot.encounters}</strong></li>
        <li><span>Span</span><strong>${escapeHtml(snapshot.span)}</strong></li>
      </ul>
      <p class="copy">This is a digest of arguments, not a reading room. Philosophy as a long conversation: you can enter in the middle, follow a quarrel, or walk a prepared path.</p>
      <p class="muted">Or begin in a tradition:</p>
      ${chips(traditions, (item) => `#/tradition/${item.id}`)}
    </section>
    <section class="panel">
      <p class="kicker">Today’s seat</p>
      <h2>${escapeHtml(today.title)}</h2>
      <p class="muted">${escapeHtml(authorNames(today))} · ${escapeHtml(yearLabel(today))}</p>
      <p class="claim">${escapeHtml(today.claim)}</p>
      <a class="btn primary" href="#/work/${today.id}">Sit here</a>
      <button type="button" class="btn ghost" id="random-btn">Another chair</button>
    </section>
    <section class="panel">
      <h2>Ways in</h2>
      <div class="choice-grid">
        ${doors.map((door) => `<a class="choice" href="${door.href}">
          <span class="choice-label">Enter</span>
          <span class="choice-title">${door.label}</span>
          <span class="choice-blurb">${door.blurb}</span>
        </a>`).join("")}
      </div>
    </section>
    ${renderAtlasPanel()}
  `;
  document.getElementById("random-btn").addEventListener("click", () => {
    location.hash = `#/work/${randomWork(today.id).id}`;
  });
}

function renderAtlasPanel(linkCells = true) {
  const grid = atlasCounts();
  const head = `<tr><th></th>${eras.map((era) => `<th>${escapeHtml(era.short)}</th>`).join("")}</tr>`;
  const rows = questions.map((question) => {
    const cells = eras.map((era) => {
      const count = grid[era.id][question.id];
      if (!count) return `<td><button class="cell is-empty" type="button" disabled>—</button></td>`;
      const target = linkCells
        ? `href="#/river?era=${era.id}&question=${question.id}"`
        : `href="#/river?era=${era.id}&question=${question.id}"`;
      return `<td><a class="cell" ${target}><strong>${count}</strong><small>${escapeHtml(era.short)}</small></a></td>`;
    }).join("");
    return `<tr><th class="row-label"><a href="#/question/${question.id}">${escapeHtml(question.label)}</a></th>${cells}</tr>`;
  }).join("");
  return `<section class="panel">
    <h2>The atlas</h2>
    <p class="copy">Rows are perennial questions. Columns are ages. A number is how many works in that age take up that question. Click a cell to walk the river there.</p>
    <div class="atlas-wrap">
      <table class="atlas">${head}${rows}</table>
    </div>
  </section>`;
}

function renderAtlas() {
  setNav("atlas");
  stage.innerHTML = `
    <p class="kicker">Map</p>
    <h1>The atlas</h1>
    <p class="lede">The same conversation, cut as a grid. Follow a row to stay with one question. Follow a column to stay in one age.</p>
    ${renderAtlasPanel()}
    <section class="panel">
      <h2>Ages</h2>
      <div class="choice-grid">
        ${eras.map((era) => `<a class="choice" href="#/river?era=${era.id}">
          <span class="choice-label">${era.start < 0 ? `${Math.abs(era.start)} BCE` : era.start}–${era.end}</span>
          <span class="choice-title">${escapeHtml(era.label)}</span>
          <span class="choice-blurb">${escapeHtml(era.blurb)}</span>
        </a>`).join("")}
      </div>
    </section>
  `;
}

function riverFiltersFrom(query) {
  return {
    era: query.era || "",
    question: query.question || "",
    tradition: query.tradition || "",
    region: query.region || "",
    query: query.q || ""
  };
}

function renderRiver(query) {
  setNav("river");
  const filters = riverFiltersFrom(query);
  const list = filterWorks({
    era: filters.era || undefined,
    question: filters.question || undefined,
    tradition: filters.tradition || undefined,
    region: filters.region || undefined,
    query: filters.query || undefined
  });
  lastList = list;
  const select = (name, options, value, label) => `
    <label class="field">
      ${label}
      <select name="${name}">
        <option value="">All</option>
        ${options.map((item) => `<option value="${item.id}" ${item.id === value ? "selected" : ""}>${escapeHtml(item.label)}</option>`).join("")}
      </select>
    </label>`;
  stage.innerHTML = `
    <p class="kicker">Chronology</p>
    <h1>The river</h1>
    <p class="lede">${list.length} work${list.length === 1 ? "" : "s"} in view. Narrow by age, question, tradition, or region — or follow the current from the first fragment to the last essay.</p>
    <section class="panel">
      <form id="river-form" class="toolbar">
        ${select("era", eras, filters.era, "Age")}
        ${select("question", questions, filters.question, "Question")}
        ${select("tradition", traditions, filters.tradition, "Tradition")}
        ${select("region", [
          { id: "mediterranean", label: "Mediterranean" },
          { id: "china", label: "China" },
          { id: "india", label: "India" },
          { id: "islamicate", label: "Islamicate world" },
          { id: "europe", label: "Europe" },
          { id: "atlantic", label: "Atlantic world" },
          { id: "japan", label: "Japan" }
        ], filters.region, "Region")}
        <button class="btn primary" type="submit">Apply</button>
        <a class="btn ghost" href="#/river">Clear</a>
      </form>
    </section>
    <section class="panel">
      ${list.length ? `<div class="river">${list.map((work) => `
        <article class="river-item">
          <span class="year">${escapeHtml(yearLabel(work))}</span>
          ${workCard(work, eraForYear(work.year)?.label || "")}
        </article>`).join("")}</div>` : `<p class="empty">Nothing in this stretch of the river. Widen the filters.</p>`}
    </section>
  `;
  document.getElementById("river-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    const next = {};
    for (const key of ["era", "question", "tradition", "region"]) {
      const value = String(data.get(key) || "");
      if (value) next[key] = value;
    }
    location.hash = href("river", next);
  });
}

function renderWork(id) {
  setNav("river");
  const work = getWork(id);
  if (!work) return renderMissing("That work is not at the table.");
  const authors = peopleForWork(work);
  const era = eraForYear(work.year);
  const qItems = work.questions.map((qid) => getQuestion(qid)).filter(Boolean);
  const tItems = work.traditions.map((tid) => getTradition(tid)).filter(Boolean);
  const region = getRegion(work.region);
  const related = relatedWorks(work);
  const near = contemporaries(work);
  const lexicon = termsForWork(work);
  const neighbors = neighborWorks(work.id, lastList.length ? lastList : works);
  stage.innerHTML = `
    <p class="kicker">${escapeHtml(era?.label || "Work")}</p>
    <h1>${escapeHtml(work.title)}</h1>
    <p class="muted">${authors.map((person) => `<a href="#/person/${person.id}">${escapeHtml(person.name)}</a>`).join(" and ")} · ${escapeHtml(yearLabel(work))}${region ? ` · ${escapeHtml(region.label)}` : ""}</p>
    <section class="panel">
      <p class="claim">${escapeHtml(work.claim)}</p>
      <p class="copy">${escapeHtml(work.summary)}</p>
      <p class="why">${escapeHtml(work.why)}</p>
      ${chips(qItems, (item) => `#/question/${item.id}`)}
      ${chips(tItems, (item) => `#/tradition/${item.id}`)}
      <div class="pager">
        ${neighbors.prev ? `<a class="btn ghost" href="#/work/${neighbors.prev.id}">Previous</a>` : ""}
        ${neighbors.next ? `<a class="btn ghost" href="#/work/${neighbors.next.id}">Next</a>` : ""}
        <a class="btn ghost" href="#/river">Back to the river</a>
      </div>
    </section>
    ${lexicon.length ? `<section class="panel"><h2>In the lexicon</h2><div class="choice-grid">${lexicon.map((term) => `
      <a class="choice" href="#/term/${term.id}">
        <span class="choice-title">${escapeHtml(term.term)}</span>
        <span class="choice-blurb">${escapeHtml(term.definition)}</span>
      </a>`).join("")}</div></section>` : ""}
    ${related.length ? `<section class="panel"><h2>In conversation with</h2><div class="card-grid">${related.map((item) => workCard(item)).join("")}</div></section>` : ""}
    ${near.length ? `<section class="panel"><h2>At the same table</h2><p class="copy">Works within a generation.</p><div class="card-grid">${near.map((item) => workCard(item)).join("")}</div></section>` : ""}
  `;
}

function renderPerson(id) {
  setNav("people");
  const person = getPerson(id);
  if (!person) return renderMissing("That person is not at the table.");
  const list = worksForPerson(id);
  const lexicon = termsForPerson(id);
  stage.innerHTML = `
    <p class="kicker">${escapeHtml(person.place)}</p>
    <h1>${escapeHtml(person.name)}</h1>
    <p class="muted">${escapeHtml(person.lived)}</p>
    <section class="panel">
      <p class="copy">${escapeHtml(person.blurb)}</p>
    </section>
    <section class="panel">
      <h2>Works</h2>
      <div class="card-grid">${list.map((work) => workCard(work)).join("") || `<p class="empty">No works in this digest.</p>`}</div>
    </section>
    ${lexicon.length ? `<section class="panel"><h2>Words</h2>${chips(lexicon, (item) => `#/term/${item.id}`)}</section>` : ""}
  `;
}

function renderPeople(query) {
  setNav("people");
  const q = query.q || "";
  const list = searchPeople(q);
  const groups = groupPeopleByLetter(list);
  const active = String(query.letter || "").toUpperCase();
  stage.innerHTML = `
    <p class="kicker">Index</p>
    <h1>People</h1>
    <p class="lede">${list.length} voices. A name is a door to the works, not a biography in full.</p>
    <section class="panel">
      <div class="letters" role="navigation" aria-label="Jump to a letter">
        ${groups.map(([letter]) => `<button type="button" class="letter${letter === active ? " is-on" : ""}" data-letter="${letter}">${letter}</button>`).join("")}
      </div>
      ${groups.map(([letter, members]) => `
        <section class="letter-block" id="${letterId(letter)}" aria-labelledby="heading-${letterId(letter)}">
          <h2 class="letter-head" id="heading-${letterId(letter)}">${letter}</h2>
          <div class="card-grid">${members.map((person) => personCard(person)).join("")}</div>
        </section>`).join("")}
    </section>
  `;
  stage.querySelector(".letters")?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-letter]");
    if (!button) return;
    scrollToId(letterId(button.dataset.letter));
  });
  if (active) {
    requestAnimationFrame(() => scrollToId(letterId(active)));
  }
}

function renderQuestions() {
  setNav("questions");
  stage.innerHTML = `
    <p class="kicker">Perennial</p>
    <h1>Questions</h1>
    <p class="lede">The table keeps setting the same places. The answers change their clothes.</p>
    <section class="panel">
      <div class="choice-grid">
        ${questions.map((question) => `<a class="choice" href="#/question/${question.id}">
          <span class="choice-label">${worksForQuestion(question.id).length} works</span>
          <span class="choice-title">${escapeHtml(question.label)}</span>
          <span class="choice-blurb">${escapeHtml(question.prompt)} ${escapeHtml(question.blurb)}</span>
        </a>`).join("")}
      </div>
    </section>
  `;
}

function renderQuestion(id) {
  setNav("questions");
  const question = getQuestion(id);
  if (!question) return renderMissing("That question is not on the table.");
  const list = worksForQuestion(id);
  lastList = list;
  const grouped = eras.map((era) => ({
    era,
    works: list.filter((work) => eraForYear(work.year)?.id === era.id)
  })).filter((group) => group.works.length);
  stage.innerHTML = `
    <p class="kicker">Question</p>
    <h1>${escapeHtml(question.prompt)}</h1>
    <p class="lede">${escapeHtml(question.blurb)}</p>
    ${grouped.map((group) => `<section class="panel">
      <h2>${escapeHtml(group.era.label)}</h2>
      <div class="card-grid">${group.works.map((work) => workCard(work, work.claim)).join("")}</div>
    </section>`).join("")}
  `;
}

function renderTraditions() {
  setNav("home");
  stage.innerHTML = `
    <p class="kicker">Schools</p>
    <h1>Traditions</h1>
    <section class="panel">
      <div class="choice-grid">
        ${traditions.map((tradition) => `<a class="choice" href="#/tradition/${tradition.id}">
          <span class="choice-label">${worksForTradition(tradition.id).length} works</span>
          <span class="choice-title">${escapeHtml(tradition.label)}</span>
          <span class="choice-blurb">${escapeHtml(tradition.blurb)}</span>
        </a>`).join("")}
      </div>
    </section>
  `;
}

function renderTradition(id) {
  const tradition = getTradition(id);
  if (!tradition) return renderMissing("That tradition is not on the table.");
  const list = worksForTradition(id);
  lastList = list;
  stage.innerHTML = `
    <p class="kicker">Tradition</p>
    <h1>${escapeHtml(tradition.label)}</h1>
    <p class="lede">${escapeHtml(tradition.blurb)}</p>
    <section class="panel">
      <div class="card-grid">${list.map((work) => workCard(work)).join("")}</div>
    </section>
  `;
}

function renderEncounters() {
  setNav("encounters");
  stage.innerHTML = `
    <p class="kicker">Two seats</p>
    <h1>Encounters</h1>
    <p class="lede">Each pair is seated at full strength. Shared ground is named. No gavel falls.</p>
    <section class="panel">
      <div class="choice-grid">
        ${encounters.map((encounter) => `<a class="choice" href="#/encounter/${encounter.id}">
          <span class="choice-label">${formatYear(encounter.year)}</span>
          <span class="choice-title">${escapeHtml(encounter.title)}</span>
          <span class="choice-blurb">${escapeHtml(getPerson(encounter.a.personId).name)} and ${escapeHtml(getPerson(encounter.b.personId).name)}</span>
        </a>`).join("")}
      </div>
    </section>
  `;
}

function renderEncounter(id) {
  setNav("encounters");
  const encounter = getEncounter(id);
  if (!encounter) return renderMissing("That encounter is not on the table.");
  const aPerson = getPerson(encounter.a.personId);
  const bPerson = getPerson(encounter.b.personId);
  const aWork = getWork(encounter.a.workId);
  const bWork = getWork(encounter.b.workId);
  const question = getQuestion(encounter.question);
  stage.innerHTML = `
    <p class="kicker">${escapeHtml(question?.label || "Encounter")}</p>
    <h1>${escapeHtml(encounter.title)}</h1>
    <p class="lede">${escapeHtml(formatYear(encounter.year))}. ${escapeHtml(aPerson.name)} and ${escapeHtml(bPerson.name)}.</p>
    <section class="panel encounter">
      <article class="seat">
        <h3>${escapeHtml(aPerson.name)}</h3>
        <p class="claim">${escapeHtml(encounter.a.stance)}</p>
        <p class="muted">From <a href="#/work/${aWork.id}">${escapeHtml(aWork.title)}</a></p>
      </article>
      <article class="seat">
        <h3>${escapeHtml(bPerson.name)}</h3>
        <p class="claim">${escapeHtml(encounter.b.stance)}</p>
        <p class="muted">From <a href="#/work/${bWork.id}">${escapeHtml(bWork.title)}</a></p>
      </article>
    </section>
    <section class="panel">
      <div class="shared">
        <h3>Shared ground</h3>
        <p>${escapeHtml(encounter.shared)}</p>
        <h3>The stake</h3>
        <p>${escapeHtml(encounter.stake)}</p>
      </div>
    </section>
  `;
}

function renderPaths() {
  setNav("paths");
  stage.innerHTML = `
    <p class="kicker">Guided sittings</p>
    <h1>Paths</h1>
    <p class="lede">A path is a sequence, not a cage. Leave it whenever a work opens another door.</p>
    <section class="panel">
      <div class="choice-grid">
        ${paths.map((path) => `<a class="choice" href="#/path/${path.id}/0">
          <span class="choice-label">${path.stops.length} stops</span>
          <span class="choice-title">${escapeHtml(path.title)}</span>
          <span class="choice-blurb">${escapeHtml(path.blurb)}</span>
        </a>`).join("")}
      </div>
    </section>
  `;
}

function renderPath(id, stopIndex) {
  setNav("paths");
  const path = getPath(id);
  if (!path) return renderMissing("That path is not on the table.");
  const index = Math.max(0, Math.min(path.stops.length - 1, Number(stopIndex) || 0));
  const stop = path.stops[index];
  const work = getWork(stop.workId);
  lastList = path.stops.map((item) => getWork(item.workId));
  stage.innerHTML = `
    <p class="kicker">Path · ${index + 1} / ${path.stops.length}</p>
    <h1>${escapeHtml(path.title)}</h1>
    <p class="lede">${escapeHtml(path.blurb)}</p>
    <section class="panel">
      <p class="kicker">This stop</p>
      <h2>${escapeHtml(work.title)}</h2>
      <p class="muted">${escapeHtml(authorNames(work))} · ${escapeHtml(yearLabel(work))}</p>
      <p class="copy">${escapeHtml(stop.note)}</p>
      <p class="claim">${escapeHtml(work.claim)}</p>
      <div class="pager">
        ${index > 0 ? `<a class="btn ghost" href="#/path/${path.id}/${index - 1}">Previous stop</a>` : ""}
        <a class="btn primary" href="#/work/${work.id}">Open the work</a>
        ${index < path.stops.length - 1 ? `<a class="btn ghost" href="#/path/${path.id}/${index + 1}">Next stop</a>` : `<a class="btn ghost" href="#/paths">Leave the path</a>`}
      </div>
    </section>
    <section class="panel">
      <h2>The sitting</h2>
      <div class="card-grid">${path.stops.map((item, i) => {
        const step = getWork(item.workId);
        return `<a class="work-card ${i === index ? "is-on" : ""}" href="#/path/${path.id}/${i}">
          <span class="year">Stop ${i + 1}</span>
          <b>${escapeHtml(step.title)}</b>
          <p>${escapeHtml(authorNames(step))}</p>
        </a>`;
      }).join("")}</div>
    </section>
  `;
}

function renderLexicon(query) {
  setNav("lexicon");
  const list = searchTerms(query.q || "");
  stage.innerHTML = `
    <p class="kicker">Words</p>
    <h1>Lexicon</h1>
    <p class="lede">A short shelf of terms the conversation cannot do without.</p>
    <section class="panel">
      <div class="choice-grid">
        ${list.map((term) => `<a class="choice" href="#/term/${term.id}">
          <span class="choice-title">${escapeHtml(term.term)}</span>
          <span class="choice-blurb">${escapeHtml(term.definition)}</span>
        </a>`).join("")}
      </div>
    </section>
  `;
}

function renderTerm(id) {
  setNav("lexicon");
  const term = getTerm(id);
  if (!term) return renderMissing("That word is not in the lexicon.");
  stage.innerHTML = `
    <p class="kicker">Lexicon</p>
    <h1>${escapeHtml(term.term)}</h1>
    <section class="panel">
      <p class="claim">${escapeHtml(term.definition)}</p>
      <h3>Works</h3>
      <div class="card-grid">${term.workIds.map((workId) => workCard(getWork(workId))).join("")}</div>
      <h3>People</h3>
      <div class="card-grid">${term.personIds.map((personId) => personCard(getPerson(personId))).join("")}</div>
    </section>
  `;
}

function renderSearch(query) {
  setNav("home");
  const q = query.q || "";
  const foundWorks = searchWorks(q);
  const foundPeople = searchPeople(q);
  const foundTerms = searchTerms(q);
  lastList = foundWorks;
  stage.innerHTML = `
    <p class="kicker">Search</p>
    <h1>${q ? escapeHtml(q) : "Search"}</h1>
    <p class="lede">${foundWorks.length} works, ${foundPeople.length} people, ${foundTerms.length} terms.</p>
    ${foundWorks.length ? `<section class="panel"><h2>Works</h2><div class="card-grid">${foundWorks.slice(0, 36).map((work) => workCard(work)).join("")}</div></section>` : ""}
    ${foundPeople.length ? `<section class="panel"><h2>People</h2><div class="card-grid">${foundPeople.slice(0, 18).map((person) => personCard(person)).join("")}</div></section>` : ""}
    ${foundTerms.length ? `<section class="panel"><h2>Lexicon</h2>${chips(foundTerms, (item) => `#/term/${item.id}`)}</section>` : ""}
    ${!foundWorks.length && !foundPeople.length && !foundTerms.length ? `<section class="panel"><p class="empty">Nothing under that name. Try a person, a title, or a word like liberty.</p></section>` : ""}
  `;
}

function renderMissing(message) {
  setNav("home");
  stage.innerHTML = `<section class="panel"><h1>Not at the table</h1><p class="empty">${escapeHtml(message)}</p><a class="btn primary" href="#/">Return</a></section>`;
}

function route() {
  suggestionBox.hidden = true;
  const { parts, query } = parseHash(location.hash);
  const [head, a, b] = parts;
  if (!head) return renderHome();
  if (head === "atlas") return renderAtlas();
  if (head === "river") return renderRiver(query);
  if (head === "work" && a) return renderWork(a);
  if (head === "people") return renderPeople(query);
  if (head === "person" && a) return renderPerson(a);
  if (head === "questions") return renderQuestions();
  if (head === "question" && a) return renderQuestion(a);
  if (head === "traditions") return renderTraditions();
  if (head === "tradition" && a) return renderTradition(a);
  if (head === "encounters") return renderEncounters();
  if (head === "encounter" && a) return renderEncounter(a);
  if (head === "paths") return renderPaths();
  if (head === "path" && a) return renderPath(a, b);
  if (head === "lexicon") return renderLexicon(query);
  if (head === "term" && a) return renderTerm(a);
  if (head === "search") return renderSearch(query);
  renderMissing("That door does not open.");
}

function showSuggestions(query) {
  const items = suggestions(query);
  suggestionIndex = -1;
  if (!items.length) {
    suggestionBox.hidden = true;
    suggestionBox.innerHTML = "";
    return;
  }
  suggestionBox.innerHTML = items.map((item, index) => `
    <button type="button" data-index="${index}" data-kind="${item.kind}" data-id="${item.id}">
      ${escapeHtml(item.label)}
      <small>${escapeHtml(item.hint || item.kind)}</small>
    </button>
  `).join("");
  suggestionBox.hidden = false;
}

function goSuggestion(button) {
  const kind = button.dataset.kind;
  const id = button.dataset.id;
  const routes = {
    work: `#/work/${id}`,
    person: `#/person/${id}`,
    term: `#/term/${id}`,
    question: `#/question/${id}`
  };
  location.hash = routes[kind] || `#/search?q=${encodeURIComponent(searchInput.value)}`;
  suggestionBox.hidden = true;
}

function bind() {
  document.getElementById("skip-link")?.addEventListener("click", (event) => {
    event.preventDefault();
    stage.focus();
    stage.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  themeBtn.addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "ink" ? "parchment" : "ink");
  });
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const q = searchInput.value.trim();
    if (!q) return;
    location.hash = `#/search?q=${encodeURIComponent(q)}`;
    suggestionBox.hidden = true;
  });
  searchInput.addEventListener("input", () => showSuggestions(searchInput.value));
  searchInput.addEventListener("keydown", (event) => {
    const buttons = [...suggestionBox.querySelectorAll("button")];
    if (event.key === "ArrowDown" && buttons.length) {
      event.preventDefault();
      suggestionIndex = Math.min(buttons.length - 1, suggestionIndex + 1);
    } else if (event.key === "ArrowUp" && buttons.length) {
      event.preventDefault();
      suggestionIndex = Math.max(0, suggestionIndex - 1);
    } else if (event.key === "Enter" && suggestionIndex >= 0 && buttons[suggestionIndex]) {
      event.preventDefault();
      goSuggestion(buttons[suggestionIndex]);
      return;
    } else if (event.key === "Escape") {
      suggestionBox.hidden = true;
      return;
    } else {
      return;
    }
    buttons.forEach((button, index) => button.classList.toggle("is-active", index === suggestionIndex));
  });
  suggestionBox.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button) goSuggestion(button);
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".search-bar")) suggestionBox.hidden = true;
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && document.activeElement !== searchInput) {
      event.preventDefault();
      searchInput.focus();
    }
    if (event.key === "Escape" && document.activeElement === searchInput) {
      searchInput.blur();
    }
  });
  window.addEventListener("hashchange", route);
}

loadTheme();
bind();
route();
