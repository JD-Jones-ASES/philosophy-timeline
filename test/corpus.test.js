import test from "node:test";
import assert from "node:assert/strict";
import {
  works,
  people,
  terms,
  eras,
  questions,
  traditions,
  encounters,
  paths,
  formatYear,
  eraForYear,
  filterWorks,
  searchWorks,
  tokenize,
  atlasCounts,
  dailyWork,
  hashString,
  relatedWorks,
  contemporaries,
  authorNames,
  validateCorpus,
  stats,
  getWork,
  getPerson,
  worksForQuestion,
  worksForTradition
} from "../corpus.js";

test("corpus has no dangling references", () => {
  const problems = validateCorpus();
  assert.deepEqual(problems, []);
});

test("corpus is large enough to explore", () => {
  const snapshot = stats();
  assert.ok(snapshot.works >= 160, `works ${snapshot.works}`);
  assert.ok(snapshot.people >= 90, `people ${snapshot.people}`);
  assert.ok(snapshot.terms >= 30, `terms ${snapshot.terms}`);
  assert.equal(snapshot.questions, 8);
  assert.equal(snapshot.encounters, 12);
  assert.ok(snapshot.paths >= 6);
});

test("formatYear handles BCE and CE", () => {
  assert.equal(formatYear(-380), "380 BCE");
  assert.equal(formatYear(1789), "1789");
  assert.match(formatYear(-600, "c., compiled"), /BCE/);
});

test("every work sits in an era", () => {
  for (const work of works) {
    assert.ok(eraForYear(work.year), `${work.id} year ${work.year}`);
  }
});

test("search is conjunctive and accent-tolerant", () => {
  const tokens = tokenize("RépubliC justice");
  assert.deepEqual(tokens, ["republic", "justice"]);
  const hits = searchWorks("republic plato");
  assert.ok(hits.some((work) => work.id === "plato-republic"));
  assert.ok(hits.every((work) => /plato|republic/i.test(`${work.title} ${authorNames(work)} ${work.summary}`)));
});

test("filters compose", () => {
  const justice = filterWorks({ question: "justice", start: 1650, end: 1800 });
  assert.ok(justice.length > 5);
  assert.ok(justice.every((work) => work.questions.includes("justice")));
  assert.ok(justice.every((work) => work.year >= 1650 && work.year <= 1800));
  const hayek = filterWorks({ query: "serfdom" });
  assert.equal(hayek[0].id, "hayek-serfdom");
});

test("atlas grid is fully populated enough to browse", () => {
  const grid = atlasCounts();
  let filled = 0;
  let total = 0;
  for (const era of eras) {
    for (const question of questions) {
      total += 1;
      if (grid[era.id][question.id] > 0) filled += 1;
    }
  }
  assert.ok(filled / total > 0.45, `filled ${filled}/${total}`);
});

test("daily seat is deterministic", () => {
  const date = new Date(Date.UTC(2026, 7, 14));
  assert.equal(dailyWork(date).id, dailyWork(date).id);
  assert.ok(getWork(dailyWork(date).id));
  assert.notEqual(hashString("2026-8-14"), hashString("2026-8-15"));
});

test("relations resolve", () => {
  const republic = getWork("plato-republic");
  const related = relatedWorks(republic, 8);
  assert.ok(related.length > 0);
  assert.ok(related.every((work) => work.id !== "plato-republic"));
  const near = contemporaries(getWork("burke-reflections"), 5, 8);
  assert.ok(near.some((work) => work.id === "paine-rights"));
});

test("encounters present both seats fairly", () => {
  for (const encounter of encounters) {
    assert.ok(encounter.a.stance.length > 40, encounter.id);
    assert.ok(encounter.b.stance.length > 40, encounter.id);
    assert.ok(encounter.shared.length > 20, encounter.id);
    assert.ok(encounter.stake.length > 20, encounter.id);
    assert.notEqual(encounter.a.personId, encounter.b.personId);
  }
  const pair = encounters.find((item) => item.id === "rawls-nozick");
  assert.equal(pair.a.personId, "rawls");
  assert.equal(pair.b.personId, "nozick");
});

test("traditions include both liberal and conservative work", () => {
  const liberal = worksForTradition("liberalism");
  const conservative = worksForTradition("conservatism");
  const socialist = worksForTradition("socialism");
  assert.ok(liberal.length >= 12, `liberal ${liberal.length}`);
  assert.ok(conservative.length >= 8, `conservative ${conservative.length}`);
  assert.ok(socialist.length >= 5, `socialist ${socialist.length}`);
  assert.ok(liberal.some((work) => work.id === "mill-liberty"));
  assert.ok(conservative.some((work) => work.id === "burke-reflections"));
  assert.ok(socialist.some((work) => work.id === "marx-kapital"));
});

test("questions have answers from more than one century", () => {
  for (const question of questions) {
    const list = worksForQuestion(question.id);
    assert.ok(list.length >= 8, question.id);
    const years = list.map((work) => work.year);
    assert.ok(Math.max(...years) - Math.min(...years) > 400, question.id);
  }
});

test("people resolve and have blurbs", () => {
  assert.ok(getPerson("plato"));
  assert.ok(getPerson("hayek").blurb.length > 40);
  assert.equal(people.length, new Set(people.map((person) => person.id)).size);
});

test("hot-button topics stay out of the corpus", () => {
  const banned = /feminis|sexualit|cyborg|second sex|critical race|gender theor/i;
  for (const work of works) {
    const text = `${work.title} ${work.claim} ${work.summary} ${work.why}`;
    assert.equal(banned.test(text), false, work.id);
  }
  for (const term of terms) {
    assert.equal(banned.test(`${term.term} ${term.definition}`), false, term.id);
  }
});

test("paths have real stops in order", () => {
  for (const path of paths) {
    assert.ok(path.stops.length >= 8, path.id);
    const years = path.stops.map((stop) => getWork(stop.workId).year);
    if (path.id !== "after-the-break" && path.id !== "market-and-state") {
      assert.ok(years[years.length - 1] > years[0], path.id);
    }
  }
});
