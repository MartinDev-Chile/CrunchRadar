# Crunch Radar

Helps students see an impossible week before it arrives. Add exams and assignments step by step, and it shows whether the work fits, the last safe day to start each one, and which single deadline is most worth asking a teacher to move.

Made for Cosmo Hacks 2026, College+ division. Theme: Tech for Student & Community Life.

**Run:** open `index.html` in a browser. Nothing to install. English and Spanish.
**Test:** `node --test` (Node 18 or later)

## How it works
- The app asks one question at a time: what it is, its name, the date, and how hard it is (easy 2 h, medium 5 h, hard 10 h, very hard 20 h, or your own number).
- Work is placed as late as possible, starting from the last deadline, within the student's daily study hours.
- What does not fit is the smallest possible shortfall. A test compares it with the theoretical minimum on 300 random cases.
- It then tries moving each deadline by 2, 4 or 7 days, suggests the single move that helps most, and writes a message for the teacher.
- Data stays in the browser. There are no accounts and no server.

## Files
- `index.html`: the page and the step-by-step questions
- `logic.js`: the planning calculations
- `logic.test.js`: automatic tests

## Limits
The hours per difficulty level are starting estimates, not measured averages.

## Use of AI
Claude (Anthropic) proposed the initial idea and wrote the code, tests and texts. The author chose the project, tested it, and directed the redesign: the step-by-step questions, the cards for added items, and the difficulty levels. The app itself does not use AI.
