import {
  works,
  people,
  terms,
  eras,
  questions,
  traditions,
  regions,
  encounters,
  paths
} from "./data/index.js";

export {
  works,
  people,
  terms,
  eras,
  questions,
  traditions,
  regions,
  encounters,
  paths
};

const workById = new Map(works.map((work) => [work.id, work]));
const personById = new Map(people.map((person) => [person.id, person]));
const termById = new Map(terms.map((term) => [term.id, term]));
const eraById = new Map(eras.map((era) => [era.id, era]));
const questionById = new Map(questions.map((question) => [question.id, question]));
const traditionById = new Map(traditions.map((tradition) => [tradition.id, tradition]));
const encounterById = new Map(encounters.map((encounter) => [encounter.id, encounter]));
const pathById = new Map(paths.map((path) => [path.id, path]));
const regionById = new Map(regions.map((region) => [region.id, region]));

export function getWork(id) {
  return workById.get(id) || null;
}

export function getPerson(id) {
  return personById.get(id) || null;
}

export function getTerm(id) {
  return termById.get(id) || null;
}

export function getEra(id) {
  return eraById.get(id) || null;
}

export function getQuestion(id) {
  return questionById.get(id) || null;
}

export function getTradition(id) {
  return traditionById.get(id) || null;
}

export function getEncounter(id) {
  return encounterById.get(id) || null;
}

export function getPath(id) {
  return pathById.get(id) || null;
}

export function getRegion(id) {
  return regionById.get(id) || null;
}

export function eraForYear(year) {
  return eras.find((era) => year >= era.start && year <= era.end) || null;
}

export function formatYear(year, yearNote) {
  const abs = Math.abs(year);
  const era = year < 0 ? "BCE" : year === 0 ? "CE" : "CE";
  const core = year < 0 ? `${abs} BCE` : `${year}`;
  if (yearNote) {
    if (yearNote.startsWith("c.") || yearNote.startsWith("pub.") || yearNote === "posthumous") {
      return year < 0 ? `c. ${abs} BCE` : yearNote === "posthumous" ? `${year} (${yearNote})` : `${yearNote.replace(/,$/, "")} ${year}`.replace("c. ", "c. ");
    }
    return `${core} (${yearNote})`;
  }
  return year < 0 ? `${abs} BCE` : `${year}`;
}

export function peopleForWork(work) {
  return (work.authorIds || []).map((id) => personById.get(id)).filter(Boolean);
}

export function authorNames(work) {
  return peopleForWork(work)
    .map((person) => person.name)
    .join(" and ");
}

export function worksForPerson(personId) {
  return works.filter((work) => work.authorIds.includes(personId)).sort(byYear);
}

export function worksForQuestion(questionId) {
  return works.filter((work) => work.questions.includes(questionId)).sort(byYear);
}

export function worksForTradition(traditionId) {
  return works.filter((work) => work.traditions.includes(traditionId)).sort(byYear);
}

export function worksForEra(eraId) {
  const era = eraById.get(eraId);
  if (!era) return [];
  return works.filter((work) => work.year >= era.start && work.year <= era.end).sort(byYear);
}

export function worksForRegion(regionId) {
  return works.filter((work) => work.region === regionId).sort(byYear);
}

export function termsForWork(work) {
  return terms.filter((term) => term.workIds.includes(work.id));
}

export function termsForPerson(personId) {
  return terms.filter((term) => term.personIds.includes(personId));
}

export function relatedWorks(work, limit = 8) {
  const replies = (work.repliesTo || []).map((id) => workById.get(id)).filter(Boolean);
  const answeredBy = works.filter((other) => other.repliesTo.includes(work.id));
  const sameQuestions = works.filter((other) => {
    if (other.id === work.id) return false;
    return other.questions.some((question) => work.questions.includes(question));
  });
  const seen = new Set();
  const out = [];
  for (const item of [...replies, ...answeredBy, ...sameQuestions]) {
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
    if (out.length >= limit) break;
  }
  return out;
}

