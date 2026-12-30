/* JAPA 1001 · L1 Greetings & first words
   Lesson data for the Japanese practice app. Every entry keeps its lesson number.
   Kanji must be written as {漢字|reading}. No romaji. */
JP.lesson({
  n: 1,
  course: "JAPA 1001",
  title: "L1 Greetings & first words",
  short: "Greetings",

  // Vocabulary, one per line: japanese|english|lesson
  vocab: `
こんにちは|hello / good afternoon|1
こんばんは|good evening|1
おはようございます|good morning (polite)|1
さようなら|goodbye|1
じゃあ また|see you later|1
ありがとうございます|thank you (polite)|1
おねがいします|please|1
だいじょうぶです|it's okay / no worries|1
すみません|excuse me / sorry|1
ごめんなさい|I'm sorry (sincere apology)|1
おさきに しつれいします|excuse me for leaving before you|1
おつかれさまでした|good work today|1
おげんきですか|how are you?|1
はい、げんきです|yes, I'm well|1
あまり げんきじゃないです|I'm not very well|1
あさ|morning|1
ひる|daytime / noon|1
よる|night|1
いぬ|dog|1
ねこ|cat|1
うみ|sea|1
やま|mountain|1
ふじさん|Mt. Fuji|1
ざっし|magazine|1
とうきょう|Tokyo|1
シャツ|shirt|1
カメラ|camera|1
シャワー|shower|1
`,

  // Extra vocabulary from class quizzes: japanese|english|lesson
  vocabMore: `
はい|yes|1
いいえ|no|1
ピアノ|piano|1
パーティー|party|1
`,

  // Question and answer pairs: lesson::topic::question::answer::question English::answer English
  qa: `
1::greet::おげんきですか::はい、げんきです::How are you?::Yes, I'm well.
1::greet::おさきに しつれいします::おつかれさまでした::Excuse me for leaving first.::Good work today.
`,

  // Reading passages: [lesson, form, japanese title, English title, lines, questions]
  passages: [
    [1,"conversation","あさの あいさつ","Morning greetings",[["たなか","Aさん、おはようございます。","Good morning, A-san."],["Aさん","あ、たなかさん。おはようございます。","Oh, Tanaka-san. Good morning."],["たなか","おげんきですか。","How are you?"],["Aさん","はい、げんきです。たなかさんは?","I'm well. And you?"],["たなか","あまり げんきじゃないです。きょうは テストです。","Not so great. I have a test today."],["Aさん","そうですか。がんばって ください。","I see. Good luck."]]],
    [1,"conversation","しごとの あと","After work",[["すずき","やまださん、おさきに しつれいします。","Yamada-san, excuse me for leaving first."],["やまだ","あ、すずきさん。おつかれさまでした。","Oh, Suzuki-san. Good work today."],["すずき","おつかれさまでした。じゃあ また あした。","Good work today. See you tomorrow."],["やまだ","はい、また あした。","Yes, see you tomorrow."]]],
    [1,"conversation","ばんの あいさつ","Evening greetings",[["おおの","Aさん、こんばんは。","Good evening, A-san."],["Aさん","こんばんは。おおのさん、きょうは ありがとうございました。","Good evening. Ono-san, thank you for today."],["おおの","いいえ、だいじょうぶです。","Oh, no problem."],["Aさん","じゃあ、さようなら。","Well, goodbye."],["おおの","さようなら。","Goodbye."]]],
  ],
});
