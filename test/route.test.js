import test from "node:test";
import assert from "node:assert/strict";
import { parseHash, letterId } from "../route.js";
import { groupPeopleByLetter, people, searchPeople } from "../corpus.js";

test("letter fragment hashes open the people index instead of a missing route", () => {
  const parsed = parseHash("#letter-B");
  assert.deepEqual(parsed.parts, ["people"]);
  assert.equal(parsed.query.letter, "B");
  assert.equal(parsed.scroll, "people-B");
});

test("skip-link hash does not 404", () => {
  const parsed = parseHash("#stage");
  assert.deepEqual(parsed.parts, []);
});

test("ordinary app routes still parse", () => {
  assert.deepEqual(parseHash("#/people").parts, ["people"]);
  assert.equal(parseHash("#/people?letter=m").query.letter, "m");
  assert.equal(parseHash("#/people?letter=m").scroll, "people-M");
  assert.deepEqual(parseHash("#/work/plato-republic").parts, ["work", "plato-republic"]);
});

test("people index groups have one unique letter each", () => {
  const groups = groupPeopleByLetter(searchPeople(""));
  const letters = groups.map(([letter]) => letter);
  assert.equal(letters.length, new Set(letters).size);
  assert.ok(letters.includes("A"));
  assert.ok(letters.includes("P"));
  assert.equal(letterId("a"), "people-A");
  const total = groups.reduce((sum, [, members]) => sum + members.length, 0);
  assert.equal(total, people.length);
});