export function contemporaries(work, windowYears = 25, limit = 8) {
  return works
    .filter((other) => other.id !== work.id && Math.abs(other.year - work.year) <= windowYears)
    .sort((a, b) => Math.abs(a.year - work.year) - Math.abs(b.year - work.year) || a.year - b.year)
    .slice(0, limit);
}

export function byYear(a, b) {
  return a.year - b.year || a.title.localeCompare(b.title);
}

export function tokenize(query) {
  return String(query || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 1);
}

function haystackForWork(work) {
  const authors = authorNames(work);
  return [
    work.title,
    work.claim,
    work.summary,
    work.why,
    authors,
    work.traditions.join(" "),
    work.questions.join(" "),
    work.region
  ]
    .join(" ")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");
}

const workHaystacks = new Map(works.map((work) => [work.id, haystackForWork(work)]));

export function searchWorks(query, list = works) {
  const tokens = tokenize(query);
  if (!tokens.length) return [...list].sort(byYear);
  return list
    .filter((work) => {
      const haystack = workHaystacks.get(work.id) || haystackForWork(work);
      return tokens.every((token) => haystack.includes(token));
    })
    .sort(byYear);
}

export function searchPeople(query) {
  const tokens = tokenize(query);
  if (!tokens.length) return [...people].sort((a, b) => a.sortName.localeCompare(b.sortName));
  return people
    .filter((person) => {
      const haystack = `${person.name} ${person.blurb} ${person.place}`.toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    })
    .sort((a, b) => a.sortName.localeCompare(b.sortName));
}

