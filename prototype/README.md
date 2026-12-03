# Medha Town: interactive app prototype

A Bengali-first, mobile-first React prototype of the Medha Town study app. It is a working visual prototype with sample data and simulated AI responses; there is no backend yet.

**Open it:** `dist/medha-town.html` is a single self-contained page (React is bundled in). Open it in any browser; at phone width it fills the screen, on a laptop it shows inside a phone frame with a screen index beside it.

## Screens
- Home dashboard: daily goal ring, streak and level, quick actions, today's tasks, daily challenge, weekly chart
- AI Teacher: chat with typed answers, AI-drawn diagrams, steps, formulas, follow-ups (simpler, example, quiz, save to notes), photo and voice input (simulated)
- Lessons: six interactive labs (Pythagoras, quadratic graph, trigonometry, Newton's 2nd law, Ohm's law, atomic structure), each with a challenge and an AI-generated quiz
- Study Planner: week strip, timeline, add/delete tasks, AI routine builder, focus timer that keeps running across screens
- Brain Map: subject mastery maps with drill-down, revision actions, AI mind map for any topic
- Smart Notes: search, filter, pin, edit, scan-from-photo, AI summary, flashcards and quiz
- Exam Arena: quick quiz, timed model tests, live battle against a bot, weak-topic practice, leaderboard, results with review
- Profile and Settings: level, stats, activity heatmap, mastery, badges, theme, text size, daily goal, AI explanation style, notifications, offline download, reset, login screen

## Develop
```
npm install
npm run build   # writes dist/medha-town.html
```
Source lives in `src/` (`main.jsx` app shell and navigation, `screens/`, `diagrams.jsx`, `quiz.jsx`, `data.js` sample content, `styles.css` design tokens).
