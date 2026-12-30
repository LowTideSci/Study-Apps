/* JAPA 1001 · L3 About me
   Lesson data for the Japanese practice app. Every entry keeps its lesson number.
   Kanji must be written as {漢字|reading}. No romaji. */
JP.lesson({
  n: 3,
  course: "JAPA 1001",
  title: "L3 About me",
  short: "About me",

  // Vocabulary, one per line: japanese|english|lesson
  vocab: `
わたし|I / me|3
なまえ|name|3
くに|country|3
まち|town / city|3
にほん|Japan|3
にほんじん|Japanese person|3
にほんご|Japanese language|3
えいご|English (language)|3
フランスご|French (language)|3
カナダ|Canada|3
カナダじん|Canadian person|3
アメリカ|America|3
イギリス|England / UK|3
イタリア|Italy|3
インド|India|3
ちゅうごく|China|3
かんこく|South Korea|3
インドネシア|Indonesia|3
エジプト|Egypt|3
オーストラリア|Australia|3
スペイン|Spain|3
タイ|Thailand|3
ドイツ|Germany|3
ハンガリー|Hungary|3
フィリピン|Philippines|3
ブラジル|Brazil|3
フランス|France|3
ベトナム|Vietnam|3
マレーシア|Malaysia|3
メキシコ|Mexico|3
ロシア|Russia|3
はじめまして|nice to meet you|3
よろしく おねがいします|pleased to meet you|3
どちらからですか|where are you from?|3
できます|can do|3
できません|can't do|3
すこし|a little|3
むずかしいです|it's difficult|3
おもしろいです|it's interesting|3
べんきょうちゅうです|I'm (in the middle of) studying it|3
がくせい|student|3
せんせい|teacher|3
`,

  // Extra vocabulary from class quizzes: japanese|english|lesson
  vocabMore: `
そうですか|I see / is that so?|3
ちがいます|that's wrong / no, it isn't|3
すごいですね|wow, amazing|3
ともだち|friend|3
だいがく|university|3
きょうとだいがく|Kyoto University|3
かいしゃいん|office worker|3
こうむいん|civil servant|3
エンジニア|engineer|3
きょうし|teacher (job title)|3
アメリカじん|American person|3
ちゅうごくじん|Chinese person|3
かんこくじん|Korean person|3
ちゅうごくご|Chinese (language)|3
かんこくご|Korean (language)|3
ドイツご|German (language)|3
スペインご|Spanish (language)|3
アラビアご|Arabic (language)|3
バンクーバー|Vancouver|3
きょうと|Kyoto|3
モントリオール|Montreal|3
トロント|Toronto|3
`,

  // Question words: japanese|english|lesson
  questionWords: `
どちら|which way? / where? (polite)|3
`,

  // Sentences to build, one per line: lesson::tile|tile|tile::English (|| separates other correct orders)
  sentences: `
3::わたし|は|カナダじん|です::I am Canadian.
3::わたし|の|なまえ|は|A|です::My name is A.
3::くに|は|カナダ|です::My country is Canada.
3::にほんご|が|すこし|できます::I can speak a little Japanese.
3::えいご|が|できます|か::Can you speak English?
3::フランスご|も|できます::I can also speak French.
3::にほんご|は|おもしろいです::Japanese is interesting.
3::やまださん|は|にほんじん|です|か::Is Yamada-san Japanese?
`,

  // Question and answer pairs: lesson::topic::question::answer::question English::answer English
  qa: `
3::name::おなまえは?::Aです::What's your name?::I'm A.
3::country::おくには どちらですか::カナダです::What country are you from?::Canada.
3::can::にほんごが できますか::はい、すこし できます::Can you speak Japanese?::Yes, a little.
3::study::にほんごは どうですか::むずかしいです。でも、おもしろいです::How is Japanese?::It's difficult. But it's interesting.
`,

  // More question and answer pairs, same format
  qaMore: `
3::job::おしごとは?::こうむいんです::What's your job?::I'm a civil servant.
3::student::がくせいですか::はい、がくせいです::Are you a student?::Yes, I am a student.
3::school::どこの だいがくの がくせいですか::きょうとだいがくの がくせいです::Which university are you a student at?::I'm a student at Kyoto University.
3::lang::なにごが できますか::えいごと フランスごが できます::What languages can you speak?::I can speak English and French.
3::origin::どちらからですか::カナダの バンクーバーからです::Where are you from?::From Vancouver, Canada.
3::nat::カナダじんですか::はい、そうです::Are you Canadian?::Yes, that's right.
`,

  // い-adjectives: [japanese, english, lesson]
  adjectives: [
    ["むずかしい","difficult",3],
    ["おもしろい","interesting",3],
  ],

  // Verbs: [ます form, english, lesson, て form or null]
  verbs: [
    ["できます","can do",3,null],
  ],

  // Put-in-order conversations: [lesson, [lines], title]
  dialogues: [
    [3,["A: はじめまして。Aです。","B: はじめまして。やまだです。","A: やまださん、おくには?","B: にほんです。Aさんは?","A: カナダです。どうぞ よろしく。"],"Meeting someone new"],
    [3,["A: にほんごが できますか。","B: はい、すこし できます。","A: そうですか。えいごは?","B: えいごは できません。"],"What languages can you speak?"],
    [3,["A: おしごとは?","B: がくせいです。きょうとだいがくの がくせいです。","A: そうですか。わたしも がくせいです。","B: どうぞ よろしく おねがいします。"],"Jobs"],
  ],

  // Short readings with questions: [lesson, text, English, questions]
  readings: [
    [3,"カーラさんは カナダじんです。えいごと フランスごが できます。にほんの だいがくの がくせいです。にほんごも すこし できます。","Carla is Canadian. She can speak English and French. She is a student at a Japanese university. She can also speak a little Japanese.",[["Carla is Canadian.",1],["Carla can speak French.",1],["Carla is a teacher.",0],["Carla can't speak any Japanese.",0],["Carla is a university student in Japan.",1]]],
    [3,"ヤンさんは ちゅうごくじんです。にほんの かいしゃの エンジニアです。ちゅうごくごと にほんごが できます。えいごは できません。","Yang-san is Chinese. He is an engineer at a Japanese company. He can speak Chinese and Japanese. He can't speak English.",[["Yang-san is Japanese.",0],["Yang-san is an engineer.",1],["Yang-san can speak English.",0],["Yang-san can speak Japanese.",1]]],
  ],

  // Reading passages: [lesson, form, japanese title, English title, lines, questions]
  passages: [
    [3,"speech","じこしょうかい","My self-introduction (in class)",[["","はじめまして。Aです。","Nice to meet you. I'm A."],["","カナダじんです。きょうとに すんでいます。","I'm Canadian. I live in Kyoto."],["","きょうとだいがくの がくせいです。","I'm a student at Kyoto University."],["","えいごと フランスごが できます。にほんごは すこし できます。","I can speak English and French. I can speak a little Japanese."],["","どうぞ よろしく おねがいします。","Pleased to meet you."]]],
    [3,"conversation","はじめまして","Meeting someone new",[["さとう","はじめまして。さとうです。","Nice to meet you. I'm Sato."],["マリア","はじめまして。マリアです。","Nice to meet you. I'm Maria."],["さとう","マリアさん、おくには どちらですか。","Maria, what country are you from?"],["マリア","メキシコです。さとうさんは?","Mexico. And you?"],["さとう","にほんです。おおさかから きました。","Japan. I came from Osaka."],["マリア","そうですか。よろしく おねがいします。","I see. Nice to meet you."]]],
    [3,"conversation","おしごとは?","What's your job?",[["Aさん","ヤンさん、おしごとは?","Yang-san, what's your job?"],["ヤン","エンジニアです。にほんの かいしゃの エンジニアです。","I'm an engineer at a Japanese company."],["Aさん","すごいですね。えいごが できますか。","Amazing. Can you speak English?"],["ヤン","いいえ、あまり できません。ちゅうごくごと にほんごが できます。","No, not really. I can speak Chinese and Japanese."]]],
    [3,"profile","ともだち ぼしゅう","Language-exchange profile",[["","こんにちは。アンナです。ドイツじんです。","Hello. I'm Anna. I'm German."],["","トロントに すんでいます。しごとは せんせいです。","I live in Toronto. I'm a teacher."],["","ドイツごと えいごが できます。","I can speak German and English."],["","にほんごは べんきょうちゅうです。むずかしいです。でも、おもしろいです。","I'm studying Japanese. It's difficult, but interesting."],["","にほんじんの ともだち、メッセージを ください。","Japanese friends, please send me a message."]]],
    [3,"conversation","なにごが できますか","What languages can you speak?",[["キム","Aさんは なにごが できますか。","A-san, what languages can you speak?"],["Aさん","えいごと フランスごが できます。","I can speak English and French."],["キム","すごいですね。にほんごは?","Amazing. And Japanese?"],["Aさん","すこし できます。でも、むずかしいです。","A little. But it's difficult."],["キム","わたしは かんこくごと えいごが できます。","I can speak Korean and English."]]],
  ],

  // Build-your-reply scenes (also used by Talk): {key, lesson, jp, en, turns}
  scenes: [
    {"key":"intro","lesson":3,"jp":"じこしょうかい","en":"Introducing yourself","turns":[["はじめまして。やまだです。おなまえは?","Nice to meet you. I'm Yamada. What's your name?",[[["はじめまして。","@name","です"],"Nice to meet you. I'm {name}."]]],["おくには どちらですか。","What country are you from?",[[["くに","は","@country","です"],"My country is {country}."]]],["おしごとは?","What's your job?",[[["わたし","は","@job","です"],"I'm {job}."]]],["なにごが できますか。","What languages can you speak?",[[["@lang","と","@lang2","が","できます"],"I can speak {lang} and {lang2}."],[["@lang","が","すこし","できます"],"I can speak a little {lang}."]]],["にほんごは どうですか。","How is Japanese?",[[["むずかしいです。","でも、","おもしろいです"],"It's difficult. But it's interesting."]]],["どこに すんでいますか。","Where do you live?",[[["@place","に","すんでいます"],"I live in {place}."]]]]},
  ],

  // Listening conversations: {lesson, jp, en, lines, questions}
  listening: [
    {"lesson":3,"jp":"はじめまして","en":"Meeting a new classmate","lines":[["A","はじめまして。たなかです。どうぞ よろしく。","Nice to meet you. I'm Tanaka."],["B","はじめまして。マリアです。よろしく おねがいします。","Nice to meet you. I'm Maria. Pleased to meet you."],["A","マリアさん、おくには どちらですか。","Maria, what country are you from?"],["B","メキシコです。","Mexico."],["A","そうですか。おしごとは?","I see. What's your job?"],["B","がくせいです。きょうとだいがくの がくせいです。","I'm a student at Kyoto University."],["A","にほんごが できますか。","Can you speak Japanese?"],["B","はい、すこし できます。えいごと スペインごも できます。","Yes, a little. I can also speak English and Spanish."]],"qs":[["マリアさんの くには どこですか。","What is Maria's country?",[["Mexico","メキシコ"],["Spain","スペイン"],["America","アメリカ"],["Japan","にほん"]]],["マリアさんの しごとは なんですか。","What is Maria's job?",[["A student","がくせい"],["A teacher","せんせい"],["An office worker","かいしゃいん"],["An engineer","エンジニア"]]],["マリアさんは なにごが できますか。","What languages can Maria speak?",[["A little Japanese, plus English and Spanish","にほんごが すこし。えいごと スペインごも"],["Only Spanish","スペインご"],["Japanese and French","にほんごと フランスご"],["English and Chinese","えいごと ちゅうごくご"]]]]},
    {"lesson":3,"jp":"ヤンさん","en":"Yang-san's job","lines":[["A","あのう、ヤンさんは ちゅうごくじんですか。","Um, Yang-san, are you Chinese?"],["B","はい、そうです。","Yes, that's right."],["A","おしごとは?","What's your job?"],["B","エンジニアです。にほんの かいしゃの エンジニアです。","I'm an engineer at a Japanese company."],["A","えいごが できますか。","Can you speak English?"],["B","いいえ、できません。かんこくごも できません。","No, I can't. I can't speak Korean either."]],"qs":[["ヤンさんは なにじんですか。","What nationality is Yang-san?",[["Chinese","ちゅうごくじん"],["Korean","かんこくじん"],["Japanese","にほんじん"],["Canadian","カナダじん"]]],["ヤンさんの しごとは なんですか。","What is Yang-san's job?",[["An engineer","エンジニア"],["A student","がくせい"],["A teacher","せんせい"],["A civil servant","こうむいん"]]],["ヤンさんは えいごが できますか。","Can Yang-san speak English?",[["No, he can't.","いいえ、できません"],["Yes, he can.","はい、できます"],["Yes, a little.","はい、すこし できます"],["Yes, and Korean too.","はい、かんこくごも できます"]]]]},
  ],

  // Sentence generators: [lesson, () => ({tiles, en})], using the word pools in js/content.js
  templates: [
  [3, () => { const p = pick(T_PEOPLE), n = pick(T_NAT); return { tiles: [p[0], "は", n[0], "です"], en: `${cap(subj(p))} ${s3(p, "am", "is")} ${n[1]}.` }; }],
  [3, () => { const p = pick(T_PEOPLE), j = pick(T_JOB); return { tiles: [p[0], "は", j[0], "です"], en: `${cap(subj(p))} ${s3(p, "am", "is")} ${j[1]}.` }; }],
  [3, () => { const p = pick(T_PEOPLE), j = pick(T_JOB); return { tiles: [p[0], "は", j[0], "じゃないです"], en: `${cap(subj(p))} ${s3(p, "am not", "is not")} ${j[1]}.` }; }],
  [3, () => { const p = pick(T_PEOPLE), l = pick(T_LANG); return { tiles: [p[0], "は", l[0], "が", "できます"], en: `${cap(subj(p))} can speak ${l[1]}.` }; }],
  [3, () => { const p = pick(T_PEOPLE), l = pick(T_LANG); return { tiles: [p[0], "は", l[0], "が", "すこし", "できます"], en: `${cap(subj(p))} can speak a little ${l[1]}.` }; }],
  [3, () => { const p = pick(T_PEOPLE), l = pick(T_LANG); return { tiles: [p[0], "は", l[0], "は", "できません"], en: `${cap(subj(p))} can't speak ${l[1]}.`, noBlank: [3] }; }],
  [3, () => { const [a, b] = shuffle(T_LANG); const p = pick(T_PEOPLE); return { tiles: [p[0], "は", a[0], "と", b[0], "が", "できます"], en: `${cap(subj(p))} can speak ${a[1]} and ${b[1]}.` }; }],
  [3, () => { const p = pick(T_PEOPLE.filter(x => !x[2])); const l = pick(T_LANG); return { tiles: [p[0], "は", l[0], "が", "できます", "か"], en: `Can ${p[1]} speak ${l[1]}?` }; }],
  ],
});
