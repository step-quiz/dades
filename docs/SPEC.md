# SPEC — dades

Audience: a Claude (or a developer) with no context. On 2026-12-25 the user approved the idea with one experiment, «Què vol dir ±3 per cent?», and on
2026-12-26 he asked for the other two; the choices below are the agent's, except where it says so. Where this file and `docs/STATE.md` disagree, STATE wins.

## 1. Why

The activities of step-quiz.net on statistics are about calculating and reading. In none does the student move a datum and see what happens, lay a line or
take a sample. Every experiment has five steps, one question per screen, and the same idea: **first say what you think, then try it.** For free exploration
there is CODAP (<https://codap.concord.org/>); here, only the guided part.

| Experiment | For |
|---|---|
| `mitjana` | 4t A 8.3 and 8.4 (unit 8, «Estadística: projecte amb dades reals»); 1r of Batxillerat PRO, unit 4, sessions 2 and 3 («La trampa de la mitjana») |
| `recta` | 4t B 9.4, «Correlació i regressió gràfica» |
| `marge` | 2n of Batxillerat PRO, unit 6, session 5 («Què vol dir ±3 per cent?»); step 4 is the idea of session 7 |

The statistics of 4t are taught before those of 2n: `mitjana` and `recta` will be used first, and that is why they come first on the home page.

## 2. `mitjana` and `recta`

**`mitjana`: nine friends and the money each one carries** (5, 8, 10, 10, 12, 15, 18, 20, 28 €).

| Step | The student | What he finds |
|---|---|---|
| 1 | puts the support where he thinks the plank will balance, lets it go, and moves it until it is flat; then adds up and divides | the mean is the balance point: 14 |
| 2 | touches the person in the middle | the median: 12, four on each side |
| 3 | says which will change more if the richest finds 45 €; then drags that point | the mean goes from 14 to 19; the median does not move |
| 4 | moves the points: mean 20 and median 10; then, eight of the nine below the mean | how far apart they can be |
| 5 | reads a headline: «En aquesta empresa es cobren 2.400 € de mitjana», with the nine salaries | it is true and misleads; the median, 1.400 |

The plank tilts towards the side of mean − support, 1,2 degrees per euro, 9 at most. The support moves in whole euros and it is flat only at 14.

**`recta`: the age and the height of twelve children** (invented data, plausible). Nora is 12 and is not in the chart; nobody there is 12.

| Step | The student | What he finds |
|---|---|---|
| 1 | says by eye how tall Nora is | from 138 to 168 cm is accepted and noted down |
| 2 | moves the two ends of a line; after the first try, sees the vertical distances | mean error under 4 cm (the best possible is 3,1; the regression line has 3,2) |
| 3 | compares his line with the regression line, y = 5,6x + 82,8 | what 5,6 means |
| 4 | computes Nora's height at 12, and at 30 | 150 cm, near what he said; 250,8 cm: far from the points the line predicts nothing |
| 5 | drags down the point of 10 years, then the one of 15 | the one in the middle hardly changes the slope; the one at the end, from 5,6 to 3,7 |

The error shown is the mean of the vertical distances, because it is in centimetres and can be understood; the line of the computer minimises the squares, and
that is not said to the student.

## 3. `marge`: «Què vol dir ±3 %?»

A city of 500.000 people. What part of them wants the library to open on Sundays? Nobody knows; the value (42 %, the one of the example of the session)
appears in step 5.

| Step | The student | What he finds |
|---|---|---|
| 1 | asks 40 people, sees 40 circles, works out the percentage; then **says** what he can tell about the whole city (any answer is noted down) | a sample gives a number |
| 2 | asks 40 more, five times | it never comes out the same; nobody lied and the city has not changed: they are different people |
| 3 | does 100 surveys of 40; moves two edges until about 95 dots are inside; works out the distance from the middle to an edge | that distance is the margin of error: about ±15 |
| 4 | types how many people to ask until the margin is ±3 %; then, how many for half of that | about 1.000, and four times more for half the margin |
| 5 | does one survey of 1.000 and writes the two ends; then does 100 more and sees the value of the city | about 5 of the 100 intervals miss it, and with one survey nobody knows which kind he has |

**The picture is always the same:** percentages on the horizontal axis and one survey per row. In step 3 a band is laid over the dots; in step 5 each dot
becomes a band and the value of the city is a line. A dot inside the band of step 3 is the same as an interval that touches the line in step 5: that is
the idea of the whole experiment. The axis goes from 10 to 75 % in steps 2 to 4, so that the cloud visibly gets narrower, and from 32 to 52 % in step 5.

## 4. Mathematics of `marge` (`js/motor/mostreig.js`)

- A survey of n people is n independent draws with probability 0,42 (with replacement: with 500.000 people it makes no difference).
- Margin: 98/√n percentage points, that is 1,96·√(0,5·0,5/n): 95 % of confidence for a result of 50 %. It is the formula of session 7, `=0,98/ARREL(n)`, and
  the tests check its table: 100 → 9,8; 400 → 4,9; 900 → 3,3; 1.600 → 2,5; 2.500 → 2,0. With 42 % the exact one is almost the same.
- The tests check with thousands of surveys that the mean and the deviation are right and that between 94 and 97 of every 100 intervals contain the value.
- **Step 3** accepts from 93 to 97 dots inside. As the percentages of 40 people go from 2,5 to 2,5, one cloud out of 2.000 has no band that works:
  `nuvol` throws that one away and makes another. It is the only result that is not left to chance.
- In step 4 the row of 40 people keeps the margin that the student found in step 3; the rest use the formula. ±3 % means from 2,9 to 3,1 once rounded.

## 5. To add an experiment

1. Engine in `js/motor/<id>.js`, pure, with `nou()` and `valida()`; the state always has `versio`, `pas` and `fets`. Its test in `tests/`, which also checks
   that the numbers quoted in the texts are those of the data; add it to `tests/run-all.js`.
2. Texts: a section in `js/ui/textos.js`, and a line in `experiments` (that is what puts the card on the home page).
3. Screens in `js/ui/<id>.js`: five functions and a call to `Marc.experiment`. Load both files in `index.html`.
4. Show the user the screens before building it, unless he says otherwise.

Ideas, none of them approved: the first two experiments with data the class pastes from a spreadsheet, which never leave the computer; sets of data of the city,
from Open Data BCN (<https://opendata-ajuntament.barcelona.cat/en/node/52>), copied into the repository (check the licence of each).

## 6. Acceptance criteria

- `node tests/run-all.js` green; `tests/navegador/prova.py` without errors.
- Everything that is dragged also works with the arrow keys.
- In `marge`, the value of the city is not on screen, nor in any label for screen readers, before step 5.
- Reloading at any step comes back to the same step.
