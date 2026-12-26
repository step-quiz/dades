# CLAUDE.md — dades

<!-- regles-comunes:inici -->
## Regles comunes de Step Quiz

*Aquest bloc és igual a tots els repositoris de `step-quiz`. Les regles específiques d'aquest
repositori, si n'hi ha més avall, manen sobre aquestes quan diuen una altra cosa.*

- **Llengua.** Parla amb l'usuari en català. Tot el que veu l'alumnat, també en català.
- **L'usuari.** David, llicenciat en Matemàtiques i professor d'ESO i Batxillerat a Catalunya.
  Programa en C i dissenya algorismes; d'HTML, CSS, JS, Git, GitHub, Codespaces i LaTeX en sap
  el que cal per fer-los servir, no més. Quan hagi de fer alguna cosa (pull, push, commit, pujar
  un ZIP, compilar…), dona-li els passos numerats, amb les ordres o els textos per copiar i
  enganxar, i explica què fa cada pas.
- **ZIP.** Els ZIP que lliuris, l'usuari els puja a `_uploads/` (GitHub → `_uploads/` →
  *Add file* → *Upload files*), i el workflow `unzip-upload.yml` els descomprimeix a l'arrel i en
  fa commit. Per tant, les rutes de dins del ZIP comencen a l'arrel del repositori (`js/app.js`,
  no `projecte/js/app.js`): cap carpeta que ho contingui tot. El que hi hagi a `.github/` s'ignora;
  els workflows es canvien des del web de GitHub.
- **Publicació.** Els webs es publiquen amb Cloudflare Pages a cada commit de `main`. Cap missatge
  de commit pot portar `[skip ci]`, `[ci skip]` ni `[cf-pages-skip]`, tampoc els dels workflows
  que desen fitxers generats: Cloudflare no publicaria aquell commit.
- **Webs estàtiques.** HTML, CSS i JavaScript sense compilació ni servidor, si aquest repositori
  no diu el contrari. Cap dada personal de l'alumnat en un repositori públic.
- **Documentació.** Si canvies el comportament, posa al dia el README i els documents que el
  descriuen en el mateix commit. Si el codi i un document no coincideixen, el que s'ha
  d'arreglar és el document.
- **Proves.** Abans de lliurar res, passa les proves del repositori i digues-ne el resultat.
<!-- regles-comunes:fi -->

## This repository

**Dades** (`dades.step-quiz.net`): a statistics lab, one question per screen. Prototype started on 2026-12-26 by one Claude session so that
another one, with no context, can finish it. Read in this order:

1. `docs/STATE.md`: what works, what the user has decided, **what to do next**.
2. `docs/SPEC.md`: the three experiments, their mathematics and how to add one.
3. `README.md`: files and commands.

Commands, from the root:

```
node tests/run-all.js                                # before every delivery
python3 tools/versio.py                              # after touching a CSS or a JS
python3 tests/navegador/prova.py /tmp/captures       # end to end, with screenshots (Playwright + Chrome)
python3 tools/un_fitxer.py /tmp/dades.html           # one HTML, to show it to the user as an artifact
```

Constraints that the tests enforce: works from `file://` (classic scripts, no modules, no `fetch`, no network); strict CSP (no inline
script or style, no `style` attribute); no `innerHTML`; no `Math.random` (use `js/motor/atzar.js`); every JS and CSS file states its own path in
`FITXER:`; student texts only in `js/ui/textos.js`, 40 words at most; the value of the city stays hidden until step 5 of `marge`;
the numbers quoted in the texts of `mitjana` and `recta` are those of the data.

Rules that no test can enforce:
- **The surveys are honest.** They are drawn at random every time; no result is ever chosen to make a point. The only exception is written in
  SPEC §4.
- The student says what he thinks before he sees it, and at the end the site reminds him of what he said.
- A hint says what to look at, never the number.
- Whatever a class pastes or types never leaves the computer.
- Student texts: Catalan, second person singular, short. The user reviews every new one, sentence by sentence.
- Never name a variable or a function `claude`: the artifact viewer owns that name.
- Update `docs/STATE.md` in the same delivery as any change.
