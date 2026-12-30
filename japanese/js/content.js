/* Shared content for all lessons: word pools, word groups, exam material.
   Lesson-specific content lives in lessons/<course>/lesson-NN.js */
// Kanji learned so far, collected from each lesson file's "kanji" line. Kanji must always be written as {漢字|reading} so furigana and speech work.
const KANJI_LEARNED = JP.kanji(); // built from the lesson files

const LESSONS = JP.titles(); // built from the lesson files

// jp | english | lesson
const VOCAB_RAW = JP.raw("vocab"); // built from the lesson files

// tiles separated by |  ; alt orders separated by ||  ; english after ::
const SENT_RAW = JP.raw("sentences"); // built from the lesson files

// lesson :: category :: question :: answer :: q english :: a english
const QA_RAW = JP.raw("qa"); // built from the lesson files

// い-adjectives (+ special); [dict, english, lesson]
const ADJ = JP.all("adjectives"); // built from the lesson files
const NA_ADJ = JP.all("naAdjectives"); // built from the lesson files

// verbs: [ます form, english, lesson, て form (or null)]
const VERBS = JP.all("verbs"); // built from the lesson files

/* ===== added from class quizzes (L1–L5) ===== */
const VOCAB_MORE = JP.raw("vocabMore"); // built from the lesson files

// picture prompts (emoji) for "picture" quizzes
const EMOJI = {"いぬ":"🐕","ねこ":"🐈","うみ":"🌊","やま":"⛰️","ふじさん":"🗻","ほん":"📖","とけい":"🕰️","カメラ":"📷","シャツ":"👕","シャワー":"🚿",
"テレビ":"📺","ソファ":"🛋️","ベッド":"🛏️","トイレ":"🚽","いす":"🪑","パン":"🍞","コーヒー":"☕","ジュース":"🧃","おちゃ":"🍵","ビール":"🍺","ワイン":"🍷",
"ぎゅうにゅう":"🥛","{水|みず}":"💧","{魚|さかな}":"🐟","{肉|にく}":"🥩","{卵|たまご}":"🥚","やさい":"🥦","くだもの":"🍇","りんご":"🍎","バナナ":"🍌","みかん":"🍊",
"すし":"🍣","ラーメン":"🍜","カレー":"🍛","ピザ":"🍕","ハンバーガー":"🍔","サンドイッチ":"🥪","てんぷら":"🍤","ごはん":"🍚","いえ":"🏠","アパート":"🏢",
"こうえん":"🏞️","デパート":"🏬","レストラン":"🍽️","はこ":"📦","にんぎょう":"🪆","しゃしん":"🖼️","ピアノ":"🎹","パーティー":"🎉","カナダ":"🇨🇦","にほん":"🇯🇵",
"アメリカ":"🇺🇸","フランス":"🇫🇷","イギリス":"🇬🇧","イタリア":"🇮🇹","ドイツ":"🇩🇪","ちゅうごく":"🇨🇳","かんこく":"🇰🇷","メキシコ":"🇲🇽","ブラジル":"🇧🇷",
"オーストラリア":"🇦🇺","インド":"🇮🇳","スペイン":"🇪🇸","ロシア":"🇷🇺","エジプト":"🇪🇬","タイ":"🇹🇭","ベトナム":"🇻🇳","あかちゃん":"👶","がくせい":"🧑‍🎓",
"せんせい":"🧑‍🏫","あさ":"🌅","よる":"🌙","シリアル":"🥣","エアコン":"🌬️","ざっし":"📰","カップ":"🫖","とり{肉|にく}":"🍗","おさけ":"🍶","エンジニア":"👷"};

// ---- word sets used by the sentence templates ----
// people: [jp, english, isMe]
const T_PEOPLE = [["わたし","I",1],["ちち","my father",0],["はは","my mother",0],["あに","my older brother",0],["あね","my older sister",0],
  ["おとうと","my younger brother",0],["いもうと","my younger sister",0],["ともだち","my friend",0],["やまださん","Yamada-san",0],["カーラさん","Carla",0]];
const T_FOOD = [["{肉|にく}","meat"],["{魚|さかな}","fish"],["{卵|たまご}","eggs"],["やさい","vegetables"],["くだもの","fruit"],["パン","bread"],["ごはん","rice"],
  ["りんご","apples"],["バナナ","bananas"],["みかん","mandarin oranges"],["すし","sushi"],["ラーメン","ramen"],["うどん","udon"],["カレー","curry"],["ピザ","pizza"],
  ["てんぷら","tempura"],["ぎゅう{肉|にく}","beef"],["とり{肉|にく}","chicken"],["ぶた{肉|にく}","pork"],["シリアル","cereal"]];
const T_DRINK = [["{水|みず}","water"],["おちゃ","green tea"],["こうちゃ","black tea"],["コーヒー","coffee"],["ジュース","juice"],["ぎゅうにゅう","milk"],
  ["ビール","beer"],["ワイン","wine"],["おさけ","sake"]];
// [jp, english, positive?]
const T_FREQ = [["いつも","always",1],["よく","often",1],["ときどき","sometimes",1],["あまり","not often / not much",0],["ぜんぜん","never",0]];
const T_PLACES = [["とうきょう","Tokyo"],["おおさか","Osaka"],["ひろしま","Hiroshima"],["おきなわ","Okinawa"],["ほっかいどう","Hokkaido"],["カナダ","Canada"],
  ["トロント","Toronto"],["きょうと","Kyoto"],["モントリオール","Montreal"],["にほん","Japan"]];
const T_NAT = [["にほんじん","Japanese"],["カナダじん","Canadian"],["アメリカじん","American"],["ちゅうごくじん","Chinese"],["かんこくじん","Korean"],
  ["フランスじん","French"],["イギリスじん","British"],["ドイツじん","German"]];
