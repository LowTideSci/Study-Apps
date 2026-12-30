/* JAPA 1001 · L2 Classroom language
   Lesson data for the Japanese practice app. Every entry keeps its lesson number.
   Kanji must be written as {漢字|reading}. No romaji. */
JP.lesson({
  n: 2,
  course: "JAPA 1001",
  title: "L2 Classroom language",
  short: "Classroom",

  // Vocabulary, one per line: japanese|english|lesson
  vocab: `
きいて ください|please listen|2
いって ください|please say it|2
みて ください|please look|2
よんで ください|please read|2
かいて ください|please write|2
ペアで はなして ください|please talk in pairs|2
ページを あけて ください|please open to page ...|2
もう いちど いって ください|please say that again|2
もう すこし ゆっくり いって ください|please speak a little more slowly|2
たすけて|help me|2
おしえて ください|please tell me|2
てつだって ください|please give me a hand|2
わかります|I understand|2
わかりません|I don't understand|2
まだです|not yet|2
おくれます|to be late|2
やすみます|to be absent / take a rest|2
`,

  // Verbs: [ます form, english, lesson, て form or null]
  verbs: [
    ["わかります","understand",2,null],
    ["やすみます","rest / be absent",2,null],
    ["おくれます","be late",2,null],
    ["ききます","listen",2,"きいて"],
    ["いいます","say",2,"いって"],
    ["みます","look / watch",2,"みて"],
    ["よみます","read",2,"よんで"],
    ["かきます","write",2,"かいて"],
    ["はなします","talk",2,"はなして"],
    ["あけます","open",2,"あけて"],
    ["おしえます","tell / teach",2,"おしえて"],
    ["てつだいます","help",2,"てつだって"],
    ["みせます","show",2,"みせて"],
    ["かします","lend",2,"かして"],
  ],

  // Reading passages: [lesson, form, japanese title, English title, lines, questions]
  passages: [
    [2,"conversation","きょうしつで","In the classroom",[["せんせい","みなさん、にじゅっページを あけて ください。","Everyone, please open to page 20."],["Aさん","すみません、もう いちど いって ください。","Sorry, please say that again."],["せんせい","にじゅっページです。","Page 20."],["Aさん","あ、はい。わかりました。","Oh, OK. Got it."],["せんせい","じゃあ、きいて ください。","OK, please listen."]]],
    [2,"conversation","ほんを わすれました","I forgot my book",[["Aさん","あっ、ほんを わすれました。","Oh no, I forgot my book."],["マリア","だいじょうぶですか。","Are you OK?"],["Aさん","すみません、ほんを みせて ください。","Sorry, please show me your book."],["マリア","はい、どうぞ。","Sure, here."],["Aさん","ありがとうございます。","Thank you."]]],
    [2,"conversation","どういう いみですか","What does it mean?",[["Aさん","せんせい、「ペット」って どういう いみですか。","Teacher, what does \"petto\" mean?"],["せんせい","いぬや ねこです。","Dogs, cats and so on."],["Aさん","ああ、わかりました。ありがとうございます。","Ah, I understand. Thank you."],["せんせい","いいえ。","You're welcome."]]],
  ],

  // Listening conversations: {lesson, jp, en, lines, questions}
  listening: [
    {"lesson":2,"jp":"きょうしつで","en":"In the classroom","lines":[["A","みなさん、おはようございます。","Good morning, everyone."],["B","おはようございます。","Good morning."],["A","きょうは にじゅっページを あけて ください。","Today, please open to page 20."],["B","すみません、もう いちど いって ください。","Sorry, please say that again."],["A","にじゅっページです。","It's page 20."],["B","はい、わかりました。","OK, I understand."],["A","じゃあ、ペアで はなして ください。","OK, please talk in pairs."]],"qs":[["なんページを あけますか。","Which page do they open?",[["Page 20","にじゅっページ"],["Page 10","じゅっページ"],["Page 12","じゅうにページ"],["Page 2","にページ"]]],["Bさんは せんせいに なんと いいましたか。","What did B say to the teacher?",[["Please say that again.","もう いちど いって ください"],["Please speak more slowly.","もう すこし ゆっくり いって ください"],["I forgot my book.","ほんを わすれました"],["Excuse me for leaving first.","おさきに しつれいします"]]],["あさですか、よるですか。","Is it morning or night?",[["Morning","あさ"],["Night","よる"],["Noon","ひる"],["Evening","ばん"]]]]},
  ],
});
