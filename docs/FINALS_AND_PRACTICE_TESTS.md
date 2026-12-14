# Finals study planner and practice tests

## For students

**Finals study planner** (`#/finals`)
1. Add each final: the class, date, your grade now, what the final is worth, and the grade you want.
2. See the score you need on it.
3. Pick your study days and minutes. You get a list of what to study each day.

It's on the home page, signed in or not, and in the account menu. Using it needs a free account.

**Practice test** (`#/practice-test`), for AP Physics C
1. Pick Mechanics, E&M or both. Tick whole units, or open a unit to pick topics.
2. Pick the number of multiple-choice (up to 60) and free-response questions (up to 8), and the time: exam pace, your own minutes, or no timer.
3. Pick "Like a real test" or "Mostly my weak points". Weak points open up after you miss something.
4. Take it. Answers stay hidden until you finish. Leaving pauses the clock.
5. See your score, your weak topics with links to the lessons, and every question explained. You score your own free response with the guide.

## Limits

- Units 7, 11, 12 and 13 have no built-in questions yet. They show "Questions are coming", unless the server has some.
- Tests are saved on one device only, the newest 20. Missed skills are saved to the student's progress.
- The result is a plain score, not a guessed AP score.

## Links to send

- All of E&M: `#/practice-test?c=ap-physics-c-em`
- All of Mechanics: `#/practice-test?c=ap-physics-c-mech`
- Chosen topics: `#/practice-test?t=8.1,8.3,9.2`

These fill in the topics. Each student still gets different questions.

## For developers

- `js/content/practice-test.js`: picks questions, time and scoring. `js/views/practice-test.js`: the pages.
- `js/views/finals.js`: the planner and its home card. Visitor version: `js/views/home.js`.
- A new free-response question needs its topics in `FRQ_TOPICS`. A new E&M question that isn't on its lesson's main topic goes in `EM_BY_NAME`.
- Tests: `node tests/practice-test.test.js`.