const T_LANG = [["にほんご","Japanese"],["えいご","English"],["フランスご","French"],["ちゅうごくご","Chinese"],["かんこくご","Korean"],["ドイツご","German"],["スペインご","Spanish"]];
const T_JOB = [["がくせい","a student"],["せんせい","a teacher"],["かいしゃいん","an office worker"],["こうむいん","a civil servant"],["エンジニア","an engineer"]];
const T_SHOP = [["うどんや","the udon shop"],["すしや","the sushi restaurant"],["ラーメンや","the ramen shop"],["カレーや","the curry shop"],["そばや","the soba shop"],
  ["ピザや","the pizza place"],["レストラン","a restaurant"]];
const T_MEAL = [["あさごはん","breakfast"],["ひるごはん","lunch"],["ばんごはん","dinner"]];
// things in a room: [jp, singular, plural]
const T_THING = [["いす","chair","chairs"],["テーブル","table","tables"],["ベッド","bed","beds"],["ソファ","sofa","sofas"],["テレビ","TV","TVs"],["エアコン","air conditioner","air conditioners"],
  ["たな","shelf","shelves"],["つくえ","desk","desks"],["とけい","clock","clocks"],["しゃしん","photo","photos"],["はこ","box","boxes"],["ほん","book","books"],["にんぎょう","doll","dolls"]];
const T_SMALL = [["カップ","cup"],["ほん","book"],["とけい","clock"],["しゃしん","photo"],["にんぎょう","doll"],["ねこ","cat"],["いぬ","dog"],["はこ","box"]];
const T_BIG = [["テーブル","table"],["たな","shelf"],["ベッド","bed"],["いす","chair"],["つくえ","desk"],["ソファ","sofa"],["テレビ","TV"]];
const T_POS = [["うえ","on"],["した","under"],["よこ","next to"]];
const T_ROOMS = [[["へや"],"the room"],[["わたし","の","へや"],"my room"],[["わたし","の","いえ"],"my house"],[["だいどころ"],"the kitchen"],[["ちち","の","へや"],"my father's room"]];
const T_COUNT = [["ひとつ","one"],["ふたつ","two"],["みっつ","three"],["よっつ","four"]];
const T_ANIMAL = [["ねこ","cat"],["いぬ","dog"]];
const T_HOMETOPIC = [[["わたし","の","いえ"],"My house"],[["わたし","の","へや"],"My room"],[["この","へや"],"This room"],[["この","アパート"],"This apartment"],[["あね","の","マンション"],"My older sister's condo"]];
const T_HOMEADJ = [["{大|おお}きい","big"],["{小|ちい}さい","small"],["{新|あたら}しい","new"],["{古|ふる}い","old"],["ひろい","spacious"],["せまい","cramped"],["あかるい","bright"],["くらい","dark"]];
const T_FOODADJ = [["おいしい","delicious"],["まずい","bad (tasting)"],["やすい","cheap"],["たかい","expensive"],["からい","spicy"],["あまい","sweet"]];
const T_FAMCOUNT = [["ふたり","two"],["さんにん","three"],["よにん","four"],["ごにん","five"],["ろくにん","six"]];
const T_FAM = [["ちち","father"],["はは","mother"],["あに","older brother"],["あね","older sister"],["おとうと","younger brother"],["いもうと","younger sister"],["そふ","grandfather"],["そぼ","grandmother"],["ともだち","friend"]];
const T_AGE = [["ごさい","5"],["ななさい","7"],["はっさい","8"],["じゅっさい","10"],["にじゅっさい","20"],["さんじゅっさい","30"],["よんじゅっさい","40"],["ごじゅっさい","50"]];

// my family <-> someone else's family
const FAMILY_PAIRS = [["ちち","おとうさん","father"],["はは","おかあさん","mother"],["あに","おにいさん","older brother"],["あね","おねえさん","older sister"],
  ["おとうと","おとうとさん","younger brother"],["いもうと","いもうとさん","younger sister"],["そふ","おじいさん","grandfather"],["そぼ","おばあさん","grandmother"],
  ["おっと","ごしゅじん","husband"],["つま","おくさん","wife"],["こども","おこさん","child"],["むすこ","むすこさん","son"],["むすめ","むすめさん","daughter"],
  ["りょうしん","ごりょうしん","parents"],["かぞく","ごかぞく","family"],["きょうだい","ごきょうだい","siblings"]];

// "Which is different?" groups: [name, lesson, words]
const CATEGORIES = [
  ["a nationality (〜じん)",3,["にほんじん","カナダじん","アメリカじん","ちゅうごくじん","かんこくじん","フランスじん","イギリスじん","ドイツじん"]],
  ["a language (〜ご)",3,["にほんご","えいご","フランスご","ちゅうごくご","かんこくご","ドイツご","スペインご","アラビアご"]],
  ["a country",3,["カナダ","アメリカ","イギリス","イタリア","ドイツ","ちゅうごく","かんこく","フランス","メキシコ","ブラジル","ロシア","インド"]],
  ["a job",3,["がくせい","せんせい","かいしゃいん","こうむいん","エンジニア","きょうし"]],
  ["my own family",4,["ちち","はは","あに","あね","おとうと","いもうと","そふ","そぼ","おっと","つま"]],
  ["someone else's family",4,["おとうさん","おかあさん","おにいさん","おねえさん","おとうとさん","いもうとさん","おじいさん","おばあさん","ごしゅじん","おくさん"]],
  ["a food",5,["{肉|にく}","{魚|さかな}","{卵|たまご}","やさい","くだもの","パン","ごはん","りんご","バナナ","すし","ラーメン","カレー","ピザ"]],
  ["a drink",5,["{水|みず}","おちゃ","こうちゃ","コーヒー","ジュース","ぎゅうにゅう","ビール","ワイン","おさけ"]],
  ["how often (frequency)",5,["いつも","よく","ときどき","あまり","ぜんぜん"]],
  ["a taste / food adjective",6,["おいしい","まずい","あまい","からい","しょっぱい","すっぱい","にがい"]],
  ["a room or part of a house",7,["げんかん","トイレ","おふろ","だいどころ","にわ","へや"]],
  ["furniture",7,["いす","テーブル","ベッド","ソファ","たな","つくえ"]],
  ["a type of home",7,["いえ","アパート","マンション","いっこだて"]],
  ["a position word",8,["うえ","した","よこ","なか"]],
  ["a greeting",1,["こんにちは","こんばんは","おはようございます","さようなら"]],
];
// which categories make a fair "odd one out" against each other
const CAT_RIVALS = [[0,1],[0,2],[1,2],[3,2],[3,0],[4,5],[6,7],[6,9],[10,11],[11,12],[10,13],[8,9]];

