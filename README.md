# dades

Static site (`dades.step-quiz.net`): a statistics lab, one question per screen. Three experiments of five steps: the mean and the median, on a
balance; the line of a scatter plot, laid by eye and then compared with the regression line; and «Què vol dir ±3 %?», where the student takes surveys from
a city whose value nobody knows. For 4t and Batxillerat PRO. Catalan UI.

**Status: prototype. Three experiments, complete, with draft texts.** The user has approved the idea, the third experiment as the first step, and on
2026-12-26 that the other two were built too; he has not seen the screens. What is left: `docs/STATE.md`.

| Read | For |
|---|---|
| `CLAUDE.md` | rules of every Step Quiz repository, commands, constraints |
| `docs/SPEC.md` | what the experiment does and why, the mathematics, how to add an experiment, the ones to come |
| `docs/STATE.md` | what works, decisions, work left with its «done when» |

## Files

| File | Role |
|---|---|
| `js/motor/mitjana.js` | mean and median: the data, the balance, the verdicts, the saved state |
| `js/motor/recta.js` | the twelve children, the regression line, the error of any line, the verdicts, the saved state |
| `js/motor/mostreig.js`, `js/motor/atzar.js` | the city, the surveys, the margin, the verdicts, the saved state; random numbers with a seed |
| `js/ui/textos.js` | every string a student sees, one section per experiment |
| `js/ui/comu.js` | DOM helpers, shared by the sites started in December 2026 |
| `js/ui/marc.js` | what the experiments share: numbers, buttons, messages, questions, the bar of five steps, storage |
| `js/ui/mitjana.js`, `js/ui/recta.js`, `js/ui/marge.js` | the screens of each experiment |
| `js/ui/linia.js`, `js/ui/pla.js`, `js/ui/nuvol.js` | the chart of each one: nine people on a line, scatter plot, one survey per row |
| `js/ui/app.js` | home and hash routes |
| `css/tokens.css`, `css/base.css`, `css/web.css` | colours, common layout, what is only of this site |
| `tools/versio.py`, `tools/un_fitxer.py` | `?v=` of CSS and JS; everything in one HTML, to show it as an artifact |

`/#mitjana`, `/#recta` and `/#marge` open each experiment, at the step where the student left it.

## Run and test

Open `index.html` with a double click. No server, no build, no dependencies, no network requests.

```
node tests/run-all.js                  # the numbers of every experiment, that the texts quote them right, saved state, rules
python3 tests/navegador/prova.py       # the three experiments in Chrome, with mistakes (needs Playwright)
```

Storage: `dades:v1:<experiment>` in `localStorage`, validated on load. Nothing leaves the computer.

<!-- atribucio-centre:inici -->

---

Material desenvolupat per **David Arso Civil** per al Departament de Matemàtiques de l'INS Miquel Tarradell.
Contingut sota CC BY-NC-SA 4.0, codi sota llicència MIT. Vegeu [`LLICENCIA.md`](LLICENCIA.md).

<!-- atribucio-centre:final -->
