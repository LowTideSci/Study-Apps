/* JAPA 1001 · L6 Where do you eat?
   Lesson data for the Japanese practice app. Every entry keeps its lesson number.
   Kanji must be written as {漢字|reading}. No romaji. */
JP.lesson({
  n: 6,
  course: "JAPA 1001",
  title: "L6 Where do you eat?",
  short: "Eating out",

  // Vocabulary, one per line: japanese|english|lesson
  vocab: `
すし|sushi|6
そば|soba noodles|6
うどん|udon noodles|6
ラーメン|ramen|6
てんぷら|tempura|6
カレー|curry|6
ハンバーガー|hamburger|6
サンドイッチ|sandwich|6
ピザ|pizza|6
みせ|shop / restaurant|6
すしや|sushi restaurant|6
ラーメンや|ramen shop|6
うどんや|udon shop|6
おいしい|delicious|6
まずい|tastes bad|6
やすい|cheap|6
たかい|expensive|6
はやい|fast / early|6
おそい|slow / late|6
あまい|sweet|6
からい|spicy|6
しょっぱい|salty|6
すっぱい|sour|6
にがい|bitter|6
あつい|hot|6
つめたい|cold (to the touch)|6
ひとつ|one (thing)|6
ふたつ|two (things)|6
みっつ|three (things)|6
よっつ|four (things)|6
いつつ|five (things)|6
むっつ|six (things)|6
ななつ|seven (things)|6
やっつ|eight (things)|6
ここのつ|nine (things)|6
とお|ten (things)|6
いくつ|how many?|6
じかん|time|6
おかね|money|6
どうですか|how about it? / how is it?|6
どうでしたか|how was it?|6
どうしてですか|why?|6
`,

  // Question words: japanese|english|lesson
  questionWords: `
どうして|why?|6
`,

  // Sentences to build, one per line: lesson::tile|tile|tile::English (|| separates other correct orders)
  sentences: `
6::どこ|で|ひるごはん|を|{食|た}べます|か||ひるごはん|を|どこ|で|{食|た}べます|か::Where do you eat lunch?
6::うどんや|で|{食|た}べます::I eat at the udon shop.
6::ラーメン|は|やすいです::Ramen is cheap.
6::この|みせ|は|たかくないです::This shop isn't expensive.
6::すし|は|おいしかったです::The sushi was delicious.
6::コーヒー|を|ふたつ|ください::Two coffees, please.
6::カレー|は|からいです::Curry is spicy.
6::ピザ|は|どうですか::How about pizza?
6::ラーメンや|に|いきます::I go to the ramen shop.
6::じかん|が|ありません::I don't have time.
6::おかね|も|ありません::I don't have money either.
`,

  // Question and answer pairs: lesson::topic::question::answer::question English::answer English
  qa: `
6::place::どこで ひるごはんを {食|た}べますか::うどんやで {食|た}べます::Where do you eat lunch?::I eat at the udon shop.
6::past::ラーメンは どうでしたか::おいしかったです::How was the ramen?::It was delicious.
6::why::どうしてですか::やすいですから::Why?::Because it's cheap.
6::order::いくつですか::ふたつ ください::How many?::Two, please.
6::offer::ピザは どうですか::いいですね::How about pizza?::Sounds good.
`,

  // More question and answer pairs, same format
  qaMore: `
6::howwas::すしは どうでしたか::たかかったです。でも、おいしかったです::How was the sushi?::It was expensive, but delicious.
`,

  // い-adjectives: [japanese, english, lesson]
  adjectives: [
    ["おいしい","delicious",6],
    ["まずい","tastes bad",6],
    ["やすい","cheap",6],
    ["たかい","expensive",6],
    ["はやい","fast",6],
    ["おそい","slow",6],
    ["あまい","sweet",6],
    ["からい","spicy",6],
    ["あつい","hot",6],
    ["つめたい","cold",6],
  ],

  // Verbs: [ます form, english, lesson, て form or null]
  verbs: [
    ["いきます","go",6,null],
  ],

  // Put-in-order conversations: [lesson, [lines], title]
  dialogues: [
    [6,["A: きょう どこで ひるごはんを {食|た}べますか。","B: うどんやで {食|た}べます。","A: うどんやは どうですか。","B: やすいです。おいしいです。","A: じゃあ、わたしも いきます。"],"Where do you eat lunch?"],
  ],

  // Short readings with questions: [lesson, text, English, questions]
  readings: [
    [6,"たなかさんは よく ラーメンやで ひるごはんを {食|た}べます。ラーメンは やすいです。はやいです。でも、すしやは たかいですから、あまり いきません。","Tanaka-san often eats lunch at the ramen shop. Ramen is cheap. It's fast. But the sushi restaurant is expensive, so he doesn't go there much.",[["Tanaka-san often eats lunch at a ramen shop.",1],["Ramen is expensive.",0],["Ramen is fast.",1],["Tanaka-san often goes to the sushi restaurant.",0]]],
  ],

  // Reading passages: [lesson, form, japanese title, English title, lines, questions]
  passages: [
    [6,"conversation","ラーメンやで","At the ramen shop",[["てんいん","いらっしゃい。","Welcome."],["Aさん","すみません、ラーメンを ふたつ ください。","Excuse me, two ramen please."],["てんいん","はい。のみものは?","OK. Anything to drink?"],["Aさん","おちゃを ひとつと ビールを ひとつ ください。","One green tea and one beer, please."],["てんいん","はい、どうぞ。","OK, here you go."]]],
    [6,"conversation","どこで たべますか","Where are you eating?",[["マリア","Aさん、きょう どこで ひるごはんを {食|た}べますか。","A-san, where are you eating lunch today?"],["Aさん","カレーやで {食|た}べます。","At the curry shop."],["マリア","カレーやですか。どうしてですか。","The curry shop? Why?"],["Aさん","はやいですから。そして、おいしいです。","Because it's fast. And it's delicious."],["マリア","じゃあ、わたしも いきます。","Then I'll come too."]]],
    [6,"diary","うどんや","Diary: the udon shop",[["","きのう ともだちと うどんやに いきました。","Yesterday I went to an udon shop with a friend."],["","うどんと てんぷらを {食|た}べました。","I ate udon and tempura."],["","うどんは あつかったです。てんぷらは おいしかったです。","The udon was hot. The tempura was delicious."],["","あまり たかくなかったです。また いきます。","It wasn't very expensive. I'll go again."]]],
    [6,"review","ラーメンやの レビュー","Restaurant review",[["","だいがくの ちかくの ラーメンやは やすいです。","The ramen shop near the university is cheap."],["","そして、はやいです。","And it's fast."],["","ラーメンは すこし しょっぱいです。でも、おいしいです。","The ramen is a little salty. But it's delicious."],["","わたしは よく ここで ひるごはんを {食|た}べます。","I often eat lunch here."]]],
    [6,"conversation","すしは どうでしたか","How was the sushi?",[["たなか","きのう すしやに いきましたか。","Did you go to the sushi restaurant yesterday?"],["Aさん","はい、いきました。","Yes, I did."],["たなか","どうでしたか。","How was it?"],["Aさん","たかかったです。でも、とても おいしかったです。","It was expensive. But very delicious."],["たなか","いいですね。","Nice."]]],
    [6,"conversation","ピザや","At the pizza place",[["てんいん","いらっしゃい。","Welcome."],["マリア","ピザを ひとつ ください。","One pizza, please."],["てんいん","はい。のみものは?","OK. Anything to drink?"],["マリア","ジュースを ふたつ ください。","Two juices, please."],["てんいん","はい、どうぞ。","OK, here you go."]]],
    [6,"conversation","ラーメンやで ばんごはん","Dinner at the ramen shop",[["てんいん","いらっしゃい。","Welcome."],["Aさん","すみません、ラーメンを ひとつ ください。","Excuse me, one ramen please."],["マリア","わたしは カレーを ひとつ ください。","One curry for me, please."],["てんいん","はい。のみものは?","OK. Anything to drink?"],["Aさん","ビールを ひとつ ください。","One beer, please."],["マリア","わたしは {水|みず}で だいじょうぶです。","Water is fine for me."],["てんいん","はい、どうぞ。","OK, here you go."],["Aさん","いただきます。","Let's eat."],["マリア","カレーは すこし からいです。でも、おいしいです。","The curry is a little spicy. But it's delicious."],["Aさん","ラーメンも おいしいです。そして、やすいです。","The ramen is delicious too. And it's cheap."],["マリア","ごちそうさまでした。","Thank you for the meal."]]],
    [6,"diary","きょうの たべもの","Diary: what I ate today",[["","きょうは あさ パンと {卵|たまご}を {食|た}べました。","This morning I ate bread and eggs."],["","コーヒーも {飲|の}みました。","I drank coffee too."],["","ひるごはんは だいがくの ちかくの うどんやで {食|た}べました。","I ate lunch at the udon shop near the university."],["","うどんは やすかったです。そして、はやかったです。","The udon was cheap. And fast."],["","ばんごはんは ともだちと すしやに いきました。","For dinner I went to a sushi restaurant with a friend."],["","すしは たかかったです。","The sushi was expensive."],["","でも、とても おいしかったです。","But it was very delicious."],["","{魚|さかな}が だいすきです。また いきます。","I love fish. I'll go again."],["","あしたは やさいを {食|た}べます。","Tomorrow I'll eat vegetables."]]],
    [6,"diary","しゅうまつ","Diary: my weekend",[["","どようびは ともだちの いえに いきました。","On Saturday I went to my friend's home."],["","ともだちの いえは マンションです。{新|あたら}しいです。","My friend's home is a condo. It's new."],["","へやは ひろかったです。そして、あかるかったです。","The rooms were spacious. And bright."],["","ひるごはんは いえで {食|た}べました。","We ate lunch at home."],["","ともだちの おかあさんの カレーでした。","It was my friend's mother's curry."],["","すこし からかったです。でも、おいしかったです。","It was a little spicy. But delicious."],["","にちようびは ひとりで ラーメンやに いきました。","On Sunday I went to a ramen shop alone."],["","ラーメンを ひとつと ビールを ひとつ たのみました。","I ordered one ramen and one beer."],["","ラーメンは しょっぱかったです。","The ramen was salty."],["","でも、やすかったです。","But it was cheap."],["","よるは いえで ほんを よみました。","In the evening I read a book at home."],["","{水|みず}を たくさん {飲|の}みました。","I drank lots of water."],["","いい しゅうまつでした。","It was a good weekend."]]],
    [6,"conversation","すしやで","At the sushi restaurant",[["てんいん","いらっしゃい。","Welcome."],["Aさん","すみません、ふたりです。","Excuse me, two people."],["てんいん","はい、どうぞ。","Sure, this way."],["マリア","Aさん、なにを {食|た}べますか。","A-san, what will you eat?"],["Aさん","すしを {食|た}べます。マリアさんは?","Sushi. And you?"],["マリア","わたしは {魚|さかな}が あまり すきじゃないです。","I don't like fish much."],["Aさん","じゃあ、てんぷらは どうですか。","Then how about tempura?"],["マリア","てんぷら、いいですね。","Tempura sounds good."],["Aさん","すみません、すしを ひとつと てんぷらを ひとつ ください。","Excuse me, one sushi and one tempura, please."],["てんいん","はい。のみものは?","OK. Anything to drink?"],["マリア","おちゃを ふたつ ください。","Two green teas, please."],["Aさん","いただきます。","Let's eat."],["マリア","てんぷらは あついです。でも、おいしいです。","The tempura is hot. But it's delicious."],["Aさん","すしも おいしいです。ちょっと たかいですね。","The sushi is delicious too. A little expensive, though."],["マリア","ごちそうさまでした。","Thank you for the meal."]]],
  ],

  // Build-your-reply scenes (also used by Talk): {key, lesson, jp, en, turns}
  scenes: [
    {"key":"eatout","lesson":6,"jp":"どこで たべますか","en":"Eating out","turns":[["きょう どこで ひるごはんを {食|た}べますか。","Where will you eat lunch today?",[[["@shop","で","{食|た}べます"],"I'll eat at {shop}."]]],["すきな レストランは どこですか。","What's your favourite restaurant?",[[["すきな","レストラン","は","@shop","です"],"My favourite restaurant is {shop}."]]],["どうしてですか。","Why?",[[["@why","ですから"],"Because {why}."]]],["なにを {食|た}べますか。","What will you eat?",[[["@shopfood","を","{食|た}べます"],"I'll eat {shopfood}."]]],["いくつですか。","How many?",[[["@count","ください"],"{count}, please."]]],["どうでしたか。","How was it?",[[["@howwas"],"{howwas}."]]]]},
  ],

  // Listening conversations: {lesson, jp, en, lines, questions}
  listening: [
    {"lesson":6,"jp":"ラーメンやで","en":"Ordering at a ramen shop","lines":[["A","いらっしゃい。","Welcome."],["B","すみません、ラーメンを ふたつ ください。","Excuse me, two ramen, please."],["A","はい、ラーメン ふたつですね。のみものは?","OK, two ramen. Anything to drink?"],["B","おちゃを ひとつと ビールを ひとつ ください。","One green tea and one beer, please."],["A","はい。どうぞ。","OK. Here you go."],["A","ラーメンは どうでしたか。","How was the ramen?"],["B","おいしかったです。やすかったです。","It was delicious. And it was cheap."]],"qs":[["Bさんは なにを {食|た}べますか。","What is B going to eat?",[["Two ramen","ラーメン ふたつ"],["Two udon","うどん ふたつ"],["One ramen","ラーメン ひとつ"],["Two sushi","すし ふたつ"]]],["のみものは なんですか。","What did B get to drink?",[["One green tea and one beer","おちゃ ひとつと ビール ひとつ"],["Two beers","ビール ふたつ"],["Two green teas","おちゃ ふたつ"],["A coffee and a juice","コーヒーと ジュース"]]],["ラーメンは どうでしたか。","How was the ramen?",[["Delicious and cheap","おいしかったです。やすかったです"],["Expensive","たかかったです"],["Spicy","からかったです"],["It tasted bad","まずかったです"]]]]},
    {"lesson":6,"jp":"どこで たべますか","en":"Where are you eating lunch?","lines":[["A","きょう どこで ひるごはんを {食|た}べますか。","Where are you eating lunch today?"],["B","カレーやで {食|た}べます。","At the curry shop."],["A","カレーやですか。どうしてですか。","The curry shop? Why?"],["B","はやいですから。おいしいです。","Because it's fast. And it's delicious."],["A","わたしは すしやに いきます。","I'm going to the sushi restaurant."],["B","すしやは たかいですね。","The sushi restaurant is expensive, isn't it."],["A","はい。でも、おいしいです。","Yes. But it's delicious."]],"qs":[["Bさんは どこで ひるごはんを {食|た}べますか。","Where does B eat lunch?",[["The curry shop","カレーや"],["The sushi restaurant","すしや"],["The ramen shop","ラーメンや"],["The udon shop","うどんや"]]],["どうしてですか。","Why?",[["Because it's fast","はやいですから"],["Because it's cheap","やすいですから"],["Because it's big","{大|おお}きいですから"],["Because it's new","{新|あたら}しいですから"]]],["Aさんは どこに いきますか。","Where is A going?",[["The sushi restaurant","すしや"],["The curry shop","カレーや"],["The soba shop","そばや"],["The pizza place","ピザや"]]],["すしやは どうですか。","What is the sushi restaurant like?",[["Expensive but delicious","たかいです。でも、おいしいです"],["Cheap and fast","やすいです。はやいです"],["Slow","おそいです"],["Not delicious","おいしくないです"]]]]},
  ],

  // Sentence generators: [lesson, () => ({tiles, en})], using the word pools in js/content.js
  templates: [
  [6, () => { const p = pick(T_PEOPLE), s = pick(T_SHOP), m = pick(T_MEAL); return { tiles: [p[0], "は", s[0], "で", m[0], "を", "{食|た}べます"], alts: [[p[0], "は", m[0], "を", s[0], "で", "{食|た}べます"]], en: `${cap(subj(p))} ${s3(p, "eat", "eats")} ${m[1]} at ${s[1]}.` }; }],
  [6, () => { const p = pick(T_PEOPLE), s = pick(T_SHOP); return { tiles: [p[0], "は", s[0], "に", "いきます"], en: `${cap(subj(p))} ${s3(p, "go", "goes")} to ${s[1]}.` }; }],
  [6, () => { const f = pick(T_FOOD), a = pick(T_FOODADJ), pl = PLURAL(f[1]); return { tiles: ["この", f[0], "は", a[0] + "です"], en: `${pl ? "These" : "This"} ${f[1]} ${pl ? "are" : "is"} ${a[1]}.` }; }],
  [6, () => { const f = pick(T_FOOD), a = pick(T_FOODADJ), pl = PLURAL(f[1]); return { tiles: ["この", f[0], "は", a[0].slice(0, -1) + "くないです"], en: `${pl ? "These" : "This"} ${f[1]} ${pl ? "aren't" : "isn't"} ${a[1]}.` }; }],
  [6, () => { const f = pick(T_FOOD), a = pick(T_FOODADJ); return { tiles: [f[0], "は", a[0].slice(0, -1) + "かったです"], en: `The ${f[1]} ${PLURAL(f[1]) ? "were" : "was"} ${a[1]}.` }; }],
  [6, () => { const x = pick(T_ORDER), c = pick(T_COUNT); return { tiles: [x[0], "を", c[0], "ください"], en: `${cap(c[1])} ${c[0] === "ひとつ" ? x[1] : x[2]}, please.` }; }],
  ],
});