// Put the conversation in order (lesson, lines). Lines start with A: or B:
const DIALOGUES = JP.all("dialogues"); // built from the lesson files

// Reading: true or false  [lesson, passage, passage English, [[statement, true?], ...]]
const READINGS = JP.all("readings"); // built from the lesson files

// extra conversation questions (lesson::cat::q::a::q en::a en)
const QA_MORE = JP.raw("qaMore"); // built from the lesson files

/* ===== v3: build-your-own-reply conversation scenes (A asks, you build B) ===== */
// slot pools: [jp, english]
const SLOTS = {
  name: [["A","A"]],
  country: [["カナダ","Canada"],["アメリカ","America"],["イギリス","England"],["フランス","France"],["にほん","Japan"],["ドイツ","Germany"],["メキシコ","Mexico"],["オーストラリア","Australia"]],
  job: [["がくせい","a student"],["せんせい","a teacher"],["かいしゃいん","an office worker"],["こうむいん","a civil servant"],["エンジニア","an engineer"]],
  lang: [["にほんご","Japanese"],["えいご","English"],["フランスご","French"],["ちゅうごくご","Chinese"],["かんこくご","Korean"],["ドイツご","German"],["スペインご","Spanish"]],
  place: [["きょうと","Kyoto"],["モントリオール","Montreal"],["トロント","Toronto"],["カナダ","Canada"],["とうきょう","Tokyo"],["おおさか","Osaka"],["バンクーバー","Vancouver"]],
  famcount: [["ふたり","two"],["さんにん","three"],["よにん","four"],["ごにん","five"],["ろくにん","six"]],
  fam: [["ちち","father"],["はは","mother"],["あに","older brother"],["あね","older sister"],["おとうと","younger brother"],["いもうと","younger sister"],["そふ","grandfather"],["そぼ","grandmother"]],
  age: [["ななさい","7"],["じゅっさい","10"],["にじゅっさい","20"],["にじゅうごさい","25"],["さんじゅっさい","30"],["よんじゅっさい","40"],["ごじゅっさい","50"]],
  food: [["{肉|にく}","meat"],["{魚|さかな}","fish"],["{卵|たまご}","eggs"],["やさい","vegetables"],["くだもの","fruit"],["パン","bread"],["ごはん","rice"],["すし","sushi"],["ラーメン","ramen"],["カレー","curry"],["ピザ","pizza"],["りんご","apples"]],
  drink: [["{水|みず}","water"],["おちゃ","green tea"],["こうちゃ","black tea"],["コーヒー","coffee"],["ジュース","juice"],["ぎゅうにゅう","milk"],["ビール","beer"],["ワイン","wine"]],
  shop: [["うどんや","the udon shop"],["すしや","the sushi restaurant"],["ラーメンや","the ramen shop"],["カレーや","the curry shop"],["そばや","the soba shop"],["ピザや","the pizza place"]],
  shopfood: [["うどん","udon"],["すし","sushi"],["ラーメン","ramen"],["カレー","curry"],["そば","soba"],["ピザ","pizza"],["ハンバーガー","a hamburger"],["サンドイッチ","a sandwich"]],
  why: [["やすい","it's cheap"],["おいしい","it's delicious"],["はやい","it's fast"]],
  count: [["ひとつ","One"],["ふたつ","Two"],["みっつ","Three"]],
  howwas: [["おいしかったです","It was delicious"],["やすかったです","It was cheap"],["からかったです","It was spicy"],["たかかったです","It was expensive"],["まずかったです","It tasted bad"]],
  home: [["アパート","an apartment"],["マンション","a condo"],["いっこだて","a detached house"]],
  who: [["かぞく","my family"],["ともだち","a friend"],["りょうしん","my parents"]],
  rooms: [["ふたつ","two"],["みっつ","three"],["よっつ","four"]],
  thing: [["ベッド","a bed"],["つくえ","a desk"],["いす","a chair"],["テーブル","a table"],["テレビ","a TV"],["ソファ","a sofa"],["たな","a shelf"],["エアコン","an air conditioner"]],
  animal: [["ねこ","a cat"],["いぬ","a dog"]],
  homedesc: [["{新|あたら}しいです","new"],["{古|ふる}いです","old"],["ひろいです","spacious"],["せまいです","cramped"],["あかるいです","bright"],["{大|おお}きいです","big"],["{小|ちい}さいです","small"]],
  near: [["こうえん","a park"],["デパート","a department store"],["レストラン","a restaurant"],["すしや","a sushi restaurant"]],
  from: [["にほん","Japanese"],["かんこく","Korean"],["フランス","French"],["カナダ","Canadian"],["ちゅうごく","Chinese"]],
  item: [["にんぎょう","doll"],["とけい","clock"],["しゃしん","photo"],["カップ","cup"]],
  big: [["たな","shelf"],["テーブル","table"],["つくえ","desk"],["ベッド","bed"]],
  pos: [["うえ","on"],["よこ","next to"],["した","under"]],
  room: [["げんかん","the entrance"],["だいどころ","the kitchen"],["おふろ","the bath"]],
};
// scenes: key, lesson, title(jp), title(en), turns: [A line, A english, [[B tokens, B english], ...variants]]
// tokens starting with @ are "your choice" slots (any word from that pool is correct)
const SCENES = JP.all("scenes"); // built from the lesson files

