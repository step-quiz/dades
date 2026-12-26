# STATE — dades

Memory between sessions. English. Update it in the same delivery as any change. Where it disagrees with `docs/SPEC.md`, this file wins.

## Now (2026-12-26)

Three experiments work from start to end: `mitjana`, `recta` and `marge`. **The user has not seen them yet; not published.**

| Part | State |
|---|---|
| `mitjana`: mean and median | done, 34 checks |
| `recta`: the line of a scatter plot | done, 32 checks |
| `marge`: what ±3 % means | done, 54 checks |
| Home page, storage, hash routes | done |
| Student texts | draft, not reviewed |

Verified in Chrome at 360 px with the CSP of `_headers` (`tests/navegador/prova.py`): the fifteen steps, with a mistake in most of them, dragging and with the
keyboard, reloading at every step, no console errors, no horizontal scroll. Looked at in light and dark mode. Not verified: a real phone, a screen reader,
Safari, any class.

## Decisions of the user (binding)

- 2026-12-25: the idea, starting with «Què vol dir ±3 per cent?». Its own repository.
- 2026-12-26: `mitjana` and `recta` were built in one go, without showing him the design first. He will correct them by trying them.

## Decisions of the agent (he can change any of them)

- Five steps in every experiment; what the student predicts has no right answer and comes back later.
- `mitjana`: money as the context; the mean as a balance point before the formula; dots move in whole euros.
- `recta`: age and height, because at 30 the line gives two and a half metres. The error is the mean distance, not the squares.
- `marge`: the library on Sundays, a city of 500.000 people, 42 %; the student looks for the band himself (93 to 97 dots inside); «95 de cada 100» in words,
  because «nivell de confiança» belongs to session 6; in step 4 any number of people from 40 to 10.000; different surveys for each student.
- «Torna a començar» at the bottom of every step, as soon as one is done (`js/ui/marc.js`): two students may share a computer. It asks before erasing.

## What to do next, in order

1. **Show them to the user** (artifact made with `tools/un_fitxer.py`) and ask him, in one dialog: are `mitjana` and `recta` at the level of his 4t?; does
   `marge` fit in session 5, or is its step 4 better left for session 7?; each student at a computer, or one with the projector? Done when he has tried the
   three.
2. **Review of the texts**, sentence by sentence (`js/ui/textos.js`; skill `artifact-revisio`, type `frases`).
3. **Publish.** Repository `step-quiz/dades`, Cloudflare Pages without build command, `dades.step-quiz.net`. With his permission: a card in
   `ins/index.html` and a row in the profile README of the organisation.
4. **Data of the class** (SPEC §5), only if he wants it: `recta` with the height and the arm span of his own students, pasted from a spreadsheet.

## History

- **2026-12-26** — Prototype with `marge`.
- **2026-12-26** — `mitjana` and `recta`, home page. The frame of the steps moved to `js/ui/marc.js`.
