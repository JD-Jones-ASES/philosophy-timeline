# The Long Conversation

A dependency-free map of arguments across time. Two hundred works sit along a table that does not end. Enter by an atlas of questions and ages, walk the chronological river, sit with a paired encounter, or take a guided path.

This is a rebuild of an older single-page timeline. The subject is still a digest of philosophical and political thought. The form is an explorer, not a reading room — other projects already carry annotated texts.

## Try it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

1. The **atlas** is an eight-by-eight grid: perennial questions down the side, ages across the top. A cell opens the river at that crossing.
2. The **river** is the chronological spine. Narrow it by age, question, tradition, or region.
3. **Questions** keep one problem in view from the first fragments to the last essays.
4. **Encounters** seat two voices at full strength and name the shared ground. No winner is declared.
5. **Paths** are prepared sittings: a first table, the city, knowing, two shores, how to live, market and state, after the break.
6. The **lexicon** and **people** index are doors back into the same works.
7. **Today’s seat** is seeded from the calendar date, so every machine sees the same work that day.

Parchment and ink palettes stay in `localStorage` on that browser. Nothing is sent anywhere.

The site is anonymous. The license is in this file and in `LICENSE`.

## What is on the table

The digest is written for a serious high-school or first-year reader. Claims are stated in the thinker’s own direction, including voices often placed on the political left and on the political right. Hot-button racial and gender controversies are left to other rooms.

The atlas is a map, not a substitute for the books.

## Files

```
index.html      Chrome, search, and the stage
app.js          Routes and views
corpus.js       Search, filters, relations, daily seat
data/           Works, people, terms, eras, questions, encounters, paths
styles.css      Library theme
favicon.svg     App icon
test/           Node tests for corpus.js
```

## Tests

Node 18+ is enough. No install step.

```bash
npm test
```

## License

MIT License. Copyright (c) 2025-2026 JD Jones. See [LICENSE](LICENSE).