/* ===== v4: listen to a whole conversation, then answer questions ===== */
// lines: [speaker, jp, en]; questions: [question jp, question en, [[answer en, answer jp] x4, first one is correct]]
const LISTEN_CONVS = JP.all("listening"); // built from the lesson files

/* ===== v6: reading passages. [lesson, form, title jp, title en, lines]; line = [speaker ("" for one-person texts), japanese, english] ===== */
const READ_PASSAGES = JP.all("passages"); // built from the lesson files

/* ===== v7: long and extra-long reading passages (same format as READ_PASSAGES) ===== */
// (extra passages now live in the lesson files)

/* ===== v8: meaning groups, so wrong answers are similar to the right one ===== */
const WORD_GROUPS = {
  hello: "こんにちは|こんばんは|おはようございます|さようなら|じゃあ また|はじめまして",
  greet: "ありがとうございます|おねがいします|だいじょうぶです|すみません|ごめんなさい|おさきに しつれいします|おつかれさまでした|おげんきですか|はい、げんきです|あまり げんきじゃないです|はじめまして|よろしく おねがいします|いただきます|ごちそうさまでした|ごめんください|いらっしゃい|どうぞ あがって ください|おじゃまします|けっこうです",
  react: "そうですか|ちがいます|すごいですね|もちろん|いい へやですね|かっこいいですね|おわかいですね|かわいいですね|きれいですね|ええと|あのう|わかりました|はい|いいえ|でも|どうぞ|まだです",
  class: "きいて ください|いって ください|みて ください|よんで ください|かいて ください|ペアで はなして ください|ページを あけて ください|もう いちど いって ください|もう すこし ゆっくり いって ください|たすけて|おしえて ください|てつだって ください|わかります|わかりません|おくれます|やすみます",
  time: "あさ|ひる|よる|きょう|あした|きのう",
  place: "うみ|やま|ふじさん|とうきょう|おおさか|ひろしま|おきなわ|ほっかいどう|きょうと|モントリオール|トロント|バンクーバー|まち",
  stuff: "ざっし|シャツ|カメラ|ほん|とけい|しゃしん|カップ|はこ|にんぎょう|ピアノ|パーティー",
  country: "にほん|カナダ|アメリカ|イギリス|イタリア|インド|ちゅうごく|かんこく|インドネシア|エジプト|オーストラリア|スペイン|タイ|ドイツ|ハンガリー|フィリピン|ブラジル|フランス|ベトナム|マレーシア|メキシコ|ロシア|くに",
  nat: "にほんじん|カナダじん|アメリカじん|ちゅうごくじん|かんこくじん",
  lang: "にほんご|えいご|フランスご|ちゅうごくご|かんこくご|ドイツご|スペインご|アラビアご",
  job: "わたし|なまえ|がくせい|せんせい|かいしゃいん|こうむいん|エンジニア|きょうし|ともだち|だいがく|きょうとだいがく|わたしたち",
  famMy: "かぞく|ちち|はは|りょうしん|きょうだい|あに|あね|おとうと|いもうと|そふ|そぼ|おっと|つま|こども|まご|むすこ|むすめ",
  famOther: "ごかぞく|おとうさん|おかあさん|ごりょうしん|ごきょうだい|おにいさん|おねえさん|おとうとさん|いもうとさん|おじいさん|おばあさん|ごしゅじん|おくさん|おこさん|むすこさん|むすめさん",
  person: "あかちゃん|おとこのこ|おんなのこ|おとこのひと|おんなのひと",
  pcount: "ひとり|ふたり|さんにん|よにん|ごにん|ろくにん|なんにん",
  tcount: "ひとつ|ふたつ|みっつ|よっつ|いつつ|むっつ|ななつ|やっつ|ここのつ|とお|いくつ",
  q1: "だれ|なに|いつ|どこ",
  q3: "なんさい|なんにん|いくつ",
  kokoP: "ここ|そこ|あそこ|どこ",
  koreP: "これ|それ|あれ|どれ",
  konoP: "この|その|あの|どの",
  qword: "どう|どうして|どんな|どちら",
  qphrase: "おいくつですか|どうですか|どうでしたか|どうしてですか|どちらからですか|べんきょうちゅうです",
  animal: "いぬ|ねこ|ペット",
  verb: "{食|た}べます|{飲|の}みます|できます|できません|あります|います|すんでいます",
  food: "{魚|さかな}|{肉|にく}|ぎゅう{肉|にく}|ぶた{肉|にく}|とり{肉|にく}|{卵|たまご}|やさい|くだもの|パン|りんご|バナナ|みかん|ごはん|シリアル",
  dish: "すし|そば|うどん|ラーメン|てんぷら|カレー|ハンバーガー|サンドイッチ|ピザ",
  meal: "たべもの|のみもの|あさごはん|ひるごはん|ばんごはん",
  drink: "{水|みず}|おちゃ|こうちゃ|コーヒー|ジュース|ぎゅうにゅう|ビール|ワイン|おさけ",
  like: "すき|だいすき|まあまあ|きらい|だいきらい",
  freq: "いつも|よく|ときどき|あまり|ぜんぜん",
  degree: "いちばん|すこし|ひとりで|まあまあ",
  shop: "みせ|すしや|ラーメンや|うどんや|レストラン|デパート|こうえん",
  taste: "おいしい|まずい|あまい|からい|しょっぱい|すっぱい|にがい",
  feel: "やすい|たかい|はやい|おそい|あつい|つめたい|むずかしいです|おもしろいです",
  homeAdj: "{大|おお}きい|ちいさい|あたらしい|ふるい|ひろい|せまい|あかるい|くらい|いい|きれい",
  home: "いえ|アパート|いっこだて|マンション|へや",
  room: "げんかん|トイレ|おふろ|だいどころ|にわ|シャワー",
  furn: "いす|つくえ|ソファ|テーブル|ベッド|たな|テレビ|エアコン",
  pos: "うえ|した|よこ|なか|ちかく",
  misc: "じかん|おかね",
};
// groups that make fair "close" distractors for each other
const GROUP_NEAR = {
  country: ["nat", "lang", "place"], nat: ["country", "lang"], lang: ["nat", "country"], place: ["country"],
  famMy: ["famOther", "person"], famOther: ["famMy", "person"], person: ["famMy", "famOther", "job"], job: ["person", "famMy"],
  food: ["dish", "drink", "meal"], dish: ["food", "meal"], drink: ["food", "meal"], meal: ["food", "dish", "time"],
  taste: ["feel", "homeAdj"], feel: ["taste", "homeAdj"], homeAdj: ["feel", "taste"],
  home: ["room", "furn"], room: ["home", "furn", "shop"], furn: ["room", "stuff"], stuff: ["furn"],
  kokoP: ["koreP", "konoP", "q1"], koreP: ["kokoP", "konoP", "qword"], konoP: ["koreP", "kokoP", "qword"], qword: ["q1", "q3"], q1: ["qword", "kokoP", "q3"], q3: ["q1", "pcount", "tcount"], degree: ["freq"], hello: ["greet"], qphrase: ["greet", "react"],
  pcount: ["tcount"], tcount: ["pcount"], greet: ["hello", "react", "class"], react: ["greet"], class: ["greet", "react"],
  time: ["freq", "meal"], freq: ["like", "time"], like: ["freq"], shop: ["room", "place"], pos: ["kokoP"], animal: ["person"], verb: ["class"], misc: ["stuff"],
};
// question & pointing words drill: [jp, english, family]
const KOSO = [
  ["ここ","here (near me)","koko"],["そこ","there (near you)","koko"],["あそこ","over there","koko"],["どこ","where?","koko"],
  ["これ","this one (near me)","kore"],["それ","that one (near you)","kore"],["あれ","that one over there","kore"],["どれ","which one?","kore"],
  ["この","this ~ (+ noun)","kono"],["その","that ~ (+ noun, near you)","kono"],["あの","that ~ over there (+ noun)","kono"],["どの","which ~? (+ noun)","kono"],
  ["だれ","who?","q1"],["なに / なん","what?","q1"],["いつ","when?","q1"],["どこ","where?","q1"],["どう","how?","q2"],["どうして","why?","q2"],
  ["いくつ","how many (things)?","q3"],["なんにん","how many people?","q3"],["なんさい","how old?","q3"],["どんな","what kind of?","q2"],["どちら","which way? / where? (polite)","q2"],
];
// example sentences for the question & pointing words (blank = the word)
const KOSO_SENT = [
  ["トイレは ＿＿ですか。","Where is the toilet?","どこ"],["この ひとは ＿＿ですか。","Who is this person?","だれ"],["＿＿が すきですか。","What do you like?","なに / なん"],
  ["＿＿は わたしの ほんです。","This (one, near me) is my book.","これ"],["＿＿は あなたの カップですか。","Is that (one, near you) your cup?","それ"],["＿＿は なんですか。（とおい）","What is that over there?","あれ"],
  ["＿＿ ひとは せんせいです。","That person over there is a teacher.","あの"],["＿＿ へやは ひろいです。","This room is spacious.","この"],["ごかぞくは ＿＿ですか。","How many people are in your family?","なんにん"],
  ["＿＿ たべものが すきですか。","What kind of food do you like?","どんな"],["＿＿ですか。やすいですから。","Why? Because it's cheap.","どうして"],["へやは ＿＿ ありますか。","How many rooms are there?","いくつ"],
  ["いもうとさんは ＿＿ですか。","How old is your younger sister?","なんさい"],["カップは ＿＿です。（ちかく）","The cup is here.","ここ"],["ラーメンは ＿＿でしたか。","How was the ramen?","どう"],
];
const VOCAB_QWORDS = JP.raw("questionWords"); // built from the lesson files

