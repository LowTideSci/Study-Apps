# JAPA 1011 lessons

Lessons 9 onward go here, one file per lesson: `lesson-09.js`, `lesson-10.js` and so on.

Each file uses the same layout as the JAPA 1001 files in `../japa-1001/`:

```js
JP.lesson({
  n: 9,
  course: "JAPA 1011",
  title: "L9 ...",
  short: "...",
  kanji: "",   // new kanji taught in this lesson, e.g. "行来"
  vocab: `
にほんご|english|9
`,
  // sentences, qa, verbs, scenes, listening, passages, templates... as needed
});
```

After adding a file, add one line to `japanese/index.html` with the other lesson files:

```html
<script src="lessons/japa-1011/lesson-09.js"></script>
```

New kanji in a lesson's `kanji` line are added to the app's learned list automatically. New lessons switch on automatically for anyone who has used the app before.
