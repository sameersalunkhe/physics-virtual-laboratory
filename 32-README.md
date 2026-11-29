# Physics Virtual Laboratory

Interactive browser-based physics lab for undergraduate engineering physics students. No build step, no dependencies: plain HTML, CSS and JavaScript.

## Experiments
1. `ohms-law.html` + `ohm.js`: verification of Ohm's law (live V-I graph, slope = R)
2. `parallel.html` + `parallel.js`: equivalent resistance, parallel combination
3. `series.html` + `series.js`: equivalent resistance, series combination

Shared code: `common.js` (circuit symbols, charts, quiz engine), `bench.js` (realistic lab bench: power supply, colour-banded resistors, digital meters, wires, key) and `style.css` (theme).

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

## Virtual lab bench (`bench.js`)
Each experiment shows the conventional circuit diagram (left) beside a realistic lab bench (right). Both are redrawn from the same `sim()` state on every change, so the bench meters, the diagram, the calculations, the table and the graphs always agree.
- The power supply knob can be dragged (or use the voltage slider). The plug key opens and closes the circuit (open key: current and voltage drops are zero).
- Resistor colour bands are the standard 4-band code computed from the resistor value (`bands()` in `bench.js`).
- Ohm's law has a meter-connection selector that demonstrates wrong connections (ammeter in parallel, voltmeter in series). Parallel and series have selectors for the ammeter and voltmeter positions.
- Drag-and-drop wiring is not included: wires are drawn automatically from the selected connection.