/* ===== v9: final exam practice ===== */
const EX_ROMAJI = { a:"あ",i:"い",u:"う",e:"え",o:"お",ka:"か",ki:"き",ku:"く",ke:"け",ko:"こ",sa:"さ",shi:"し",su:"す",se:"せ",so:"そ",ta:"た",chi:"ち",tsu:"つ",te:"て",to:"と",na:"な",ni:"に",nu:"ぬ",ne:"ね",no:"の",ha:"は",hi:"ひ",fu:"ふ",he:"へ",ho:"ほ",ma:"ま",mi:"み",mu:"む",me:"め",mo:"も",ya:"や",yu:"ゆ",yo:"よ",ra:"ら",ri:"り",ru:"る",re:"れ",ro:"ろ",wa:"わ",wo:"を",n:"ん",ga:"が",gi:"ぎ",gu:"ぐ",ge:"げ",go:"ご",za:"ざ",ji:"じ",zu:"ず",ze:"ぜ",zo:"ぞ",da:"だ",de:"で",do:"ど",ba:"ば",bi:"び",bu:"ぶ",be:"べ",bo:"ぼ",pa:"ぱ",pi:"ぴ",pu:"ぷ",pe:"ぺ",po:"ぽ" };
// words to write in boxes: [english, kana]
const EX_WRITE = [["Tokyo","とうきょう"],["Good evening","こんばんは"],["Thank you","ありがとう"],["party","パーティー"],["Hello","こんにちは"],["Yes","はい"],["No","いいえ"],["Japan","にほん"],["Canada","カナダ"],["coffee","コーヒー"],["juice","ジュース"],["bread","パン"],["family","かぞく"],["(my) mother","はは"],["(my) father","ちち"],["friend","ともだち"],["student","がくせい"],["teacher","せんせい"],["engineer","エンジニア"],["fish","さかな"],["meat","にく"],["vegetables","やさい"],["water","みず"],["sushi","すし"],["ramen","ラーメン"],["curry","カレー"],["pizza","ピザ"],["house / home","いえ"],["room","へや"],["apartment","アパート"],["bed","ベッド"],["sofa","ソファ"],["television","テレビ"],["table","テーブル"],["toilet","トイレ"],["chair","いす"],["desk","つくえ"],["clock","とけい"],["photo","しゃしん"],["cup","カップ"],["camera","カメラ"],["shirt","シャツ"],["piano","ピアノ"],["England","イギリス"],["France","フランス"],["Mexico","メキシコ"],["delicious","おいしい"],["big","おおきい"],["morning","あさ"],["night","よる"],["Excuse me","すみません"],["Good morning","おはよう"],["I understand","わかります"],["dog","いぬ"],["cat","ねこ"],["park","こうえん"],["department store","デパート"],["restaurant","レストラン"],["shower","シャワー"]];
// question words: [A line with ①, B answer, correct word, A english, B english]
const EX_QWORDS = [
 ["（①）？","エンジニアです。","おしごとは","What's your job?","I'm an engineer."],
 ["あの ひとは（①）ですか。","やまださんです。","だれ","Who is that person?","It's Yamada-san."],
 ["おくには（①）ですか。","カナダです。","どちら","Which country are you from?","Canada."],
 ["（①）ですか。","にじゅうごさいです。","おいくつ","How old are you?","I'm 25."],
 ["これは（①）ですか。","にほんの にんぎょうです。","なん","What is this?","It's a Japanese doll."],
 ["（①）が すきですか。","すしが すきです。","なに","What do you like?","I like sushi."],
 ["トイレは（①）ですか。","げんかんの よこです。","どこ","Where is the toilet?","Next to the entrance."],
 ["ごかぞくは（①）ですか。","よにんです。","なんにん","How many people are in your family?","Four."],
 ["（①）たべものが すきですか。","からい たべものが すきです。","どんな","What kind of food do you like?","I like spicy food."],
 ["ラーメンは（①）でしたか。","おいしかったです。","どう","How was the ramen?","It was delicious."],
 ["（①）ですか。","やすいですから。","どうして","Why?","Because it's cheap."],
 ["へやは（①）ありますか。","みっつ あります。","いくつ","How many rooms are there?","There are three."],
 ["（①）に すんでいますか。","きょうとに すんでいます。","どこ","Where do you live?","I live in Kyoto."],
 ["（①）と すんでいますか。","かぞくと すんでいます。","だれ","Who do you live with?","With my family."],
 ["おなまえは（①）ですか。","Aです。","なん","What is your name?","It's A."],
 ["（①）ごが できますか。","えいごと フランスごが できます。","なに","What languages can you speak?","English and French."],
 ["あさごはんに（①）を {食|た}べますか。","パンを {食|た}べます。","なに","What do you eat for breakfast?","I eat bread."],
 ["（①）で ひるごはんを {食|た}べますか。","うどんやで {食|た}べます。","どこ","Where do you eat lunch?","At the udon shop."],
 ["いもうとさんは（①）ですか。","じゅっさいです。","おいくつ","How old is your younger sister?","She's ten."],
 ["あなたの いえは（①）ですか。","{古|ふる}いです。でも、ひろいです。","どう","What is your house like?","It's old, but spacious."],
 ["（①）いえに すんでいますか。","アパートに すんでいます。","どんな","What kind of home do you live in?","I live in an apartment."],
 ["ペットは（①）が いますか。","ねこが います。","なに","What pet do you have?","A cat."],
];
const EX_QOPTS = ["なに","なん","どちら","おしごとは","だれ","おいくつ","どこ","なんにん","どんな","どう","どうして","いくつ"];
// counting: [emoji, word, english, person?]
const EX_COUNT = [["🍔","ハンバーガー","hamburger",0],["🍊","みかん","mandarin orange",0],["🍎","りんご","apple",0],["🍌","バナナ","banana",0],["🍙","おにぎり","rice ball",0],["☕","コーヒー","coffee",0],["🥪","サンドイッチ","sandwich",0],["🪑","いす","chair",0],["📦","はこ","box",0],["🕰️","とけい","clock",0],["🥚","{卵|たまご}","egg",0],["🍕","ピザ","pizza",0],
 ["👧","おんなのこ","girl",1],["👦","おとこのこ","boy",1],["👨","おとこのひと","man",1],["👩","おんなのひと","woman",1],["🧑‍🎓","がくせい","student",1],["👶","あかちゃん","baby",1]];
