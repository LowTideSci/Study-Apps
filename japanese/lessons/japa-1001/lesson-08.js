/* JAPA 1001 · L8 Things in a room / visiting
   Lesson data for the Japanese practice app. Every entry keeps its lesson number.
   Kanji must be written as {漢字|reading}. No romaji. */
JP.lesson({
  n: 8,
  course: "JAPA 1001",
  title: "L8 Things in a room / visiting",
  short: "Rooms",

  // Vocabulary, one per line: japanese|english|lesson
  vocab: `
げんかん|entrance hall|8
おふろ|bath|8
だいどころ|kitchen|8
にわ|garden / yard|8
カップ|cup|8
たな|shelf|8
しゃしん|photo|8
とけい|clock / watch|8
にんぎょう|doll|8
はこ|box|8
ほん|book|8
うえ|on / above|8
した|under / below|8
よこ|beside / next to|8
なか|inside|8
ごめんください|hello, anyone home?|8
いらっしゃい|welcome|8
どうぞ あがって ください|please come in|8
おじゃまします|sorry to disturb you (entering a home)|8
いい へやですね|it's a nice room|8
どうぞ|please (go ahead / here you are)|8
ええと|um... / let me see|8
あのう|excuse me... / um|8
わかりました|I understand / got it|8
`,

  // Sentences to build, one per line: lesson::tile|tile|tile::English (|| separates other correct orders)
  sentences: `
8::カップ|は|たな|の|うえ|です::The cup is on the shelf.
8::とけい|は|ほん|の|よこ|です::The clock is beside the book.
8::いぬ|は|ベッド|の|した|です::The dog is under the bed.
8::ほん|は|はこ|の|なか|です::The book is in the box.
8::トイレ|は|どこ|です|か::Where is the toilet?
8::いい|へや|です|ね::It's a nice room, isn't it.
8::これ|は|かんこく|の|にんぎょう|です::This is a Korean doll.
8::ちち|の|へや|に|たな|が|あります::There is a shelf in my father's room.
8::しゃしん|は|テーブル|の|うえ|です::The photo is on the table.
8::おふろ|は|トイレ|の|よこ|です::The bath is next to the toilet.
`,

  // Question and answer pairs: lesson::topic::question::answer::question English::answer English
  qa: `
8::where::カップは どこですか::たなの うえです::Where is the cup?::It's on the shelf.
8::where2::トイレは どこですか::げんかんの よこです::Where is the toilet?::It's next to the entrance.
8::visit1::ごめんください::いらっしゃい。どうぞ あがって ください::Hello, anyone home?::Welcome. Please come in.
8::visit2::どうぞ あがって ください::おじゃまします::Please come in.::Sorry to disturb you.
8::visit3::おちゃ、どうぞ::いただきます::Here's some tea.::Thank you (before eating/drinking).
8::what::これ、なんですか::にほんの にんぎょうです::What is this?::It's a Japanese doll.
`,

  // Put-in-order conversations: [lesson, [lines], title]
  dialogues: [
    [8,["A: ごめんください。","B: いらっしゃい。どうぞ あがって ください。","A: おじゃまします。","B: おちゃ、どうぞ。","A: いただきます。おいしいですね。"],"Visiting a friend's home"],
    [8,["A: あべさん、カップは どこですか。","B: ええと、カップは たなの うえです。とけいの よこです。","A: たなの うえ、とけいの よこ。あ、わかりました。"],"Where is the cup?"],
  ],

  // Short readings with questions: [lesson, text, English, questions]
  readings: [
    [8,"ちちの へやに たなが あります。フランスの とけいは アメリカの しゃしんの よこです。ちゅうごくの しゃしんは にほんの にんぎょうの うえです。マレーシアの カップは かんこくの にんぎょうの したです。","There is a shelf in my father's room. The French clock is next to the American photo. The Chinese photo is on top of the Japanese doll. The Malaysian cup is under the Korean doll.",[["There is a shelf in the father's room.",1],["The French clock is next to the American photo.",1],["The Chinese photo is under the Japanese doll.",0],["The Malaysian cup is under the Korean doll.",1]]],
  ],

  // Reading passages: [lesson, form, japanese title, English title, lines, questions]
  passages: [
    [8,"conversation","ごめんください","Visiting a friend",[["Aさん","ごめんください。","Hello, anyone home?"],["すずき","いらっしゃい。どうぞ あがって ください。","Welcome. Please come in."],["Aさん","おじゃまします。いい へやですね。","Sorry to disturb you. What a nice room."],["すずき","ありがとう。おちゃ、どうぞ。","Thanks. Here's some tea."],["Aさん","いただきます。","Thank you."]]],
    [8,"conversation","これは なんですか","What's this?",[["Aさん","すずきさん、これは なんですか。","Suzuki-san, what's this?"],["すずき","かんこくの にんぎょうです。","It's a Korean doll."],["Aさん","きれいですね。あれは?","It's pretty. And that one over there?"],["すずき","あれは フランスの とけいです。ともだちの おみやげです。","That's a French clock. A souvenir from a friend."]]],
    [8,"conversation","カップは どこですか","Where's the cup?",[["やまだ","あべさん、カップは どこですか。","Abe-san, where's the cup?"],["あべ","テーブルの うえです。","It's on the table."],["やまだ","テーブルの うえ… ありません。","On the table... it's not there."],["あべ","じゃあ、たなの うえです。とけいの よこです。","Then it's on the shelf, next to the clock."],["やまだ","あ、ありました。ありがとう。","Oh, found it. Thanks."]]],
    [8,"note","ルームメイトへの メモ","Note to a roommate",[["","マイクさん、わたしの ねこは いま はこの なかです。","Mike, my cat is in the box right now."],["","ねこの ごはんは だいどころの たなの うえです。","The cat's food is on the kitchen shelf."],["","{水|みず}は テーブルの したです。","The water is under the table."],["","よろしく おねがいします。A","Thanks a lot. A"]]],
    [8,"email","ちちの へや","Email: my father's room",[["","ゆいさん、この しゃしんを みて ください。ちちの へやです。","Yui, please look at this photo. It's my father's room."],["","たなの うえに とけいが あります。","There's a clock on the shelf."],["","とけいの よこに しゃしんが あります。","There's a photo next to the clock."],["","たなの したに はこが あります。はこの なかに ほんが あります。","There's a box under the shelf. There are books in the box."]]],
    [8,"conversation","ねこは どこ?","Where's the cat?",[["マリア","Aさん、ねこは どこですか。","A-san, where's the cat?"],["Aさん","ベッドの したですか。","Under the bed?"],["マリア","いいえ、いません。","No, she's not there."],["Aさん","ソファの うえは?","On the sofa?"],["マリア","いません。あ、はこの なかに います。","Not there. Oh, she's in the box."],["Aさん","かわいいですね。","How cute."]]],
    [8,"conversation","トイレは どこですか","Where's the washroom?",[["Aさん","すみません、トイレは どこですか。","Excuse me, where's the washroom?"],["すずき","げんかんの よこです。","Next to the entrance."],["Aさん","ありがとうございます。","Thank you."],["すずき","おふろは だいどころの よこです。","The bath is next to the kitchen."]]],
    [8,"conversation","すずきさんの いえ","At Suzuki-san's home",[["Aさん","ごめんください。","Hello, anyone home?"],["すずき","いらっしゃい。どうぞ あがって ください。","Welcome. Please come in."],["Aさん","おじゃまします。","Sorry to disturb you."],["すずき","こちらは リビングです。","This is the living room."],["Aさん","ひろいですね。あの しゃしんは なんですか。","It's spacious. What's that photo?"],["すずき","かぞくの しゃしんです。","It's a photo of my family."],["Aさん","この おとこのこは だれですか。","Who is this boy?"],["すずき","むすこです。ななさいです。","My son. He's seven."],["すずき","おちゃ、どうぞ。","Here's some tea."],["Aさん","いただきます。あのう、トイレは どこですか。","Thank you. Um, where's the washroom?"],["すずき","げんかんの よこです。","Next to the entrance."],["Aさん","ありがとうございます。","Thank you."]]],
    [8,"blog","わたしの へやの ツアー","Blog: a tour of my room",[["","きょうは わたしの へやを しょうかいします。","Today I'll show you my room."],["","へやは {小|ちい}さいです。でも、きれいです。","The room is small, but clean."],["","まどの よこに ベッドが あります。","There's a bed next to the window."],["","ベッドの うえに ねこが います。","There's a cat on the bed."],["","つくえの うえに とけいと カップが あります。","There's a clock and a cup on the desk."],["","つくえの したに はこが あります。","There's a box under the desk."],["","はこの なかに ほんが あります。","There are books in the box."],["","たなの うえに にほんの にんぎょうが あります。","There's a Japanese doll on the shelf."],["","ともだちの おみやげです。","It's a souvenir from a friend."],["","テレビは ありません。","There's no TV."]]],
    [8,"conversation","にちようびの ごご","A Sunday afternoon visit",[["Aさん","ごめんください。","Hello, anyone home?"],["やまだ","あ、Aさん。いらっしゃい。どうぞ あがって ください。","Oh, A-san. Welcome. Please come in."],["Aさん","おじゃまします。いい いえですね。","Sorry to disturb you. What a nice home."],["やまだ","ありがとう。{古|ふる}いです。でも、ひろいです。","Thanks. It's old, but spacious."],["Aさん","へやは いくつ ありますか。","How many rooms are there?"],["やまだ","よっつ あります。わしつも あります。","Four. There's a Japanese-style room too."],["Aさん","わあ、たたみですね。","Wow, tatami."],["やまだ","Aさん、コーヒーと おちゃと どちらが いいですか。","A-san, which would you like, coffee or green tea?"],["Aさん","おちゃを おねがいします。","Green tea, please."],["やまだ","はい、どうぞ。","Here you go."],["Aさん","いただきます。あのう、あれは なんですか。","Thank you. Um, what's that over there?"],["やまだ","フランスの とけいです。むすめの おみやげです。","It's a French clock. A souvenir from my daughter."],["Aさん","むすめさんは フランスに すんでいますか。","Does your daughter live in France?"],["やまだ","はい、パリに すんでいます。エンジニアです。","Yes, she lives in Paris. She's an engineer."],["Aさん","すごいですね。","Amazing."],["やまだ","Aさん、ばんごはんも {食|た}べませんか。","A-san, won't you stay for dinner too?"],["Aさん","いいんですか。ありがとうございます。","Are you sure? Thank you."]]],
  ],

  // Build-your-reply scenes (also used by Talk): {key, lesson, jp, en, turns}
  scenes: [
    {"key":"visit","lesson":8,"jp":"ともだちの いえ","en":"Visiting a friend","turns":[["いらっしゃい。どうぞ あがって ください。","Welcome. Please come in.",[[["おじゃまします"],"Sorry to disturb you."]]],["これは わたしの へやです。","This is my room.",[[["いい","へや","です","ね"],"It's a nice room."]]],["おちゃ、どうぞ。","Here's some tea.",[[["いただきます"],"Thank you (before eating/drinking)."]]],["これ、なんですか。","What's this? (you're holding a souvenir)",[[["@from","の","@item","です"],"It's a {from} {item}."]]],["カップは どこですか。","(Now your friend is visiting YOU.) Where's the cup?",[[["@big","の","@pos","です"],"It's {pos} the {big}."]]],["トイレは どこですか。","(Your friend asks you.) Where's the toilet?",[[["@room","の","よこ","です"],"It's next to {room}."]]]]},
  ],

  // Listening conversations: {lesson, jp, en, lines, questions}
  listening: [
    {"lesson":8,"jp":"ともだちの いえで","en":"At a friend's home","lines":[["B","ごめんください。","Hello, anyone home?"],["A","いらっしゃい。どうぞ あがって ください。","Welcome. Please come in."],["B","おじゃまします。いい へやですね。","Sorry to disturb you. What a nice room."],["A","ありがとう。おちゃ、どうぞ。","Thanks. Here's some tea."],["B","いただきます。あのう、これは なんですか。","Thank you. Um, what's this?"],["A","かんこくの にんぎょうです。","It's a Korean doll."],["B","きれいですね。","It's pretty."]],"qs":[["Bさんは なにを {飲|の}みますか。","What does B get to drink?",[["Tea","おちゃ"],["Coffee","コーヒー"],["Juice","ジュース"],["Water","{水|みず}"]]],["これは なんですか。","What is the object?",[["A Korean doll","かんこくの にんぎょう"],["A Japanese doll","にほんの にんぎょう"],["A Korean clock","かんこくの とけい"],["A French photo","フランスの しゃしん"]]],["「どうぞ あがって ください」。Bさんは なんと いいましたか。","\"Please come in.\" What did B say?",[["Sorry to disturb you","おじゃまします"],["Thank you for the meal","ごちそうさまでした"],["Welcome","いらっしゃい"],["See you later","じゃあ また"]]],["へやは どうですか。Bさんは なんと いいましたか。","What did B say about the room?",[["It's a nice room","いい へやですね"],["It's a big room","{大|おお}きい へやですね"],["It's dark","くらいですね"],["It's new","{新|あたら}しいですね"]]]]},
    {"lesson":8,"jp":"カップは どこですか","en":"Where is the cup?","lines":[["A","あべさん、カップは どこですか。","Abe-san, where's the cup?"],["B","ええと、カップは たなの うえです。","Um, the cup is on the shelf."],["A","たなの うえ…","On the shelf..."],["B","とけいの よこです。","It's next to the clock."],["A","あ、わかりました。ほんは?","Oh, got it. And the book?"],["B","ほんは はこの なかです。","The book is in the box."]],"qs":[["カップは どこですか。","Where is the cup?",[["On the shelf","たなの うえ"],["Under the shelf","たなの した"],["In the box","はこの なか"],["On the table","テーブルの うえ"]]],["カップは なんの よこですか。","What is the cup next to?",[["The clock","とけい"],["The photo","しゃしん"],["The doll","にんぎょう"],["The book","ほん"]]],["ほんは どこですか。","Where is the book?",[["In the box","はこの なか"],["On the shelf","たなの うえ"],["Under the bed","ベッドの した"],["Next to the clock","とけいの よこ"]]]]},
  ],

  // Sentence generators: [lesson, () => ({tiles, en})], using the word pools in js/content.js
  templates: [
  [8, () => { const s = pick(T_SMALL), b = pick(T_BIG), p = pick(T_POS); return { tiles: [s[0], "は", b[0], "の", p[0], "です"], en: `The ${s[1]} is ${p[1]} the ${b[1]}.` }; }],
  [8, () => { const s = pick(T_SMALL.filter(x => x[0] !== "はこ")); return { tiles: [s[0], "は", "はこ", "の", "なか", "です"], en: `The ${s[1]} is in the box.` }; }],
  [8, () => { const s = pick(T_SMALL.concat(T_BIG)); return { tiles: [s[0], "は", "どこ", "です", "か"], en: `Where is the ${s[1]}?` }; }],
  [8, () => { const c = pick([["にほん", "Japanese"], ["かんこく", "Korean"], ["フランス", "French"], ["ちゅうごく", "Chinese"], ["カナダ", "Canadian"]]), t = pick([["にんぎょう", "doll"], ["とけい", "clock"], ["しゃしん", "photo"], ["カップ", "cup"]]); return { tiles: ["これ", "は", c[0], "の", t[0], "です"], en: `This is a ${c[1]} ${t[1]}.` }; }],
  ],
});