export function groupPeopleByLetter(list) {
  const groups = new Map();
  for (const person of list) {
    const letter = String(person.sortName || person.name || "?").charAt(0).toUpperCase();
    if (!groups.has(letter)) groups.set(letter, []);
    groups.get(letter).push(person);
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
}

export function searchTerms(query) {
  const tokens = tokenize(query);
  if (!tokens.length) return [...terms].sort((a, b) => a.term.localeCompare(b.term));
  return terms.filter((term) => {
    const haystack = `${term.term} ${term.definition}`.toLowerCase();
    return tokens.every((token) => haystack.includes(token));
  });
}

export function filterWorks(filters = {}) {
  const start = filters.start ?? -800;
  const end = filters.end ?? 2030;
  let list = works.filter((work) => work.year >= start && work.year <= end);
  if (filters.era) list = list.filter((work) => eraForYear(work.year)?.id === filters.era);
  if (filters.question) list = list.filter((work) => work.questions.includes(filters.question));
  if (filters.tradition) list = list.filter((work) => work.traditions.includes(filters.tradition));
  if (filters.region) list = list.filter((work) => work.region === filters.region);
  if (filters.person) list = list.filter((work) => work.authorIds.includes(filters.person));
  if (filters.query) list = searchWorks(filters.query, list);
  return list.sort(byYear);
}

export function atlasCounts() {
  const grid = {};
  for (const era of eras) {
    grid[era.id] = {};
    for (const question of questions) {
      grid[era.id][question.id] = 0;
    }
  }
  for (const work of works) {
    const era = eraForYear(work.year);
    if (!era) continue;
    for (const question of work.questions) {
      if (grid[era.id][question] !== undefined) {
        grid[era.id][question] += 1;
      }
    }
  }
  return grid;
}

export function hashString(value) {
  let hash = 2166136261;
  const text = String(value);
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function dailyWork(date = new Date()) {
  const key = `${date.getUTCFullYear()}-${date.getUTCMonth() + 1}-${date.getUTCDate()}`;
  const index = hashString(key) % works.length;
  return works[index];
}

export function randomWork(exceptId) {
  const pool = exceptId ? works.filter((work) => work.id !== exceptId) : works;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function neighborWorks(workId, list) {
  const index = list.findIndex((work) => work.id === workId);
  if (index < 0) return { prev: null, next: null, index: -1, total: list.length };
  return {
    prev: list[index - 1] || null,
    next: list[index + 1] || null,
    index,
    total: list.length
  };
}

export function suggestions(query, limit = 8) {
  const tokens = tokenize(query);
  if (!tokens.length) return [];
  const out = [];
  const seen = new Set();
  const push = (kind, id, label, hint) => {
    const key = `${kind}:${id}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ kind, id, label, hint });
  };
  for (const work of works) {
    const haystack = `${work.title} ${authorNames(work)}`.toLowerCase();
    if (tokens.every((token) => haystack.includes(token))) {
      push("work", work.id, work.title, authorNames(work));
    }
    if (out.length >= limit) return out;
  }
  for (const person of people) {
    if (tokens.every((token) => person.name.toLowerCase().includes(token))) {
      push("person", person.id, person.name, person.lived);
    }
    if (out.length >= limit) return out;
  }
  for (const term of terms) {
    if (tokens.every((token) => term.term.toLowerCase().includes(token))) {
      push("term", term.id, term.term, "Lexicon");
    }
    if (out.length >= limit) return out;
  }
  for (const question of questions) {
    const haystack = `${question.label} ${question.prompt}`.toLowerCase();
    if (tokens.every((token) => haystack.includes(token))) {
      push("question", question.id, question.label, question.prompt);
    }
  }
  return out.slice(0, limit);
}

export function validateCorpus() {
  const problems = [];
  const workIds = new Set(works.map((work) => work.id));
  const personIds = new Set(people.map((person) => person.id));
  const seenWorks = new Set();
  const seenPeople = new Set();

  for (const work of works) {
    if (seenWorks.has(work.id)) problems.push(`duplicate work id: ${work.id}`);
    seenWorks.add(work.id);
    if (!work.title || !work.claim || !work.summary || !work.why) {
      problems.push(`incomplete work: ${work.id}`);
    }
    if (!Array.isArray(work.authorIds) || !work.authorIds.length) {
      problems.push(`work missing authors: ${work.id}`);
    }
    for (const authorId of work.authorIds || []) {
      if (!personIds.has(authorId)) problems.push(`unknown author ${authorId} on ${work.id}`);
    }
    for (const reply of work.repliesTo || []) {
      if (!workIds.has(reply)) problems.push(`unknown repliesTo ${reply} on ${work.id}`);
    }
    if (!eraForYear(work.year)) problems.push(`work outside eras: ${work.id} (${work.year})`);
    for (const question of work.questions || []) {
      if (!questionById.has(question)) problems.push(`unknown question ${question} on ${work.id}`);
    }
    for (const tradition of work.traditions || []) {
      if (!traditionById.has(tradition)) problems.push(`unknown tradition ${tradition} on ${work.id}`);
    }
    if (work.region && !regionById.has(work.region)) {
      problems.push(`unknown region ${work.region} on ${work.id}`);
    }
  }

  for (const person of people) {
    if (seenPeople.has(person.id)) problems.push(`duplicate person id: ${person.id}`);
    seenPeople.add(person.id);
  }

  for (const encounter of encounters) {
    if (!getWork(encounter.a.workId) || !getWork(encounter.b.workId)) {
      problems.push(`encounter missing work: ${encounter.id}`);
    }
    if (!getPerson(encounter.a.personId) || !getPerson(encounter.b.personId)) {
      problems.push(`encounter missing person: ${encounter.id}`);
    }
  }

  for (const path of paths) {
    for (const stop of path.stops) {
      if (!workIds.has(stop.workId)) problems.push(`path ${path.id} missing ${stop.workId}`);
    }
  }

  for (const term of terms) {
    for (const workId of term.workIds) {
      if (!workIds.has(workId)) problems.push(`term ${term.id} missing work ${workId}`);
    }
    for (const personId of term.personIds) {
      if (!personIds.has(personId)) problems.push(`term ${term.id} missing person ${personId}`);
    }
  }

  return problems;
}

export function stats() {
  return {
    works: works.length,
    people: people.length,
    terms: terms.length,
    questions: questions.length,
    traditions: traditions.length,
    encounters: encounters.length,
    paths: paths.length,
    eras: eras.length,
    span: `${formatYear(Math.min(...works.map((work) => work.year)))}–${formatYear(Math.max(...works.map((work) => work.year)))}`
  };
}
