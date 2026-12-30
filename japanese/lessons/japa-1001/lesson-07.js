/* JAPA 1001 · L7 My home
   Lesson data for the Japanese practice app. Every entry keeps its lesson number.
   Kanji must be written as {漢字|reading}. No romaji. */
JP.lesson({
  n: 7,
  course: "JAPA 1001",
  title: "L7 My home",
  short: "Home",

  // New kanji taught in this lesson (the app adds them to the learned list)
  kanji: "大小新古",

  // Vocabulary, one per line: japanese|english|lesson
  vocab: `
いえ|house / home|7
アパート|apartment|7
いっこだて|detached house|7
マンション|condo / apartment building|7
へや|room|7
いす|chair|7
つくえ|desk|7
ソファ|sofa|7
テーブル|table|7
ベッド|bed|7
テレビ|television|7
エアコン|air conditioner|7
トイレ|toilet / washroom|7
こうえん|park|7
デパート|department store|7
レストラン|restaurant|7
ちかく|nearby|7
{大|おお}きい|big|7
{小|ちい}さい|small|7
{新|あたら}しい|new|7
{古|ふる}い|old (things)|7
ひろい|spacious|7
せまい|cramped / small (space)|7
あかるい|bright|7
くらい|dark|7
いい|good / nice|7
きれい|pretty / clean|7
あります|there is (things)|7
います|there is (people, animals)|7
すんでいます|to live (somewhere)|7
`,

  // Extra vocabulary from class quizzes: japanese|english|lesson
  vocabMore: `
でも|but|7
わたしたち|we|7
ほっかいどう|Hokkaido|7
`,

  // Sentences to build, one per line: lesson::tile|tile|tile::English (|| separates other correct orders)
  sentences: `
7::わたし|の|いえ|には|エアコン|が|あります::There is an air conditioner in my house.
7::へや|が|みっつ|あります::There are three rooms.
7::ねこ|が|います::There is a cat.
7::テレビ|は|ありません::There is no TV.
7::いす|が|ふたつ|あります::There are two chairs.
7::いえ|に|ペット|が|います|か::Do you have a pet at home?
7::へや|に|なに|が|あります|か::What is in your room?
7::わたし|は|かぞく|と|すんでいます::I live with my family.
7::わたし|は|ひとりで|すんでいます::I live alone.
7::わたし|は|とうきょう|に|すんでいます::I live in Tokyo.
7::わたし|の|いえ|は|マンション|です::My home is a condo.
7::わたし|の|いえ|は|{新|あたら}しいです::My house is new.
7::へや|は|ひろくないです::The room isn't spacious.
7::ちかく|に|こうえん|が|あります::There is a park nearby.
7::だれ|と|すんでいます|か::Who do you live with?
7::いえ|に|へや|が|いくつ|あります|か::How many rooms are in your house?
`,

  // Question and answer pairs: lesson::topic::question::answer::question English::answer English
  qa: `
7::home::どんな いえに すんでいますか::アパートに すんでいます::What kind of home do you live in?::I live in an apartment.
7::with::だれと すんでいますか::かぞくと すんでいます::Who do you live with?::I live with my family.
7::room::へやに なにが ありますか::ベッドと テーブルが あります::What is in your room?::There is a bed and a table.
7::pet::いえに ペットが いますか::はい、ねこが います::Do you have a pet at home?::Yes, there's a cat.
7::count::いえに へやが いくつ ありますか::みっつ あります::How many rooms are in your house?::There are three.
7::adj::あなたの いえは {大|おお}きいですか::いいえ、{大|おお}きくないです::Is your house big?::No, it isn't big.
`,

  // More question and answer pairs, same format
  qaMore: `
7::live-who::ひとりで すんでいますか::いいえ、かぞくと すんでいます::Do you live alone?::No, I live with my family.
7::bright::へやは あかるいですか::はい、あかるいです::Is the room bright?::Yes, it's bright.
`,

  // い-adjectives: [japanese, english, lesson]
  adjectives: [
    ["{大|おお}きい","big",7],
    ["{小|ちい}さい","small",7],
    ["{新|あたら}しい","new",7],
    ["{古|ふる}い","old",7],
    ["ひろい","spacious",7],
    ["せまい","cramped",7],
    ["あかるい","bright",7],
    ["くらい","dark",7],
    ["いい","good",7],
  ],

  // な-adjectives: [japanese, english, lesson]
  naAdjectives: [
    ["きれい","pretty / clean",7],
  ],

  // Verbs: [ます form, english, lesson, て form or null]
  verbs: [
    ["あります","there is (things)",7,null],
    ["います","there is (living things)",7,null],
  ],

  // Put-in-order conversations: [lesson, [lines], title]
  dialogues: [
    [7,["A: どんな いえに すんでいますか。","B: アパートに すんでいます。","A: だれと すんでいますか。","B: ひとりで すんでいます。","A: へやは ひろいですか。","B: いいえ、ひろくないです。でも、あかるいです。"],"Where do you live?"],
  ],

  // Short readings with questions: [lesson, text, English, questions]
  readings: [
    [7,"わたしは ほっかいどうに すんでいます。わたしの いえは アパートです。ひとりで すんでいます。いえは {古|ふる}いです。でも、あかるいです。ちかくに こうえんが あります。","I live in Hokkaido. My home is an apartment. I live alone. The home is old, but it's bright. There is a park nearby.",[["The writer lives in Hokkaido.",1],["The writer lives in a detached house.",0],["The writer lives alone.",1],["The home is new.",0],["There is a park nearby.",1]]],
    [7,"わたしは とうきょうに すんでいます。わたしの いえは マンションです。つまと こどもと すんでいます。こどもは にさいです。いえは {新|あたら}しいです。","I live in Tokyo. My home is a condo. I live with my wife and child. My child is two. The home is new.",[["The writer lives in Osaka.",0],["The writer lives in a condo.",1],["The writer lives alone.",0],["The home is new.",1]]],
  ],

  // Reading passages: [lesson, form, japanese title, English title, lines, questions]
  passages: [
    [7,"email","うちに きませんか","Email: come over to my place",[["","すずきさん、こんにちは。Aです。","Hi Suzuki-san, it's A."],["","どようびに わたしの いえに きて ください。","Please come to my place on Saturday."],["","わたしは アパートに すんでいます。ともだちと すんでいます。","I live in an apartment, with a friend."],["","へやは ふたつ あります。わたしの へやは せまいです。でも、あかるいです。","There are two rooms. My room is small, but it's bright."],["","ちかくに こうえんが あります。じゃあ、また。","There's a park nearby. See you then."]]],
    [7,"conversation","どんな いえですか","What kind of home?",[["たなか","Aさんは どんな いえに すんでいますか。","A-san, what kind of home do you live in?"],["Aさん","アパートに すんでいます。","I live in an apartment."],["たなか","だれと すんでいますか。","Who do you live with?"],["Aさん","ともだちと すんでいます。","I live with a friend."],["たなか","へやは ひろいですか。","Is your room spacious?"],["Aさん","いいえ、ひろくないです。でも、あかるいです。","No, it isn't. But it's bright."]]],
    [7,"blog","わたしの へや","Blog: my room",[["","きょうは わたしの へやを しょうかいします。","Today I'll introduce my room."],["","へやには ベッドと つくえが あります。いすも あります。","My room has a bed and a desk. There's a chair too."],["","テレビは ありません。エアコンは あります。","There's no TV. There is an air conditioner."],["","へやは {小|ちい}さいです。でも、きれいです。","The room is small. But it's clean."]]],
    [7,"postcard","ほっかいどうから","Postcard from Hokkaido",[["","Aさん、おげんきですか。あべです。","A-san, how are you? It's Abe."],["","いま ほっかいどうに すんでいます。マンションに ひとりで すんでいます。","I live in Hokkaido now. I live alone in a condo."],["","マンションは {新|あたら}しいです。ひろいです。","The condo is new. It's spacious."],["","ちかくに こうえんと デパートが あります。","There's a park and a department store nearby."],["","また メールします。","I'll email again."]]],
    [7,"conversation","いえの ちかく","Near your home",[["マリア","すずきさんの いえの ちかくに なにが ありますか。","Suzuki-san, what is near your home?"],["すずき","こうえんが あります。すしやも あります。","There's a park. There's a sushi restaurant too."],["マリア","いいですね。デパートは?","Nice. A department store?"],["すずき","デパートは ありません。","There's no department store."]]],
    [7,"email","ホストファミリーから","Email from a host family",[["","Aさん、こんにちは。ホストファミリーの やまだです。","Hi A-san, this is the Yamadas, your host family."],["","わたしたちの いえは いっこだてです。{古|ふる}いです。でも、ひろいです。","Our home is a detached house. It's old, but spacious."],["","わしつが あります。わしつには たたみが あります。","There's a Japanese-style room. It has tatami mats."],["","Aさんの へやは ようしつです。ベッドと つくえが あります。","Your room is Western-style. It has a bed and a desk."],["","にわに いぬが います。よろしく おねがいします。","There's a dog in the garden. We look forward to meeting you."]]],
    [7,"conversation","へやは いくつ?","How many rooms?",[["Aさん","すずきさんの いえに へやが いくつ ありますか。","Suzuki-san, how many rooms are in your house?"],["すずき","みっつ あります。","There are three."],["Aさん","ペットは いますか。","Do you have pets?"],["すずき","いぬが います。ねこは いません。","There's a dog. No cat."],["Aさん","いえは {新|あたら}しいですか。","Is the house new?"],["すずき","いいえ、{古|ふる}いです。でも、{大|おお}きいです。","No, it's old. But it's big."]]],
    [7,"email","どようびの パーティー","Email: Saturday party at my place",[["","すずきさん、こんにちは。Aです。","Hi Suzuki-san, it's A."],["","どようびに わたしの アパートで パーティーを します。","I'm having a party at my apartment on Saturday."],["","すずきさんも きて ください。","Please come too."],["","わたしの アパートは だいがくの ちかくです。こうえんの よこです。","My apartment is near the university, next to the park."],["","へやは ふたつ あります。{小|ちい}さいです。でも、あかるいです。","There are two rooms. They're small, but bright."],["","ともだちの マリアさんと ヤンさんも きます。","My friends Maria and Yang are coming too."],["","たべものは ピザと すしです。","The food is pizza and sushi."],["","のみものは ジュースと おちゃと ビールが あります。","For drinks there's juice, green tea and beer."],["","すずきさんは {魚|さかな}が すきですか。","Do you like fish, Suzuki-san?"],["","じゃあ、どようびに。A","See you Saturday. A"]]],
    [7,"email","ホストファミリーへ","Email to my future host family",[["","やまださん、はじめまして。Aです。","Dear Yamada family, nice to meet you. I'm A."],["","にほんの きょうとだいがくの がくせいです。","I'm a student at Kyoto University in Japan."],["","きょうとに すんでいます。{大|おお}きい まちです。","I live in Kyoto. It's a big city."],["","わたしの かぞくは よにんです。","There are four people in my family."],["","ちちと ははと あねと わたしです。","My father, my mother, my older sister and me."],["","カナダの いえは いっこだてです。にわに いぬが います。","Our home in Canada is a detached house. There's a dog in the garden."],["","わたしは えいごと フランスごが できます。","I can speak English and French."],["","にほんごは すこし できます。でも、まだ むずかしいです。","I can speak a little Japanese. But it's still difficult."],["","たべものは {肉|にく}と {魚|さかな}が すきです。","As for food, I like meat and fish."],["","すしが だいすきです。","I love sushi."],["","でも、{卵|たまご}は あまり すきじゃないです。","But I don't like eggs much."],["","あさは いつも コーヒーを {飲|の}みます。","I always drink coffee in the morning."],["","にほんの いえと わしつが たのしみです。","I'm looking forward to a Japanese house and a Japanese-style room."],["","どうぞ よろしく おねがいします。A","I look forward to meeting you. A"]]],
  ],

  // Build-your-reply scenes (also used by Talk): {key, lesson, jp, en, turns}
  scenes: [
    {"key":"home","lesson":7,"jp":"わたしの いえ","en":"My home","turns":[["どんな いえに すんでいますか。","What kind of home do you live in?",[[["@home","に","すんでいます"],"I live in {home}."]]],["だれと すんでいますか。","Who do you live with?",[[["@who","と","すんでいます"],"I live with {who}."],[["ひとりで","すんでいます"],"I live alone."]]],["いえに へやが いくつ ありますか。","How many rooms are in your home?",[[["へや","が","@rooms","あります"],"There are {rooms} rooms."]]],["へやに なにが ありますか。","What is in your room?",[[["@thing","と","@thing2","が","あります"],"There is {thing} and {thing2}."]]],["ペットが いますか。","Do you have a pet?",[[["はい、","@animal","が","います"],"Yes, there's {animal}."],[["いいえ、","いません"],"No, I don't."]]],["あなたの いえは どうですか。","What's your home like?",[[["わたし","の","いえ","は","@homedesc"],"My home is {homedesc}."]]],["ちかくに なにが ありますか。","What is nearby?",[[["ちかく","に","@near","が","あります"],"There is {near} nearby."]]]]},
  ],

  // Listening conversations: {lesson, jp, en, lines, questions}
  listening: [
    {"lesson":7,"jp":"Aさんの いえ","en":"A-san's home","lines":[["A","Aさんは どんな いえに すんでいますか。","A-san, what kind of home do you live in?"],["B","アパートに すんでいます。","I live in an apartment."],["A","だれと すんでいますか。","Who do you live with?"],["B","ともだちと すんでいます。","I live with a friend."],["A","へやは ひろいですか。","Is your room spacious?"],["B","いいえ、ひろくないです。でも、あかるいです。","No, it isn't. But it's bright."],["A","ちかくに なにが ありますか。","What is nearby?"],["B","こうえんが あります。","There's a park."]],"qs":[["Aさんは どんな いえに すんでいますか。","What kind of home does A-san live in?",[["An apartment","アパート"],["A condo","マンション"],["A detached house","いっこだて"],["A dorm room","だいがくの へや"]]],["だれと すんでいますか。","Who does he live with?",[["A friend","ともだち"],["His family","かぞく"],["Alone","ひとりで"],["His parents","りょうしん"]]],["へやは どうですか。","What is his room like?",[["Not spacious, but bright","ひろくないです。でも、あかるいです"],["Spacious and bright","ひろいです。あかるいです"],["Spacious but dark","ひろいです。でも、くらいです"],["Small and dark","せまいです。くらいです"]]],["ちかくに なにが ありますか。","What is nearby?",[["A park","こうえん"],["A department store","デパート"],["A restaurant","レストラン"],["A sushi restaurant","すしや"]]]]},
    {"lesson":7,"jp":"すずきさんの いえ","en":"Suzuki-san's house","lines":[["A","すずきさんの いえには なにが ありますか。","What is in your house, Suzuki-san?"],["B","へやが みっつ あります。テレビと エアコンが あります。","There are three rooms. There's a TV and an air conditioner."],["A","ペットは?","Any pets?"],["B","いぬが います。ねこは いません。","There's a dog. There's no cat."],["A","いえは {新|あたら}しいですか。","Is the house new?"],["B","いいえ、{古|ふる}いです。でも、{大|おお}きいです。","No, it's old. But it's big."]],"qs":[["へやは いくつ ありますか。","How many rooms are there?",[["Three","みっつ"],["Two","ふたつ"],["Four","よっつ"],["One","ひとつ"]]],["いえに なにが ありますか。","What is in the house?",[["A TV and an air conditioner","テレビと エアコン"],["A TV and a sofa","テレビと ソファ"],["A bed and an air conditioner","ベッドと エアコン"],["A desk and a TV","つくえと テレビ"]]],["ペットは なにが いますか。","What pet is there?",[["A dog","いぬ"],["A cat","ねこ"],["A dog and a cat","いぬと ねこ"],["No pets","いません"]]],["いえは どうですか。","What is the house like?",[["Old but big","{古|ふる}いです。でも、{大|おお}きいです"],["New and big","{新|あたら}しいです。{大|おお}きいです"],["Old and small","{古|ふる}いです。{小|ちい}さいです"],["New but small","{新|あたら}しいです。でも、{小|ちい}さいです"]]]]},
  ],

  // Sentence generators: [lesson, () => ({tiles, en})], using the word pools in js/content.js
  templates: [
  [7, () => { const r = pick(T_ROOMS), t = pick(T_THING), c = pick(T_COUNT); return { tiles: [...r[0], "に", t[0], "が", c[0], "あります"], en: `There ${c[0] === "ひとつ" ? "is one " + t[1] : "are " + c[1] + " " + t[2]} in ${r[1]}.` }; }],
  [7, () => { const r = pick(T_ROOMS), t = pick(T_THING); return { tiles: [...r[0], "に", t[0], "が", "あります"], en: `There is ${/^[aeiou]/.test(t[1]) ? "an" : "a"} ${t[1]} in ${r[1]}.` }; }],
  [7, () => { const r = pick(T_ROOMS), a = pick(T_ANIMAL); return { tiles: [...r[0], "に", a[0], "が", "います"], en: `There is a ${a[1]} in ${r[1]}.` }; }],
  [7, () => { const r = pick(T_ROOMS), t = pick(T_THING); return { tiles: [...r[0], "に", "は", t[0], "は", "ありません"], en: `There is no ${t[1]} in ${r[1]}.`, noBlank: [r[0].length + 1, r[0].length + 3] }; }],
  [7, () => { const r = pick(T_ROOMS), t = pick(T_THING); return { tiles: [...r[0], "に", "なに", "が", "あります", "か"], en: `What is in ${r[1]}?` }; }],
  [7, () => { const p = pick(T_PEOPLE), pl = pick(T_PLACES); return { tiles: [p[0], "は", pl[0], "に", "すんでいます"], en: `${cap(subj(p))} ${s3(p, "live", "lives")} in ${pl[1]}.` }; }],
  [7, () => { const p = pick(T_PEOPLE), w = pick([["かぞく", "family"], ["ともだち", "a friend"], ["りょうしん", "parents"]]); return { tiles: [p[0], "は", w[0], "と", "すんでいます"], en: `${cap(subj(p))} ${s3(p, "live", "lives")} with ${w[0] === "ともだち" ? "a friend" : (p[2] ? "my " : "their ") + w[1]}.` }; }],
  [7, () => { const p = pick(T_PEOPLE); return { tiles: [p[0], "は", "ひとりで", "すんでいます"], en: `${cap(subj(p))} ${s3(p, "live", "lives")} alone.` }; }],
  [7, () => { const h = pick(T_HOMETOPIC), a = pick(T_HOMEADJ); return { tiles: [...h[0], "は", a[0] + "です"], en: `${h[1]} is ${a[1]}.` }; }],
  [7, () => { const h = pick(T_HOMETOPIC), a = pick(T_HOMEADJ); return { tiles: [...h[0], "は", a[0].slice(0, -1) + "くないです"], en: `${h[1]} isn't ${a[1]}.` }; }],
  [7, () => { const h = pick(T_HOMETOPIC); const [a, b] = shuffle(T_HOMEADJ.filter(x => ["{古|ふる}い", "あかるい", "{小|ちい}さい", "せまい", "ひろい", "{新|あたら}しい"].includes(x[0]))).slice(0, 2); return { tiles: [...h[0], "は", a[0] + "です。", "でも、", b[0] + "です"], en: `${h[1]} is ${a[1]}. But it's ${b[1]}.` }; }],
  [7, () => { const pl = pick([["こうえん", "a park"], ["デパート", "a department store"], ["レストラン", "a restaurant"], ["すしや", "a sushi restaurant"]]); return { tiles: ["ちかく", "に", pl[0], "が", "あります"], en: `There is ${pl[1]} nearby.` }; }],
  ],
});
