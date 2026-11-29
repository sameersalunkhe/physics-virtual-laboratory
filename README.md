# Physics Virtual Laboratory

Interactive browser-based physics lab for undergraduate engineering physics students. No build step, no dependencies: plain HTML, CSS and JavaScript.

## Experiments
1. `ohms-law.html` + `ohm.js`: verification of Ohm's law (live V-I graph, slope = R)
2. `parallel.html` + `parallel.js`: equivalent resistance, parallel combination
3. `series.html` + `series.js`: equivalent resistance, series combination

Shared code: `common.js` (circuit symbols, charts, quiz engine) and `style.css` (theme).

## Run locally
Open `index.html` in a browser.

## Modify an experiment
- Change slider limits or defaults: edit the `<input type="range">` lines (min, max, step, value) in the experiment's HTML file.
- Change the physics or the readings: edit `sim()` and the functions below it in the experiment's JS file.
- Change quiz questions: edit the array passed to `initQuiz(...)` at the bottom of the JS file. Each item is `{q, o:[options], a:index of correct option, e:explanation}`.
- Change theory, procedure or precautions: edit the text in the HTML file.
- Change colours: edit the variables at the top of `style.css`.

## Add a new experiment
1. Copy `series.html` to `new-experiment.html` and `series.js` to `new-experiment.js`; update the title, text and the script tag at the bottom.
2. Add a nav link in the header of each page and a card in `index.html`.
3. Use the helpers in `common.js` (`resistor`, `battery`, `meter`, `wire`, `flowPath`, `barChart`, `initQuiz`) to build the circuit.
4. Commit and push; GitHub Pages republishes automatically within a minute or two.
