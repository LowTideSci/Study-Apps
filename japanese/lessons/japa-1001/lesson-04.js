/* JAPA 1001 · L4 Family
   Lesson data for the Japanese practice app. Every entry keeps its lesson number.
   Kanji must be written as {漢字|reading}. No romaji. */
JP.lesson({
  n: 4,
  course: "JAPA 1001",
  title: "L4 Family",
  short: "Family",

  // Vocabulary, one per line: japanese|english|lesson
  vocab: `
かぞく|family|4
ちち|(my) father|4
はは|(my) mother|4
りょうしん|parents|4
おとうさん|(someone's) father|4
おかあさん|(someone's) mother|4
きょうだい|brothers and sisters|4
あに|(my) older brother|4
あね|(my) older sister|4
おとうと|(my) younger brother|4
いもうと|(my) younger sister|4
おにいさん|(someone's) older brother|4
おねえさん|(someone's) older sister|4
そふ|(my) grandfather|4
そぼ|(my) grandmother|4
おじいさん|(someone's) grandfather|4
おばあさん|(someone's) grandmother|4
おっと|(my) husband|4
つま|(my) wife|4
ごしゅじん|(someone's) husband|4
おくさん|(someone's) wife|4
こども|child|4
まご|grandchild|4
むすこ|(my) son|4
むすめ|(my) daughter|4
あかちゃん|baby|4
おとこのこ|boy|4
おんなのこ|girl|4
おとこのひと|man|4
おんなのひと|woman|4
ペット|pet|4
ひとりで|alone|4
ひとり|one person|4
ふたり|two people|4
さんにん|three people|4
よにん|four people|4
ごにん|five people|4
なんにん|how many people?|4
なんさい|how old?|4
おいくつですか|how old are you? (polite)|4
かっこいいですね|cool / good-looking, isn't he|4
おわかいですね|you look young|4
かわいいですね|it's cute|4
きれいですね|it's pretty / clean|4
この|this ~ (near me)|4
その|that ~ (near you)|4
あの|that ~ over there|4
どの|which ~ ?|4
これ|this one|4
それ|that one|4
あれ|that one over there|4
どれ|which one?|4
ここ|here|4
そこ|there|4
あそこ|over there|4
どこ|where?|4
だれ|who?|4
`,

  // Extra vocabulary from class quizzes: japanese|english|lesson
  vocabMore: `
おおさか|Osaka|4
ひろしま|Hiroshima|4
おきなわ|Okinawa|4
ごかぞく|(someone's) family|4
ごりょうしん|(someone's) parents|4
ごきょうだい|(someone's) siblings|4
おとうとさん|(someone's) younger brother|4
いもうとさん|(someone's) younger sister|4
おこさん|(someone's) child|4
むすこさん|(someone's) son|4
むすめさん|(someone's) daughter|4
ろくにん|six people|4
`,

  // Question words: japanese|english|lesson
  questionWords: `
なに|what?|4
いつ|when?|4
どう|how?|4
`,

  // Sentences to build, one per line: lesson::tile|tile|tile::English (|| separates other correct orders)
  sentences: `
4::かぞく|は|よにん|です::There are four people in my family.
4::この|ひと|は|だれ|です|か::Who is this person?
4::この|ひと|は|わたし|の|はは|です::This person is my mother.
4::おとうと|は|ななさい|です::My younger brother is seven.
4::あの|ひと|は|せんせい|です::That person over there is a teacher.
4::それ|は|わたし|の|ほん|です::That is my book.
4::ごかぞく|は|なんにん|です|か::How many people are in your family?
`,

  // Question and answer pairs: lesson::topic::question::answer::question English::answer English
  qa: `
4::family::ごかぞくは なんにんですか::よにんです::How many people are in your family?::Four.
4::who::このひとは だれですか::わたしの ははです::Who is this person?::It's my mother.
4::age::おいくつですか::にじゅうごさいです::How old are you?::I'm 25.
`,

  // More question and answer pairs, same format
  qaMore: `
4::live::どこに すんでいますか::きょうとに すんでいます::Where do you live?::I live in Kyoto.
4::photo::この おとこのひとは だれですか::あにです::Who is this man?::He's my older brother.
4::compliment::いもうとは ななさいです::かわいいですね::My younger sister is seven.::She's cute!
`,

  // い-adjectives: [japanese, english, lesson]
  adjectives: [
    ["かわいい","cute",4],
  ],

  // Put-in-order conversations: [lesson, [lines], title]
  dialogues: [
    [4,["A: この おとこのひとは ともだちですか。","B: いいえ、ともだちじゃないです。あにです。","A: おにいさんですか。どこに すんでいますか。","B: トロントに すんでいます。","A: おしごとは?","B: エンジニアです。"],"Talking about a photo"],
    [4,["A: ごかぞくは なんにんですか。","B: よにんです。ちちと ははと いもうとと わたしです。","A: いもうとさんは おいくつですか。","B: じゅっさいです。","A: かわいいですね。"],"Family"],
  ],

  // Short readings with questions: [lesson, text, English, questions]
  readings: [
    [4,"わたしの かぞくは よにんです。ちちと ははと いもうとと わたしです。ちちは かいしゃいんです。ははは せんせいです。いもうとは じゅっさいです。","There are four people in my family: my father, my mother, my younger sister and me. My father is an office worker. My mother is a teacher. My younger sister is ten.",[["There are four people in the family.",1],["The writer has an older brother.",0],["The father is an office worker.",1],["The mother is a student.",0],["The younger sister is ten.",1]]],
  ],

  // Reading passages: [lesson, form, japanese title, English title, lines, questions]
  passages: [
    [4,"speech","わたしの かぞく","My family (class presentation)",[["","わたしの かぞくは よにんです。","There are four people in my family."],["","ちちと ははと あねと わたしです。","My father, my mother, my older sister and me."],["","ちちは こうむいんです。ははは せんせいです。","My father is a civil servant. My mother is a teacher."],["","あねは トロントに すんでいます。かいしゃいんです。","My older sister lives in Toronto. She's an office worker."]]],
    [4,"conversation","かぞくの しゃしん","A family photo",[["たなか","これは かぞくの しゃしんですか。","Is this a family photo?"],["Aさん","はい、そうです。","Yes, it is."],["たなか","この おとこのひとは だれですか。","Who is this man?"],["Aさん","あにです。にじゅうごさいです。","My older brother. He's 25."],["たなか","かっこいいですね。この おんなのこは?","He's cool. And this girl?"],["Aさん","いもうとです。じゅっさいです。","My younger sister. She's 10."],["たなか","かわいいですね。","She's cute!"]]],
    [4,"conversation","ごかぞくは?","Your family?",[["Aさん","やまださん、ごかぞくは なんにんですか。","Yamada-san, how many people are in your family?"],["やまだ","ごにんです。つまと むすこと むすめと ははです。","Five. My wife, my son, my daughter and my mother."],["Aさん","おこさんは おいくつですか。","How old are your children?"],["やまだ","むすこは ななさいです。むすめは ごさいです。","My son is seven. My daughter is five."],["Aさん","そうですか。どこに すんでいますか。","I see. Where do you live?"],["やまだ","おおさかに すんでいます。","We live in Osaka."]]],
    [4,"email","ゆいさんへ","Email to a pen pal",[["","ゆいさん、こんにちは。Aです。","Hi Yui, it's A."],["","わたしの そふと そぼは モントリオールに すんでいます。","My grandfather and grandmother live in Montreal."],["","ふたりは げんきです。いえに いぬと ねこが います。","They're both well. They have a dog and a cat at home."],["","ゆいさんの かぞくは なんにんですか。","How many people are in your family, Yui?"],["","じゃあ また。A","See you. A"]]],
    [4,"conversation","ペットが いますか","Do you have a pet?",[["マリア","Aさん、ペットが いますか。","A-san, do you have a pet?"],["Aさん","はい、ねこが います。なまえは ミミです。","Yes, I have a cat. Her name is Mimi."],["マリア","かわいいですね。なんさいですか。","Cute! How old is she?"],["Aさん","さんさいです。マリアさんは?","She's three. And you, Maria?"],["マリア","いぬが います。","I have a dog."]]],
    [4,"speech","わたしの かぞくと いえ","Presentation: my family and home",[["","はじめまして。Aです。","Nice to meet you. I'm A."],["","カナダの バンクーバーから きました。","I'm from Vancouver, Canada."],["","いま きょうとに すんでいます。","I live in Kyoto now."],["","わたしの かぞくは よにんです。","There are four people in my family."],["","ちちは モントリオールの かいしゃいんです。","My father is an office worker in Montreal."],["","ははは こうむいんです。","My mother is a civil servant."],["","あねは トロントに すんでいます。","My older sister lives in Toronto."],["","わたしは アパートに ともだちと すんでいます。","I live in an apartment with a friend."],["","ねこが います。なまえは ミミです。","There's a cat. Her name is Mimi."],["","どうぞ よろしく おねがいします。","Pleased to meet you."]]],
    [4,"conversation","{新|あたら}しい クラスメート","A new classmate",[["Aさん","はじめまして。Aです。","Nice to meet you. I'm A."],["キム","はじめまして。キムです。","Nice to meet you. I'm Kim."],["Aさん","キムさん、おくには どちらですか。","Kim, what country are you from?"],["キム","かんこくです。Aさんは?","Korea. And you?"],["Aさん","カナダです。キムさんは なにごが できますか。","Canada. What languages can you speak?"],["キム","かんこくごと えいごが できます。","Korean and English."],["Aさん","すごいですね。ごかぞくは?","Amazing. And your family?"],["キム","さんにんです。ははと あにと わたしです。","Three. My mother, my older brother and me."],["Aさん","おにいさんは どこに すんでいますか。","Where does your brother live?"],["キム","ソウルに すんでいます。こうむいんです。","He lives in Seoul. He's a civil servant."],["Aさん","そうですか。よろしく おねがいします。","I see. Nice to meet you."]]],
  ],

  // Build-your-reply scenes (also used by Talk): {key, lesson, jp, en, turns}
  scenes: [
    {"key":"family","lesson":4,"jp":"かぞく","en":"Family","turns":[["ごかぞくは なんにんですか。","How many people are in your family?",[[["かぞく","は","@famcount","です"],"There are {famcount} people in my family."]]],["この ひとは だれですか。","Who is this person?",[[["わたし","の","@fam","です"],"It's my {fam}."]]],["おいくつですか。","How old are they?",[[["@age","です"],"They're {age}."]]],["どこに すんでいますか。","Where do they live?",[[["@place","に","すんでいます"],"They live in {place}."]]],["おしごとは?","What's their job?",[[["@job","です"],"They're {job}."]]],["ごきょうだいは いますか。","Do you have brothers or sisters?",[[["はい、","@fam","が","います"],"Yes, I have a {fam}."],[["いいえ、","いません"],"No, I don't."]]]]},
  ],

  // Listening conversations: {lesson, jp, en, lines, questions}
  listening: [
    {"lesson":4,"jp":"かぞくの しゃしん","en":"A family photo","lines":[["A","これは かぞくの しゃしんですか。","Is this a family photo?"],["B","はい、そうです。わたしの かぞくは ごにんです。","Yes. There are five people in my family."],["A","この おとこのひとは だれですか。","Who is this man?"],["B","あにです。トロントに すんでいます。","My older brother. He lives in Toronto."],["A","おにいさんの おしごとは?","What's your brother's job?"],["B","こうむいんです。","He's a civil servant."],["A","この おんなのこは?","And this girl?"],["B","いもうとです。じゅっさいです。","My younger sister. She's ten."],["A","かわいいですね。","She's cute!"]],"qs":[["Bさんの かぞくは なんにんですか。","How many people are in B's family?",[["Five","ごにん"],["Four","よにん"],["Three","さんにん"],["Six","ろくにん"]]],["おにいさんは どこに すんでいますか。","Where does the older brother live?",[["Toronto","トロント"],["Montreal","モントリオール"],["Tokyo","とうきょう"],["Osaka","おおさか"]]],["おにいさんの しごとは なんですか。","What is the older brother's job?",[["A civil servant","こうむいん"],["An engineer","エンジニア"],["A teacher","せんせい"],["A student","がくせい"]]],["いもうとさんは なんさいですか。","How old is the younger sister?",[["10","じゅっさい"],["7","ななさい"],["8","はっさい"],["20","にじゅっさい"]]]]},
    {"lesson":4,"jp":"やまださんの かぞく","en":"Yamada-san's family","lines":[["A","やまださん、ごかぞくは?","Yamada-san, tell me about your family?"],["B","つまと こどもが ふたりです。","My wife and two children."],["A","おこさんは おいくつですか。","How old are your children?"],["B","むすこは ななさいです。むすめは ごさいです。","My son is seven. My daughter is five."],["A","どこに すんでいますか。","Where do you live?"],["B","おおさかに すんでいます。","We live in Osaka."]],"qs":[["やまださんは こどもが なんにん いますか。","How many children does Yamada-san have?",[["Two","ふたり"],["One","ひとり"],["Three","さんにん"],["Four","よにん"]]],["むすこさんは なんさいですか。","How old is the son?",[["7","ななさい"],["5","ごさい"],["8","はっさい"],["10","じゅっさい"]]],["やまださんの かぞくは どこに すんでいますか。","Where does Yamada-san's family live?",[["Osaka","おおさか"],["Tokyo","とうきょう"],["Hiroshima","ひろしま"],["Okinawa","おきなわ"]]]]},
  ],

  // Sentence generators: [lesson, () => ({tiles, en})], using the word pools in js/content.js
  templates: [
  [4, () => { const c = pick(T_FAMCOUNT); return { tiles: ["わたし", "の", "かぞく", "は", c[0], "です"], en: `There are ${c[1]} people in my family.` }; }],
  [4, () => { const f = pick(T_FAM); return { tiles: ["この", "ひと", "は", "わたし", "の", f[0], "です"], en: `This person is my ${f[1]}.` }; }],
  [4, () => { const f = pick(T_FAM), a = pick(T_AGE); return { tiles: [f[0], "は", a[0], "です"], en: `My ${f[1]} is ${a[1]} years old.` }; }],
  [4, () => { const f = pick(T_FAM), pl = pick(T_PLACES); return { tiles: [f[0], "は", pl[0], "に", "すんでいます"], en: `My ${f[1]} lives in ${pl[1]}.` }; }],
  [4, () => { const f = pick(T_FAM.filter(x => x[0] !== "ともだち")), j = pick(T_JOB); return { tiles: [f[0], "は", j[0], "です"], en: `My ${f[1]} is ${j[1]}.` }; }],
  ],
});
