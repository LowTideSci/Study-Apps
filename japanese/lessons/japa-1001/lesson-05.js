/* JAPA 1001 · L5 Food & drink
   Lesson data for the Japanese practice app. Every entry keeps its lesson number.
   Kanji must be written as {漢字|reading}. No romaji. */
JP.lesson({
  n: 5,
  course: "JAPA 1001",
  title: "L5 Food & drink",
  short: "Food",

  // New kanji taught in this lesson (the app adds them to the learned list)
  kanji: "魚肉卵水食飲",

  // Vocabulary, one per line: japanese|english|lesson
  vocab: `
たべもの|food|5
のみもの|drink|5
{食|た}べます|to eat|5
{飲|の}みます|to drink|5
ごはん|meal / rice|5
あさごはん|breakfast|5
ひるごはん|lunch|5
ばんごはん|dinner|5
いただきます|said before eating|5
ごちそうさまでした|said after eating|5
きょう|today|5
あした|tomorrow|5
きのう|yesterday|5
{魚|さかな}|fish|5
{肉|にく}|meat|5
ぎゅう{肉|にく}|beef|5
ぶた{肉|にく}|pork|5
とり{肉|にく}|chicken|5
{卵|たまご}|egg|5
やさい|vegetables|5
くだもの|fruit|5
パン|bread|5
りんご|apple|5
バナナ|banana|5
みかん|mandarin orange|5
{水|みず}|water|5
おちゃ|green tea|5
こうちゃ|black tea|5
コーヒー|coffee|5
ジュース|juice|5
ぎゅうにゅう|milk|5
ビール|beer|5
ワイン|wine|5
おさけ|alcohol / sake|5
すき|like|5
だいすき|love|5
まあまあ|so-so|5
きらい|dislike|5
だいきらい|hate|5
いつも|always|5
よく|often|5
ときどき|sometimes|5
あまり|not much / not often (+ negative)|5
ぜんぜん|never / not at all (+ negative)|5
いちばん|the most / number one|5
`,

  // Extra vocabulary from class quizzes: japanese|english|lesson
  vocabMore: `
もちろん|of course|5
けっこうです|no, thank you|5
シリアル|cereal|5
`,

  // Question words: japanese|english|lesson
  questionWords: `
どんな|what kind of?|5
`,

  // Sentences to build, one per line: lesson::tile|tile|tile::English (|| separates other correct orders)
  sentences: `
5::わたし|は|{肉|にく}|が|すきです::I like meat.
5::{魚|さかな}|も|すきです::I also like fish.
5::やさい|は|あまり|すきじゃないです::I don't like vegetables much.
5::なに|が|すきです|か::What do you like?
5::どんな|たべもの|が|すきです|か::What kind of food do you like?
5::いつも|コーヒー|を|{飲|の}みます||コーヒー|を|いつも|{飲|の}みます::I always drink coffee.
5::ときどき|パン|を|{食|た}べます||パン|を|ときどき|{食|た}べます::I sometimes eat bread.
5::ビール|は|ぜんぜん|{飲|の}みません::I never drink beer.
5::あさごはん|は|パン|と|{卵|たまご}|です::Breakfast is bread and eggs.
5::{水|みず}|と|おちゃ|を|{飲|の}みます::I drink water and green tea.
5::いちばん|すきな|のみもの|は|こうちゃ|です::My favourite drink is black tea.
5::すきな|たべもの|は|すし|です::My favourite food is sushi.
5::よく|りんご|を|{食|た}べます|か||りんご|を|よく|{食|た}べます|か::Do you often eat apples?
5::きらいな|たべもの|は|ありますか::Is there a food you dislike?
`,

  // Question and answer pairs: lesson::topic::question::answer::question English::answer English
  qa: `
5::like::なにが すきですか::{肉|にく}が すきです::What do you like?::I like meat.
5::yesno-like::{魚|さかな}が すきですか::いいえ、あまり すきじゃないです::Do you like fish?::No, not very much.
5::dislike::きらいな たべものは ありますか::いいえ、ありません::Is there a food you dislike?::No, there isn't.
5::freq::よく コーヒーを {飲|の}みますか::はい、よく {飲|の}みます::Do you often drink coffee?::Yes, I drink it often.
5::fav::すきな のみものは なんですか::こうちゃです::What's your favourite drink?::Black tea.
`,

  // More question and answer pairs, same format
  qaMore: `
5::offer2::コーヒー、どうですか::いいえ、けっこうです::Would you like some coffee?::No, thank you.
5::breakfast::いつも あさごはんを {食|た}べますか::いいえ、あまり {食|た}べません::Do you always eat breakfast?::No, not often.
5::what-eat::なにを よく {食|た}べますか::ピザを よく {食|た}べます::What do you often eat?::I often eat pizza.
5::kind::どんな のみものが すきですか::おちゃが すきです::What kind of drinks do you like?::I like green tea.
`,

  // Verbs: [ます form, english, lesson, て form or null]
  verbs: [
    ["{食|た}べます","eat",5,null],
    ["{飲|の}みます","drink",5,null],
  ],

  // Put-in-order conversations: [lesson, [lines], title]
  dialogues: [
    [5,["A: いつも あさごはんを {食|た}べますか。","B: いいえ、あさは あまり {食|た}べません。","A: そうですか。ひるごはんは?","B: もちろん ひるごはんは いつも {食|た}べます。","A: なにを よく {食|た}べますか。","B: ピザを よく {食|た}べます。"],"Breakfast and lunch"],
    [5,["A: たべものは なにが すきですか。","B: {肉|にく}が すきです。{魚|さかな}も すきです。","A: やさいは?","B: やさいは すきじゃないです。"],"Likes and dislikes"],
    [5,["A: コーヒー、どうですか。","B: いいえ、けっこうです。","A: じゃあ、おちゃは?","B: はい、いただきます。"],"In the cafeteria"],
  ],

  // Short readings with questions: [lesson, text, English, questions]
  readings: [
    [5,"わたしは {肉|にく}が すきです。{魚|さかな}も すきです。やさいは あまり すきじゃないです。あさごはんは いつも パンと {卵|たまご}です。コーヒーは ぜんぜん {飲|の}みません。おちゃを よく {飲|の}みます。","I like meat. I also like fish. I don't like vegetables much. Breakfast is always bread and eggs. I never drink coffee. I often drink green tea.",[["The writer likes fish.",1],["The writer loves vegetables.",0],["The writer always has bread and eggs for breakfast.",1],["The writer often drinks coffee.",0],["The writer often drinks green tea.",1]]],
    [5,"かわいさんは いつも あさごはんを {食|た}べます。パンを いつも {食|た}べます。ごはんは ぜんぜん {食|た}べません。ぎゅうにゅうは あまり {飲|の}みません。{卵|たまご}を ときどき {食|た}べます。","Kawai-san always eats breakfast. She always eats bread. She never eats rice. She doesn't drink milk much. She sometimes eats eggs.",[["Kawai-san skips breakfast.",0],["She always eats bread.",1],["She often eats rice.",0],["She sometimes eats eggs.",1],["She drinks a lot of milk.",0]]],
  ],

  // Reading passages: [lesson, form, japanese title, English title, lines, questions]
  passages: [
    [5,"conversation","なにが すきですか","What do you like?",[["Aさん","カーラさん、たべものは なにが すきですか。","Carla, what food do you like?"],["カーラ","{魚|さかな}が すきです。すしが だいすきです。","I like fish. I love sushi."],["Aさん","{肉|にく}は?","What about meat?"],["カーラ","{肉|にく}は あまり すきじゃないです。Aさんは?","I don't like meat much. And you?"],["Aさん","わたしは とり{肉|にく}が いちばん すきです。","I like chicken best."]]],
    [5,"diary","きょうの あさごはん","Diary: today's breakfast",[["","きょうの あさごはんは パンと {卵|たまご}でした。","Today's breakfast was bread and eggs."],["","ぎゅうにゅうも {飲|の}みました。","I also drank milk."],["","わたしは いつも あさごはんを {食|た}べます。","I always eat breakfast."],["","きょうは バナナも {食|た}べました。おいしかったです。","Today I also ate a banana. It was delicious."]]],
    [5,"conversation","カフェで","At the café",[["やまだ","コーヒー、どうですか。","Would you like some coffee?"],["Aさん","いいえ、けっこうです。コーヒーは あまり {飲|の}みません。","No, thank you. I don't drink coffee much."],["やまだ","じゃあ、おちゃは?","Then how about green tea?"],["Aさん","はい、いただきます。","Yes, please."]]],
    [5,"blog","わたしの のみもの","Blog: my drinks",[["","わたしは コーヒーが だいすきです。","I love coffee."],["","まいあさ コーヒーを {飲|の}みます。","I drink coffee every morning."],["","こうちゃは ときどき {飲|の}みます。おさけは ぜんぜん {飲|の}みません。","I sometimes drink black tea. I never drink alcohol."],["","みなさんは なにを よく {飲|の}みますか。","What do you all drink often?"]]],
    [5,"conversation","きらいな たべもの","Foods you dislike",[["たなか","マリアさん、きらいな たべものは ありますか。","Maria, is there a food you dislike?"],["マリア","はい、{卵|たまご}が きらいです。","Yes, I dislike eggs."],["たなか","え、そうですか。わたしは {卵|たまご}が だいすきです。","Oh really? I love eggs."],["マリア","たなかさんは きらいな たべものは?","Is there a food you dislike, Tanaka-san?"],["たなか","やさいが あまり すきじゃないです。","I don't like vegetables much."]]],
    [5,"email","ホームステイの おかあさんへ","Email to a homestay mother",[["","おかあさん、はじめまして。Aです。","Dear host mother, nice to meet you. I'm A."],["","わたしは {魚|さかな}と {肉|にく}が すきです。やさいも すきです。","I like fish and meat. I like vegetables too."],["","でも、{卵|たまご}は あまり すきじゃないです。","But I don't like eggs much."],["","あさは いつも コーヒーを {飲|の}みます。","I always drink coffee in the morning."],["","よろしく おねがいします。","I look forward to meeting you."]]],
    [5,"conversation","ひるごはん、どうしますか","What should we do for lunch?",[["マリア","Aさん、ひるごはんは?","A-san, what about lunch?"],["Aさん","まだです。マリアさんは?","Not yet. And you?"],["マリア","わたしも まだです。いっしょに {食|た}べませんか。","Me neither. Want to eat together?"],["Aさん","いいですね。なにが いいですか。","Sounds good. What would be good?"],["マリア","すしは どうですか。","How about sushi?"],["Aさん","すしは たかいです。ラーメンは どうですか。","Sushi is expensive. How about ramen?"],["マリア","ラーメンは あまり すきじゃないです。","I don't like ramen much."],["Aさん","じゃあ、カレーは?","Then curry?"],["マリア","カレー、いいですね。だいすきです。","Curry sounds good. I love it."],["Aさん","じゃあ、カレーやに いきましょう。","Then let's go to the curry shop."]]],
    [5,"conversation","ランゲージ エクスチェンジ","Language exchange café",[["さとう","こんばんは。はじめまして。さとうです。","Good evening. Nice to meet you. I'm Sato."],["Aさん","はじめまして。Aです。よろしく おねがいします。","Nice to meet you. I'm A."],["さとう","Aさんは がくせいですか。","Are you a student?"],["Aさん","はい、だいがくの がくせいです。さとうさんは?","Yes, a university student. And you?"],["さとう","わたしは きょうしです。こうこうの せんせいです。","I'm a teacher. A high school teacher."],["Aさん","そうですか。どこに すんでいますか。","I see. Where do you live?"],["さとう","モントリオールに すんでいます。","I live in Montreal."],["Aさん","わたしの ちちも モントリオールに すんでいます。","My father lives in Montreal too."],["さとう","そうですか。Aさん、のみものは なにが いいですか。","Really? A-san, what would you like to drink?"],["Aさん","コーヒーを おねがいします。","Coffee, please."],["さとう","コーヒーが すきですか。","Do you like coffee?"],["Aさん","はい、だいすきです。いつも {飲|の}みます。","Yes, I love it. I always drink it."],["さとう","わたしは コーヒーは ぜんぜん {飲|の}みません。こうちゃが すきです。","I never drink coffee. I like black tea."],["Aさん","にほんの たべものは なにが すきですか。","What Japanese food do you like?"],["さとう","てんぷらが いちばん すきです。Aさんは?","I like tempura best. And you?"],["Aさん","すしです。でも、すしやは たかいですね。","Sushi. But sushi restaurants are expensive, aren't they."]]],
  ],

  // Build-your-reply scenes (also used by Talk): {key, lesson, jp, en, turns}
  scenes: [
    {"key":"food","lesson":5,"jp":"たべもの・のみもの","en":"Food & drink","turns":[["たべものは なにが すきですか。","What food do you like?",[[["@food","が","すきです"],"I like {food}."],[["@food","が","だいすきです"],"I love {food}."]]],["のみものは?","What about drinks?",[[["@drink","が","すきです"],"I like {drink}."]]],["きらいな たべものは ありますか。","Is there a food you dislike?",[[["はい、","@food","が","きらいです"],"Yes, I dislike {food}."],[["いいえ、","ありません"],"No, there isn't."]]],["よく コーヒーを {飲|の}みますか。","Do you often drink coffee?",[[["はい、","よく","{飲|の}みます"],"Yes, I drink it often."],[["いいえ、","あまり","{飲|の}みません"],"No, not often."],[["いいえ、","ぜんぜん","{飲|の}みません"],"No, never."]]],["あさごはんは いつも {食|た}べますか。","Do you always eat breakfast?",[[["はい、","いつも","{食|た}べます"],"Yes, I always eat it."],[["いいえ、","あまり","{食|た}べません"],"No, not often."]]],["なにを よく {食|た}べますか。","What do you often eat?",[[["@food","を","よく","{食|た}べます"],"I often eat {food}."]]],["すきな のみものは なんですか。","What's your favourite drink?",[[["すきな","のみもの","は","@drink","です"],"My favourite drink is {drink}."]]]]},
  ],

  // Listening conversations: {lesson, jp, en, lines, questions}
  listening: [
    {"lesson":5,"jp":"すきな たべもの","en":"Favourite foods","lines":[["A","カーラさん、たべものは なにが すきですか。","Carla, what food do you like?"],["B","{魚|さかな}が すきです。すしが だいすきです。","I like fish. I love sushi."],["A","{肉|にく}は?","What about meat?"],["B","{肉|にく}は あまり すきじゃないです。","I don't like meat very much."],["A","のみものは?","And drinks?"],["B","こうちゃが すきです。コーヒーは ぜんぜん {飲|の}みません。","I like black tea. I never drink coffee."]],"qs":[["カーラさんは なにが だいすきですか。","What does Carla love?",[["Sushi","すし"],["Meat","{肉|にく}"],["Ramen","ラーメン"],["Curry","カレー"]]],["カーラさんは {肉|にく}が すきですか。","Does Carla like meat?",[["Not very much","あまり すきじゃないです"],["She loves it","だいすきです"],["Yes, she likes it","すきです"],["She hates it","だいきらいです"]]],["カーラさんは よく コーヒーを {飲|の}みますか。","Does Carla often drink coffee?",[["Never","ぜんぜん {飲|の}みません"],["Often","よく {飲|の}みます"],["Sometimes","ときどき {飲|の}みます"],["Always","いつも {飲|の}みます"]]],["カーラさんの すきな のみものは なんですか。","What drink does Carla like?",[["Black tea","こうちゃ"],["Green tea","おちゃ"],["Coffee","コーヒー"],["Juice","ジュース"]]]]},
    {"lesson":5,"jp":"あさごはん","en":"Breakfast in the cafeteria","lines":[["A","いつも あさごはんを {食|た}べますか。","Do you always eat breakfast?"],["B","はい、いつも {食|た}べます。パンと {卵|たまご}を {食|た}べます。","Yes, always. I eat bread and eggs."],["A","のみものは?","And to drink?"],["B","ぎゅうにゅうを {飲|の}みます。ときどき ジュースも {飲|の}みます。","I drink milk. Sometimes I also drink juice."],["A","コーヒー、どうですか。","Would you like some coffee?"],["B","いいえ、けっこうです。","No, thank you."]],"qs":[["Bさんは あさごはんに なにを {食|た}べますか。","What does B eat for breakfast?",[["Bread and eggs","パンと {卵|たまご}"],["Rice and fish","ごはんと {魚|さかな}"],["Cereal","シリアル"],["Fruit","くだもの"]]],["Bさんは いつも なにを {飲|の}みますか。","What does B usually drink?",[["Milk","ぎゅうにゅう"],["Coffee","コーヒー"],["Green tea","おちゃ"],["Water","{水|みず}"]]],["Bさんは ジュースを よく {飲|の}みますか。","How often does B drink juice?",[["Sometimes","ときどき"],["Always","いつも"],["Never","ぜんぜん"],["Often","よく"]]],["Bさんは コーヒーを {飲|の}みますか。","Does B take the coffee?",[["No, thank you","いいえ、けっこうです"],["Yes, please","はい、いただきます"],["Yes, two please","はい、ふたつ ください"],["Yes, with milk","はい、ぎゅうにゅうも ください"]]]]},
  ],

  // Sentence generators: [lesson, () => ({tiles, en})], using the word pools in js/content.js
  templates: [
  [5, () => { const p = pick(T_PEOPLE), f = pick(Math.random() < .6 ? T_FOOD : T_DRINK); return { tiles: [p[0], "は", f[0], "が", "すきです"], en: `${cap(subj(p))} ${s3(p, "like", "likes")} ${f[1]}.` }; }],
  [5, () => { const p = pick(T_PEOPLE), f = pick(T_FOOD.concat(T_DRINK)); return { tiles: [p[0], "は", f[0], "が", "だいすきです"], en: `${cap(subj(p))} ${s3(p, "love", "loves")} ${f[1]}.` }; }],
  [5, () => { const p = pick(T_PEOPLE), f = pick(T_FOOD.concat(T_DRINK)); return { tiles: [p[0], "は", f[0], "が", "きらいです"], en: `${cap(subj(p))} ${s3(p, "dislike", "dislikes")} ${f[1]}.` }; }],
  [5, () => { const p = pick(T_PEOPLE), f = pick(T_FOOD.concat(T_DRINK)); return { tiles: [p[0], "は", f[0], "は", "あまり", "すきじゃないです"], en: `${cap(subj(p))} ${s3(p, "don't", "doesn't")} like ${f[1]} very much.`, noBlank: [3] }; }],
  [5, () => { const p = pick(T_PEOPLE), [a, b] = shuffle(T_FOOD); return { tiles: [p[0], "は", a[0], "と", b[0], "が", "すきです"], en: `${cap(subj(p))} ${s3(p, "like", "likes")} ${a[1]} and ${b[1]}.` }; }],
  [5, () => { const p = pick(T_PEOPLE), f = pick(T_FOOD.concat(T_DRINK)); return { tiles: [p[0], "も", f[0], "が", "すきです"], en: `${cap(subj(p))} also ${s3(p, "like", "likes")} ${f[1]}.` }; }],
  [5, () => { // frequency + eat/drink
    const p = pick(T_PEOPLE), isFood = Math.random() < .6, x = pick(isFood ? T_FOOD : T_DRINK), fr = pick(T_FREQ);
    const v = isFood ? "{食|た}べ" : "{飲|の}み", ven = isFood ? "eat" : "drink";
    if (fr[2]) return { tiles: [p[0], "は", fr[0], x[0], "を", v + "ます"], alts: [[p[0], "は", x[0], "を", fr[0], v + "ます"]], en: `${cap(subj(p))} ${fr[1]} ${s3(p, ven, ven + "s")} ${x[1]}.` };
    const en = fr[0] === "ぜんぜん" ? `${cap(subj(p))} never ${s3(p, ven, ven + "s")} ${x[1]}.` : `${cap(subj(p))} ${s3(p, "don't", "doesn't")} ${ven} ${x[1]} much.`;
    return { tiles: [p[0], "は", x[0], "は", fr[0], v + "ません"], alts: [[p[0], "は", fr[0], x[0], "は", v + "ません"]], en, noBlank: [3] };
  }],
  [5, () => { const m = pick(T_MEAL), [a, b] = shuffle(T_FOOD); return { tiles: [m[0], "は", a[0], "と", b[0], "です"], en: `${cap(m[1])} is ${a[1]} and ${b[1]}.` }; }],
  [5, () => { const f = pick(T_FOOD.concat(T_DRINK)); return { tiles: ["いちばん", "すきな", T_DRINK.includes(f) ? "のみもの" : "たべもの", "は", f[0], "です"], en: `My favourite ${T_DRINK.includes(f) ? "drink" : "food"} is ${f[1]}.` }; }],
  ],
});