const COUNT_THING = ["ひとつ","ふたつ","みっつ","よっつ","いつつ"], COUNT_PERSON = ["ひとり","ふたり","さんにん","よにん","ごにん"];
// expressions for matching: [english, japanese]
const EX_EXPR = [["I understood.","わかりました。"],["I don't understand.","わかりません。"],["Help me.","たすけて ください。"],["Please read.","よんで ください。"],["Please listen.","きいて ください。"],["Please write.","かいて ください。"],["Please look.","みて ください。"],["Please say it again.","もう いちど いって ください。"],["Please speak more slowly.","もう すこし ゆっくり いって ください。"],["Please tell me.","おしえて ください。"],["Please give me a hand.","てつだって ください。"],["Excuse me / Sorry.","すみません。"],["Thank you very much.","ありがとうございます。"],["Good morning.","おはようございます。"],["Good evening.","こんばんは。"],["Goodbye.","さようなら。"],["Nice to meet you.","はじめまして。"],["See you later.","じゃあ、また。"],["Excuse me for leaving first.","おさきに しつれいします。"],["Good work today.","おつかれさまでした。"],["I'm sorry. (apology)","ごめんなさい。"],["It's OK.","だいじょうぶです。"],["How are you?","おげんきですか。"],["Said before eating.","いただきます。"],["Said after eating.","ごちそうさまでした。"],["Sorry to disturb you (entering a home).","おじゃまします。"],["Please come in.","どうぞ あがって ください。"],["No, thank you.","いいえ、けっこうです。"]];
// Japanese culture: [question, correct, wrong, wrong, wrong, explanation]
const EX_CULTURE = [
 ["What do you do at the げんかん (entrance) of a Japanese home?","Take off your shoes","Bow to the family altar","Wash your hands","Leave your umbrella open","The げんかん is a lower step at the door. You take your shoes off there before stepping up into the house (that's why the host says どうぞ あがって ください, 'please come up')."],
 ["What is a たたみ?","A woven straw mat used as flooring","A sliding paper door","A low dining table","A kind of futon blanket","Tatami mats cover the floor of a わしつ (Japanese-style room). You don't walk on them in slippers or shoes."],
 ["What is a わしつ?","A Japanese-style room with tatami","A Western-style bedroom","A small kitchen","An entrance hall","わしつ = Japanese-style room. ようしつ = Western-style room."],
 ["What are ふすま and しょうじ?","Sliding doors and screens","Floor cushions","Kinds of rice bowls","Garden stones","ふすま are opaque sliding doors; しょうじ are sliding screens covered in thin paper that lets light through."],
 ["What is a とこのま?","A decorative alcove in a Japanese room","A storage closet for futons","A bathroom sink","A shoe cupboard","The とこのま is an alcove where a scroll or flowers are displayed. おしいれ is the closet where futons are stored."],
 ["When do you say いただきます?","Just before you start eating","When you finish eating","When you enter a home","When you leave work","いただきます is said before eating (or drinking something offered). ごちそうさまでした is said after."],
 ["When do you say おじゃまします?","When you enter someone's home","When you leave a restaurant","When you answer the phone","When you meet someone for the first time","It means roughly 'sorry for disturbing you', said as you step into someone's home."],
 ["Which do you use for YOUR OWN mother when talking to others?","はは","おかあさん","おかあさま","ははさん","Your own family: humble words (ちち, はは, あに...). Someone else's family: polite words (おとうさん, おかあさん, おにいさん...)."],
 ["Which word is correct for someone else's older brother?","おにいさん","あに","あにさん","おあに","Polite family words with お〜さん are used for other people's family members."],
 ["Can you add 〜さん to your own name?","No, never for yourself","Yes, always","Only in emails","Only with teachers","〜さん shows respect to others. You never use it for yourself: わたしは Aです, not Aさんです."],
 ["In Japanese, which comes first in a person's full name?","The family name","The given (first) name","The middle name","It doesn't matter","Japanese names are family name first: やまだ たろう = Yamada (family) Taro (given)."],
 ["What does おさきに しつれいします mean, and when is it used?","'Excuse me for leaving before you', said when leaving work or class early","'Thank you for the meal', after eating","'Welcome', when greeting guests","'Good morning', to your boss","Workers say it when they leave while others are still working. The reply is usually おつかれさまでした."],
 ["What is a typical traditional Japanese breakfast?","Rice, grilled fish and miso soup","Cereal and orange juice","Pancakes and bacon","Ramen and beer","A traditional breakfast is ごはん, {魚|さかな} and みそしる, often with egg and pickles. Many people also eat bread today."],
 ["What is a ラーメンや or うどんや?","A shop specialising in ramen or udon","A grocery store","A kind of noodle dish","A Japanese kitchen","〜や after a food means a shop that sells it: すしや, そばや, ラーメンや."],
 ["What is often said by shop and restaurant staff when you come in?","いらっしゃいませ","おじゃまします","ごちそうさまでした","おさきに しつれいします","いらっしゃいませ (or いらっしゃい) means 'welcome'. Customers don't need to reply."],
 ["How do Japanese people usually greet each other?","With a bow","With a hug","With a kiss on the cheek","With a high five","Bowing is the usual greeting. A deeper, longer bow shows more respect."],
 ["What is a いっこだて?","A detached (stand-alone) house","An apartment","A condominium","A dormitory","いっこだて = detached house, アパート = apartment, マンション = condo (often bigger and newer)."],
 ["In Japan, a マンション is usually...","A condo / apartment building, not a mansion","A huge luxury mansion","A traditional farmhouse","A hotel","Careful with this false friend! マンション is a (usually concrete, multi-floor) apartment or condo."],
 ["What is みそしる?","Miso soup","Soy sauce","Green tea","Rice cracker","みそしる (miso soup) is eaten with many Japanese meals, including breakfast."],
 ["When you visit a Japanese home, what is common to bring?","A small gift (souvenir), おみやげ","Nothing; gifts are rude","Money in an envelope","Your own slippers","Bringing a small gift, often food or a local specialty (おみやげ), is common and polite."],
 ["Which is the polite way to ask someone's age?","おいくつですか","なんさいですか, to your boss","いくらですか","どこですか","なんさいですか is fine for children; おいくつですか is the polite way for adults."],
 ["Why does the textbook write Japanese with spaces between words?","To help beginners; normal Japanese has no spaces","Because Japanese always uses spaces","Only in emails","Because of kanji","Beginner books add spaces. Normal Japanese uses kanji instead, which shows where words begin."],
 ["What is ふじさん?","Mt. Fuji, Japan's tallest mountain","A famous temple","A kind of sushi","A city near Tokyo","ふじさん (Mt. Fuji) is Japan's highest mountain at 3,776 m."],
 ["Many Japanese people say this right after finishing a meal:","ごちそうさまでした","いただきます","いらっしゃい","はじめまして","ごちそうさまでした thanks the people who made or paid for the meal."],
];
// short essay topics (Padlet topics)
const EX_ESSAYS = [
 { key:"self", jp:"じこしょうかい", en:"Introduce yourself", start:"こんにちは。きょうは、じこしょうかいを します。", qs:["What is your name and nationality?","Are you a student? Where?","Where do you live?","What languages can you speak?","How is Japanese for you?"],
   model:"こんにちは。きょうは、じこしょうかいを します。わたしは Aです。カナダじんです。きょうとだいがくの がくせいです。きょうとに すんでいます。えいごと フランスごが できます。にほんごは すこし できます。にほんごは むずかしいです。でも、おもしろいです。どうぞ よろしく おねがいします。" },
 { key:"family", jp:"わたしの かぞく", en:"Introduce your family", start:"こんにちは。きょうは、わたしの かぞくを しょうかいします。", qs:["How many people are in your family?","Who are they?","What are their jobs and ages?","Where do they live?","Do you have a pet?"],
   model:"こんにちは。きょうは、わたしの かぞくを しょうかいします。わたしの かぞくは よにんです。ちちと ははと あにと わたしです。ちちは かいしゃいんです。ははは せんせいです。あには にじゅうごさいです。エンジニアです。わたしたちは カナダに すんでいます。いぬが います。かわいいです。" },
 { key:"food", jp:"すきな たべもの", en:"Foods and drinks you like", start:"こんにちは。きょうは、わたしの すきな たべものを しょうかいします。", qs:["What food do you like / love?","What don't you like?","What do you eat for breakfast?","What do you often drink?","What do you never eat or drink?"],
   model:"こんにちは。きょうは、わたしの すきな たべものを しょうかいします。わたしは {肉|にく}が だいすきです。とり{肉|にく}が いちばん すきです。{魚|さかな}も すきです。でも、やさいは あまり すきじゃないです。あさごはんは いつも パンと {卵|たまご}を {食|た}べます。のみものは コーヒーが すきです。よく コーヒーを {飲|の}みます。おさけは ぜんぜん {飲|の}みません。" },
 { key:"restaurant", jp:"すきな レストラン", en:"Introduce your favourite restaurant", start:"こんにちは。きょうは、わたしの すきな レストランを しょうかいします。", qs:["Where is it located?","What kind of restaurant is it?","What dishes do you always eat?","How is the restaurant? How is the meal?","What is nearby?"],
   model:"こんにちは。きょうは、わたしの すきな レストランを しょうかいします。だいがくの ちかくに ラーメンやが あります。{小|ちい}さい みせです。でも、きれいです。わたしは いつも ラーメンを {食|た}べます。ラーメンは やすいです。そして、おいしいです。ときどき ビールも {飲|の}みます。みせの ちかくに こうえんが あります。わたしは よく ともだちと いきます。" },
 { key:"home", jp:"わたしの いえ", en:"Introduce your home", start:"こんにちは。きょうは、わたしの いえを しょうかいします。", qs:["What kind of home do you live in?","Who do you live with?","How many rooms are there?","What is it like (new, old, big...)?","What is nearby?"],
   model:"こんにちは。きょうは、わたしの いえを しょうかいします。わたしは アパートに すんでいます。ともだちと すんでいます。アパートは {新|あたら}しいです。へやが みっつ あります。だいどころは ひろいです。わたしの へやは せまいです。でも、あかるいです。ちかくに こうえんと デパートが あります。ねこも います。" },
 { key:"room", jp:"わたしの へや", en:"Introduce your room", start:"こんにちは。きょうは、わたしの へやを しょうかいします。", qs:["Is your room big or small?","What furniture is there?","Where are things (on, under, next to, inside)?","Is there a TV or air conditioner?","Is it bright, clean...?"],
   model:"こんにちは。きょうは、わたしの へやを しょうかいします。わたしの へやは {小|ちい}さいです。でも、きれいです。へやに ベッドと つくえが あります。つくえの うえに とけいが あります。とけいの よこに しゃしんが あります。ベッドの したに はこが あります。はこの なかに ほんが あります。テレビは ありません。" },
 { key:"friend", jp:"わたしの ともだち", en:"Introduce a friend", start:"こんにちは。きょうは、わたしの ともだちを しょうかいします。", qs:["What is your friend's name and nationality?","What is their job?","Where do they live?","What languages can they speak?","What do they like?"],
   model:"こんにちは。きょうは、わたしの ともだちを しょうかいします。ともだちの なまえは マリアさんです。メキシコじんです。だいがくの がくせいです。トロントに すんでいます。スペインごと えいごが できます。マリアさんは すしが だいすきです。でも、{肉|にく}は あまり すきじゃないです。マリアさんは とても おもしろいです。" },
];
