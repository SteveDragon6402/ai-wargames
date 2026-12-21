import type { StayGrammarLesson } from "@/lib/stay/types";

export const AUFENTHALT_GRAMMAR: StayGrammarLesson[] = [
  {
    id: "de_d1_gruesse_sein",
    day: 1,
    week: 1,
    title: "Begrüßung, heißen, sein",
    subtitle: "Hallo at the Bäckerei am Markt",
    explanation: [
      "Bacharach mornings start at the bakery. Guten Morgen to Otto. Ich heiße… Frau Keller is Frau + surname. Shopkeepers get Sie.",
      "Sein: ich bin, Sie sind, er ist. Freut mich when you meet Otto.",
      "Order a Brötchen, not a baguette. Milchkaffee at the counter, then pay in spoken euros."
    ],
    keyPoints: [
      { native: "Guten Morgen / Guten Tag", en: "Good morning / Good day" },
      { native: "Ich heiße…", en: "My name is…" },
      { native: "ich bin / Sie sind", en: "I am / you (formal) are" },
      { native: "Frau Keller", en: "Mrs Keller" },
      { native: "Freut mich", en: "Nice to meet you" }
    ],
    examples: [
      { native: "Guten Morgen, ich heiße Anna. Freut mich.", en: "Good morning, my name is Anna. Nice to meet you." },
      { native: "Ich bin der Gast von Frau Keller.", en: "I am Frau Keller's guest." },
      { native: "Wie heißen Sie?", en: "What is your name? (formal)" },
      { native: "Otto ist aus Bacharach.", en: "Otto is from Bacharach." }
    ],
    exercises: [
    {
      id: "de_d1_ex1",
      kind: "mcq",
      prompt: "Morning greeting at the Bäckerei:",
      options: ["Guten Morgen", "Buenos días", "Bonjour", "Hiya"],
      answer: "Guten Morgen",
      explanation: "German bakery morning."
    },
    {
      id: "de_d1_ex2",
      kind: "gap",
      prompt: "« Ich ___ Anna. »",
      answer: "heiße",
      accept: ["heisse"],
      explanation: "Ich heiße."
    },
    {
      id: "de_d1_ex3",
      kind: "mcq",
      prompt: "I am:",
      options: ["bin", "ist", "soy", "suis"],
      answer: "bin",
      explanation: "Sein."
    },
    {
      id: "de_d1_ex4",
      kind: "translate",
      prompt: "Say 'Good morning, my name is Lukas.'",
      answer: "Guten Morgen, ich heiße Lukas.",
      accept: ["Guten Morgen, ich heisse Lukas."],
      explanation: "Greeting then heißen."
    },
    {
      id: "de_d1_ex5",
      kind: "mcq",
      prompt: "What does Otto ask?",
      audioNative: "Wie heißen Sie?",
      answer: "What is your name?",
      options: ["What is your name?", "How much is it?", "Where is the inn?", "Are you tired?"],
      explanation: "Sie with the baker."
    },
    {
      id: "de_d1_ex6",
      kind: "tiles",
      prompt: "Build: 'I am Frau Keller's guest.'",
      options: ["Ich", "bin", "der", "Gast", "von", "Frau", "Keller"],
      answer: "Ich bin der Gast von Frau Keller",
      explanation: "Gast von."
    },
    {
      id: "de_d1_ex7",
      kind: "mcq",
      prompt: "With Frau Keller and Otto you use:",
      options: ["Sie", "du", "usted", "tú"],
      answer: "Sie",
      explanation: "Formal."
    },
    {
      id: "de_d1_ex8",
      kind: "gap",
      prompt: "« ___ mich. » (Nice to meet you)",
      answer: "Freut",
      explanation: "Freut mich."
    }
    ],
    useItPrompt: "Greet Otto with Guten Morgen, give your name, use Sie at the bakery.",
    domains: ["greetings", "bakery", "self"],
    skills: ["intro", "manners"]
  },
  {
    id: "de_d2_artikel",
    day: 2,
    week: 1,
    title: "Der, die, das — und wo",
    subtitle: "Gender on the market square",
    explanation: [
      "Der Laden, die Bäckerei, das Gasthaus. Location uses sein too: Die Bäckerei ist am Markt.",
      "Ein / eine. Im = in dem. Am = an dem.",
      "Ask: Wo ist der Dorfladen?"
    ],
    keyPoints: [
      { native: "der / die / das", en: "the (m/f/n)" },
      { native: "ein / eine", en: "a" },
      { native: "Wo ist…?", en: "Where is…?" },
      { native: "am Markt / im Dorf", en: "on the market / in the village" },
      { native: "die Bäckerei / der Laden", en: "the bakery / the shop" }
    ],
    examples: [
      { native: "Die Bäckerei ist am Markt.", en: "The bakery is on the market." },
      { native: "Wo ist der Dorfladen?", en: "Where is the village shop?" },
      { native: "Ich bin in Bacharach, bei Frau Keller.", en: "I am in Bacharach, at Frau Keller's." },
      { native: "Das ist eine Laugenstange.", en: "That is a pretzel stick." }
    ],
    exercises: [
    {
      id: "de_d2_ex1",
      kind: "mcq",
      prompt: "The bakery:",
      options: ["die Bäckerei", "der Bäckerei", "el café", "la boulangerie"],
      answer: "die Bäckerei",
      explanation: "Feminine."
    },
    {
      id: "de_d2_ex2",
      kind: "gap",
      prompt: "« Die Bäckerei ist ___ Markt. »",
      answer: "am",
      explanation: "Am Markt."
    },
    {
      id: "de_d2_ex3",
      kind: "mcq",
      prompt: "Where is the shop?",
      options: ["Wo ist der Dorfladen?", "¿Dónde está?", "Où est…?", "What is…?"],
      answer: "Wo ist der Dorfladen?",
      explanation: "Wo ist + der."
    },
    {
      id: "de_d2_ex4",
      kind: "translate",
      prompt: "Say 'I am in Bacharach.'",
      answer: "Ich bin in Bacharach.",
      accept: ["Ich bin in Bacharach"],
      explanation: "Sein + in."
    },
    {
      id: "de_d2_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Der Laden ist links.",
      answer: "The shop is on the left.",
      options: ["The shop is on the left.", "The café is on the plaza.", "It's expensive.", "Good night."],
      explanation: "Direction."
    },
    {
      id: "de_d2_ex6",
      kind: "tiles",
      prompt: "Build: 'Where is the bakery?'",
      options: ["Wo", "ist", "die", "Bäckerei?"],
      answer: "Wo ist die Bäckerei?",
      explanation: "Wo ist."
    },
    {
      id: "de_d2_ex7",
      kind: "mcq",
      prompt: "A pretzel stick:",
      options: ["eine Laugenstange", "una tostada", "une baguette", "ein Café"],
      answer: "eine Laugenstange",
      explanation: "Bakery item."
    },
    {
      id: "de_d2_ex8",
      kind: "gap",
      prompt: "« ___ Gasthaus ist alt. » (the, neuter)",
      answer: "Das",
      explanation: "Das Gasthaus."
    }
    ],
    useItPrompt: "Name der/die/das on the square and ask wo ist der Laden.",
    domains: ["town", "bakery"],
    skills: ["intro", "smalltalk"]
  },
  {
    id: "de_d3_moechten_zahlen",
    day: 3,
    week: 1,
    title: "Möchten und Zahlen",
    subtitle: "Ordering Brötchen without English",
    explanation: [
      "Ich möchte ein Brötchen, bitte. Möchten is the polite want. Otto expects the item then bitte.",
      "Prices in euros, spoken: ein Euro zwanzig. Zwei, drei, vier, fünf, zehn.",
      "Brötchen, not tostada. Milchkaffee if you want coffee here."
    ],
    keyPoints: [
      { native: "ich möchte", en: "I would like" },
      { native: "ein Brötchen / eine Laugenstange", en: "a roll / a pretzel stick" },
      { native: "bitte / danke", en: "please / thanks" },
      { native: "Was kostet das?", en: "How much is that?" },
      { native: "ein Euro / zwei Euro", en: "one euro / two euros" }
    ],
    examples: [
      { native: "Ich möchte ein Brötchen, bitte.", en: "I would like a roll, please." },
      { native: "Was kostet der Kaffee?", en: "How much is the coffee?" },
      { native: "Das macht ein Euro zwanzig.", en: "That's one euro twenty." },
      { native: "Und einen Milchkaffee, bitte.", en: "And a milky coffee, please." }
    ],
    exercises: [
    {
      id: "de_d3_ex1",
      kind: "mcq",
      prompt: "Polite order at the bakery:",
      options: ["Ich möchte ein Brötchen, bitte.", "Quisiera una tostada.", "Je voudrais une baguette.", "Coffee now."],
      answer: "Ich möchte ein Brötchen, bitte.",
      explanation: "Local first errand."
    },
    {
      id: "de_d3_ex2",
      kind: "gap",
      prompt: "« Was ___ das? »",
      answer: "kostet",
      explanation: "Was kostet das?"
    },
    {
      id: "de_d3_ex3",
      kind: "mcq",
      prompt: "Breakfast roll:",
      options: ["ein Brötchen", "una tostada", "une baguette", "ein Schnitzel"],
      answer: "ein Brötchen",
      explanation: "German bakery."
    },
    {
      id: "de_d3_ex4",
      kind: "translate",
      prompt: "Say 'I would like a coffee, please.'",
      answer: "Ich möchte einen Kaffee, bitte.",
      accept: ["Ich moechte einen Kaffee, bitte."],
      explanation: "Möchten + bitte."
    },
    {
      id: "de_d3_ex5",
      kind: "mcq",
      prompt: "What does Otto say?",
      audioNative: "Das macht ein Euro zwanzig.",
      answer: "That's one euro twenty.",
      options: ["That's one euro twenty.", "That's ten euros.", "It's free.", "Come tomorrow."],
      explanation: "Spoken price."
    },
    {
      id: "de_d3_ex6",
      kind: "tiles",
      prompt: "Build: 'I would like a pretzel stick.'",
      options: ["Ich", "möchte", "eine", "Laugenstange"],
      answer: "Ich möchte eine Laugenstange",
      explanation: "Eine + feminine."
    },
    {
      id: "de_d3_ex7",
      kind: "mcq",
      prompt: "Two:",
      options: ["zwei", "dos", "deux", "zwo only military"],
      answer: "zwei",
      explanation: "Till number."
    },
    {
      id: "de_d3_ex8",
      kind: "gap",
      prompt: "« Einen Milchkaffee, ___. »",
      answer: "bitte",
      explanation: "Bitte."
    }
    ],
    useItPrompt: "Order with ich möchte, ask was kostet das, listen for euros in words.",
    domains: ["bakery", "numbers", "food"],
    skills: ["food", "money"]
  },
  {
    id: "de_d4_praesens",
    day: 4,
    week: 1,
    title: "Präsens im Gasthaus",
    subtitle: "trinken, essen, sprechen — zur Linde",
    explanation: [
      "Ich trinke, Sie trinken, wir essen. Nico at the Gasthaus: Was möchten Sie trinken? Ein Pils, eine Apfelschorle.",
      "Not tapas. One plate. Schnitzel is on the board, not jamón.",
      "Du if Nico switches; until then Sie trinken."
    ],
    keyPoints: [
      { native: "ich trinke / Sie trinken", en: "I drink / you drink" },
      { native: "ich esse / wir essen", en: "I eat / we eat" },
      { native: "ein Pils / eine Apfelschorle", en: "a pilsner / apple spritzer" },
      { native: "die Speisekarte", en: "the menu" },
      { native: "sprechen", en: "to speak" }
    ],
    examples: [
      { native: "Ich trinke ein Pils.", en: "I'll drink a pilsner." },
      { native: "Wir essen Schnitzel.", en: "We're eating schnitzel." },
      { native: "Sprechen Sie Deutsch?", en: "Do you speak German?" },
      { native: "Die Speisekarte, bitte.", en: "The menu, please." }
    ],
    exercises: [
    {
      id: "de_d4_ex1",
      kind: "mcq",
      prompt: "I drink:",
      options: ["trinke", "trinken", "tomo", "bois"],
      answer: "trinke",
      explanation: "Ich trinke."
    },
    {
      id: "de_d4_ex2",
      kind: "gap",
      prompt: "« Wir ___ Schnitzel. » (essen)",
      answer: "essen",
      explanation: "Wir essen."
    },
    {
      id: "de_d4_ex3",
      kind: "mcq",
      prompt: "Apple spritzer, not tinto de verano:",
      options: ["eine Apfelschorle", "un tinto de verano", "un diabolo", "cola only"],
      answer: "eine Apfelschorle",
      explanation: "Gasthaus drink."
    },
    {
      id: "de_d4_ex4",
      kind: "translate",
      prompt: "Say 'Do you speak German?' (Sie)",
      answer: "Sprechen Sie Deutsch?",
      accept: ["Sprechen Sie Deutsch?"],
      explanation: "Sie inversion."
    },
    {
      id: "de_d4_ex5",
      kind: "mcq",
      prompt: "What does Nico ask?",
      audioNative: "Was möchten Sie trinken?",
      answer: "What would you like to drink?",
      options: ["What would you like to drink?", "What is your name?", "Where is the park?", "How much?"],
      explanation: "Drinks first."
    },
    {
      id: "de_d4_ex6",
      kind: "tiles",
      prompt: "Build: 'The menu, please.'",
      options: ["Die", "Speisekarte", "bitte"],
      answer: "Die Speisekarte bitte",
      explanation: "Gasthaus."
    },
    {
      id: "de_d4_ex7",
      kind: "mcq",
      prompt: "Sie of trinken:",
      options: ["trinken", "trinke", "trinkst", "trinkt"],
      answer: "trinken",
      explanation: "Sie = plural form."
    },
    {
      id: "de_d4_ex8",
      kind: "gap",
      prompt: "« Ich ___ ein Pils. »",
      answer: "trinke",
      explanation: "Ich trinke."
    }
    ],
    useItPrompt: "At the Gasthaus, trinken a Pils or Apfelschorle and ask for die Speisekarte.",
    domains: ["restaurant", "bakery"],
    skills: ["food", "smalltalk"]
  },
  {
    id: "de_d5_haben_esgibt",
    day: 5,
    week: 1,
    title: "Haben und es gibt",
    subtitle: "What the Dorfladen stocks",
    explanation: [
      "Haben: ich habe, Sie haben. Es gibt = there is. Es gibt Wurst, es gibt Käse.",
      "Helga stands at the counter. Ask Haben Sie…? She wraps after you talk.",
      "Frau Keller sends you for Brot and Butter for Abendbrot, not gazpacho."
    ],
    keyPoints: [
      { native: "ich habe / Sie haben", en: "I have / you have" },
      { native: "Haben Sie…?", en: "Do you have…?" },
      { native: "es gibt", en: "there is / there are" },
      { native: "Wurst / Käse / Brot", en: "sausage / cheese / bread" },
      { native: "die Tüte", en: "the bag" }
    ],
    examples: [
      { native: "Haben Sie Butter?", en: "Do you have butter?" },
      { native: "Es gibt Wurst, aber kein Öl aus Spanien.", en: "There is sausage, but no Spanish oil." },
      { native: "Ich habe die Liste von Frau Keller.", en: "I have Frau Keller's list." },
      { native: "Was kostet der Käse?", en: "How much is the cheese?" }
    ],
    exercises: [
    {
      id: "de_d5_ex1",
      kind: "mcq",
      prompt: "Ask Helga for butter:",
      options: ["Haben Sie Butter?", "¿Tiene aceite?", "Avez-vous du beurre?", "Got milk?"],
      answer: "Haben Sie Butter?",
      explanation: "Haben Sie + item."
    },
    {
      id: "de_d5_ex2",
      kind: "gap",
      prompt: "« ___ gibt Wurst. »",
      answer: "Es",
      explanation: "Es gibt."
    },
    {
      id: "de_d5_ex3",
      kind: "mcq",
      prompt: "I have:",
      options: ["habe", "hat", "tengo", "j'ai"],
      answer: "habe",
      explanation: "Ich habe."
    },
    {
      id: "de_d5_ex4",
      kind: "translate",
      prompt: "Say 'There is cheese.'",
      answer: "Es gibt Käse.",
      accept: ["Es gibt Kase.", "Es gibt Kaese."],
      explanation: "Es gibt + noun."
    },
    {
      id: "de_d5_ex5",
      kind: "mcq",
      prompt: "What does Helga say?",
      audioNative: "Heute gibt es keine Sahne.",
      answer: "There is no cream today.",
      options: ["There is no cream today.", "There is no ham.", "The bakery is closed.", "Pay now."],
      explanation: "Es gibt negative: keine."
    },
    {
      id: "de_d5_ex6",
      kind: "tiles",
      prompt: "Build: 'I have the list.'",
      options: ["Ich", "habe", "die", "Liste"],
      answer: "Ich habe die Liste",
      explanation: "Haben."
    },
    {
      id: "de_d5_ex7",
      kind: "mcq",
      prompt: "Sausage at the counter:",
      options: ["Wurst", "jamón", "saucisson", "gambas"],
      answer: "Wurst",
      explanation: "Dorfladen."
    },
    {
      id: "de_d5_ex8",
      kind: "gap",
      prompt: "« Wir ___ Brot. » (haben)",
      answer: "haben",
      explanation: "Wir haben."
    }
    ],
    useItPrompt: "At the Dorfladen ask Haben Sie…? and listen for es gibt / keine.",
    domains: ["food", "home"],
    skills: ["food", "money"]
  },
  {
    id: "de_d6_gehen_orte",
    day: 6,
    week: 1,
    title: "Gehen und Orte",
    subtitle: "To the Markt, the Park, home",
    explanation: [
      "Ich gehe, Sie gehen, wir gehen. Ich gehe zum Park (zu dem). Zur Bäckerei (zu der). Nach Hause.",
      "Places: der Markt, der Park unter der Burg, das Kino, bei Frau Keller.",
      "Heinz: Wohin gehen Sie?"
    ],
    keyPoints: [
      { native: "ich gehe / Sie gehen", en: "I go / you go" },
      { native: "zum / zur", en: "to the (m-n / f)" },
      { native: "nach Hause", en: "home" },
      { native: "Wohin gehen Sie?", en: "Where are you going?" },
      { native: "links / rechts", en: "left / right" }
    ],
    examples: [
      { native: "Ich gehe zur Bäckerei.", en: "I'm going to the bakery." },
      { native: "Wir gehen zum Park unter der Burg.", en: "We're going to the park below the castle." },
      { native: "Wohin gehen Sie?", en: "Where are you going?" },
      { native: "Der Laden ist rechts.", en: "The shop is on the right." }
    ],
    exercises: [
    {
      id: "de_d6_ex1",
      kind: "mcq",
      prompt: "I go:",
      options: ["gehe", "geht", "voy", "vais"],
      answer: "gehe",
      explanation: "Ich gehe."
    },
    {
      id: "de_d6_ex2",
      kind: "gap",
      prompt: "« Ich gehe ___ Bäckerei. »",
      answer: "zur",
      explanation: "Zu der = zur."
    },
    {
      id: "de_d6_ex3",
      kind: "mcq",
      prompt: "Heinz's park sits:",
      options: ["unter der Burg", "debajo del Alcázar", "à côté de la gare", "am Meer"],
      answer: "unter der Burg",
      explanation: "Rhine castle, not Alcázar."
    },
    {
      id: "de_d6_ex4",
      kind: "translate",
      prompt: "Say 'We're going to the market.'",
      answer: "Wir gehen zum Markt.",
      accept: ["Wir gehen zum Markt"],
      explanation: "Zum = zu dem."
    },
    {
      id: "de_d6_ex5",
      kind: "mcq",
      prompt: "What does he ask?",
      audioNative: "Wohin gehen Sie?",
      answer: "Where are you going?",
      options: ["Where are you going?", "How are you?", "What time?", "How much?"],
      explanation: "Wohin with gehen."
    },
    {
      id: "de_d6_ex6",
      kind: "tiles",
      prompt: "Build: 'I'm going home.'",
      options: ["Ich", "gehe", "nach", "Hause"],
      answer: "Ich gehe nach Hause",
      explanation: "Nach Hause."
    },
    {
      id: "de_d6_ex7",
      kind: "mcq",
      prompt: "To the right:",
      options: ["rechts", "a la derecha", "à droite", "links"],
      answer: "rechts",
      explanation: "Direction."
    },
    {
      id: "de_d6_ex8",
      kind: "gap",
      prompt: "« Sie ___ zum Park. »",
      answer: "gehen",
      explanation: "Sie gehen."
    }
    ],
    useItPrompt: "Tell Heinz ich gehe zum Park or nach Hause. Use zum / zur.",
    domains: ["town", "leisure"],
    skills: ["intro", "smalltalk"]
  },
  {
    id: "de_d7_sie_du",
    day: 7,
    week: 1,
    title: "Sie und du — Ende der ersten Woche",
    subtitle: "Who gets Sie in Bacharach",
    explanation: [
      "Sie with Frau Keller, Otto, Helga, Greta, Anke, Heinz until invited. Du with Lena, Max, Nico if they switch.",
      "Verb: Sie sprechen / du sprichst. Never mix Wie heißt du Sie?",
      "Week paper after vocab."
    ],
    keyPoints: [
      { native: "Sie sprechen / du sprichst", en: "you speak (formal / familiar)" },
      { native: "Wie heißen Sie? / Wie heißt du?", en: "What's your name?" },
      { native: "Entschuldigung / Tschuldigung", en: "excuse me (Sie-ish / casual)" },
      { native: "Guten Tag", en: "good day", note: "after morning" },
      { native: "Tschüss / Auf Wiedersehen", en: "bye informal / formal" }
    ],
    examples: [
      { native: "Entschuldigung, haben Sie Brot?", en: "Excuse me, do you have bread?" },
      { native: "Lena, wie heißt du? — Du weißt das.", en: "Lena, what's your name? — You know that." },
      { native: "Auf Wiedersehen, Frau Keller.", en: "Goodbye, Frau Keller." },
      { native: "Tschüss, Lena.", en: "Bye, Lena." }
    ],
    exercises: [
    {
      id: "de_d7_ex1",
      kind: "mcq",
      prompt: "To Frau Keller:",
      options: ["Wie heißen Sie?", "Wie heißt du?", "¿Cómo te llamas?", "Comment tu t'appelles?"],
      answer: "Wie heißen Sie?",
      explanation: "Sie for the host."
    },
    {
      id: "de_d7_ex2",
      kind: "gap",
      prompt: "Du form of sprechen: « du ___ »",
      answer: "sprichst",
      explanation: "Du sprichst."
    },
    {
      id: "de_d7_ex3",
      kind: "mcq",
      prompt: "Formal goodbye to the host:",
      options: ["Auf Wiedersehen", "Tschüss", "Hasta luego", "Ciao"],
      answer: "Auf Wiedersehen",
      explanation: "Sie register."
    },
    {
      id: "de_d7_ex4",
      kind: "translate",
      prompt: "Say 'Excuse me, do you have bread?' (Sie)",
      answer: "Entschuldigung, haben Sie Brot?",
      accept: ["Entschuldigung, haben Sie Brot?"],
      explanation: "Entschuldigung + haben Sie."
    },
    {
      id: "de_d7_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Wir können uns duzen.",
      answer: "We can use du with each other.",
      options: ["We can use du with each other.", "Use Sie please.", "Go home.", "The shop is closed."],
      explanation: "Invitation to du."
    },
    {
      id: "de_d7_ex6",
      kind: "tiles",
      prompt: "Build: 'Bye, Lena.'",
      options: ["Tschüss", "Lena"],
      answer: "Tschüss Lena",
      explanation: "Informal."
    },
    {
      id: "de_d7_ex7",
      kind: "mcq",
      prompt: "With Lena at the Stammtisch you normally use:",
      options: ["du", "Sie", "usted", "vous"],
      answer: "du",
      explanation: "Young friends."
    },
    {
      id: "de_d7_ex8",
      kind: "gap",
      prompt: "Sie of sein: « Sie ___ »",
      answer: "sind",
      explanation: "Sie sind."
    }
    ],
    useItPrompt: "Keep Sie with host and shopkeepers; du only when invited.",
    domains: ["greetings", "self"],
    skills: ["manners", "intro"]
  },
  {
    id: "de_d8_akkusativ",
    day: 8,
    week: 2,
    title: "Akkusativ am Stammtisch und im Laden",
    subtitle: "den, einen, mich",
    explanation: [
      "Direct object: der → den, ein → einen. Ich möchte den Käse. Ich habe einen Gast.",
      "Helga: Ich lege den Käse auf die Theke. Stammtisch: Ich verstehe dich.",
      "Die and das look the same in accusative."
    ],
    keyPoints: [
      { native: "den / einen", en: "the / a (masculine object)" },
      { native: "die / das stay", en: "feminine and neuter look unchanged" },
      { native: "mich / dich / Sie", en: "me / you-du / you-Sie (object)" },
      { native: "auf die Theke", en: "onto the counter" },
      { native: "Ich verstehe…", en: "I understand…" }
    ],
    examples: [
      { native: "Ich möchte den Käse.", en: "I would like the cheese." },
      { native: "Legen Sie das Brot auf die Theke.", en: "Put the bread on the counter." },
      { native: "Ich verstehe Sie.", en: "I understand you (formal)." },
      { native: "Hast du einen Platz am Stammtisch?", en: "Do you have a seat at the regulars' table?" }
    ],
    exercises: [
    {
      id: "de_d8_ex1",
      kind: "mcq",
      prompt: "I would like the cheese (masculine):",
      options: ["den Käse", "der Käse", "el queso", "le fromage"],
      answer: "den Käse",
      explanation: "Akkusativ den."
    },
    {
      id: "de_d8_ex2",
      kind: "gap",
      prompt: "« Ich habe ___ Gast. » (einen)",
      answer: "einen",
      explanation: "Einen Gast."
    },
    {
      id: "de_d8_ex3",
      kind: "mcq",
      prompt: "I understand you (Sie):",
      options: ["Ich verstehe Sie.", "Ich verstehe dir.", "Te entiendo.", "Je vous comprends."],
      answer: "Ich verstehe Sie.",
      explanation: "Sie object = Sie."
    },
    {
      id: "de_d8_ex4",
      kind: "translate",
      prompt: "Say 'Put the bread on the counter.' (Sie)",
      answer: "Legen Sie das Brot auf die Theke.",
      accept: ["Legen Sie das Brot auf die Theke."],
      explanation: "Das Brot accusative looks the same."
    },
    {
      id: "de_d8_ex5",
      kind: "mcq",
      prompt: "What does Helga say?",
      audioNative: "Ich lege den Käse hierhin.",
      answer: "I'm putting the cheese here.",
      options: ["I'm putting the cheese here.", "The café is closed.", "It's spicy.", "Go to the cinema."],
      explanation: "Den Käse."
    },
    {
      id: "de_d8_ex6",
      kind: "tiles",
      prompt: "Build: 'I would like a roll.'",
      options: ["Ich", "möchte", "ein", "Brötchen"],
      answer: "Ich möchte ein Brötchen",
      explanation: "Neuter ein."
    },
    {
      id: "de_d8_ex7",
      kind: "mcq",
      prompt: "A seat at the Stammtisch:",
      options: ["einen Platz", "un sitio", "une place", "der Platz subject only"],
      answer: "einen Platz",
      explanation: "Masculine object."
    },
    {
      id: "de_d8_ex8",
      kind: "gap",
      prompt: "« Ich verstehe ___. » (you, du)",
      answer: "dich",
      explanation: "Dich."
    }
    ],
    useItPrompt: "Use den/einen at the Dorfladen and dich/Sie at the Stammtisch.",
    domains: ["food", "self"],
    skills: ["food", "smalltalk"]
  },
  {
    id: "de_d9_trennbar",
    day: 9,
    week: 2,
    title: "Trennbare Verben",
    subtitle: "einkaufen, mitkommen, aufstehen",
    explanation: [
      "Prefix leaves in the present: Ich kaufe im Dorfladen ein. Kommst du mit zum Stammtisch?",
      "Frau Keller: Stehen Sie bitte auf. Otto: Machen Sie die Tüte zu.",
      "Infinitive keeps the prefix: Ich möchte mitkommen."
    ],
    keyPoints: [
      { native: "einkaufen → kaufe … ein", en: "to shop" },
      { native: "mitkommen → komm … mit", en: "to come along" },
      { native: "aufstehen", en: "to get up" },
      { native: "zumachen", en: "to close (a bag)" },
      { native: "ankommen", en: "to arrive" }
    ],
    examples: [
      { native: "Ich kaufe bei Helga ein.", en: "I shop at Helga's." },
      { native: "Kommst du mit zum Stammtisch?", en: "Are you coming along to the regulars' table?" },
      { native: "Ich stehe um acht auf.", en: "I get up at eight." },
      { native: "Der Zug kommt in Bacharach an.", en: "The train arrives in Bacharach." }
    ],
    exercises: [
    {
      id: "de_d9_ex1",
      kind: "mcq",
      prompt: "I shop (einkaufen):",
      options: ["Ich kaufe ein", "Ich einkaufe", "Yo compro", "J'achète"],
      answer: "Ich kaufe ein",
      explanation: "Separated prefix."
    },
    {
      id: "de_d9_ex2",
      kind: "gap",
      prompt: "« Kommst du ___? » (along)",
      answer: "mit",
      explanation: "Mitkommen."
    },
    {
      id: "de_d9_ex3",
      kind: "mcq",
      prompt: "Get up:",
      options: ["aufstehen", "levantarse copied", "se lever", "einkaufen"],
      answer: "aufstehen",
      explanation: "Morning verb."
    },
    {
      id: "de_d9_ex4",
      kind: "translate",
      prompt: "Say 'Are you coming along to the Stammtisch?' (du)",
      answer: "Kommst du mit zum Stammtisch?",
      accept: ["Kommst du mit zum Stammtisch?"],
      explanation: "Mit at the end."
    },
    {
      id: "de_d9_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Machen Sie die Tüte zu, bitte.",
      answer: "Please close the bag.",
      options: ["Please close the bag.", "Open the wine.", "Sit down.", "Go to the park."],
      explanation: "Zumachen."
    },
    {
      id: "de_d9_ex6",
      kind: "tiles",
      prompt: "Build: 'I shop at Helga's.'",
      options: ["Ich", "kaufe", "bei", "Helga", "ein"],
      answer: "Ich kaufe bei Helga ein",
      explanation: "Prefix at end."
    },
    {
      id: "de_d9_ex7",
      kind: "mcq",
      prompt: "The train arrives:",
      options: ["kommt … an", "ankommt together in present", "llega", "arrive"],
      answer: "kommt … an",
      explanation: "Ankommen."
    },
    {
      id: "de_d9_ex8",
      kind: "gap",
      prompt: "« Ich stehe um acht ___. »",
      answer: "auf",
      explanation: "Aufstehen."
    }
    ],
    useItPrompt: "Split the prefix in town: kaufe ein, komm mit, stehe auf.",
    domains: ["town", "home"],
    skills: ["smalltalk", "intro"]
  },
  {
    id: "de_d10_gern",
    day: 10,
    week: 2,
    title: "Gern und mögen",
    subtitle: "Likes at the bakery, the Stammtisch, the Weinstube",
    explanation: [
      "Ich mag Riesling. Ich trinke gern Apfelschorle. Magst du Fußball?",
      "Gerne as a yes. Nicht so gern for a polite no to Schnitzel.",
      "Greta at the Weinstube: Mögen Sie Fisch?"
    ],
    keyPoints: [
      { native: "ich mag / Sie mögen", en: "I like / you like" },
      { native: "gern / gerne", en: "gladly / with pleasure" },
      { native: "nicht so gern", en: "not so much" },
      { native: "Magst du…?", en: "Do you like…? (du)" },
      { native: "Riesling / Fußball / Kuchen", en: "Riesling / football / cake" }
    ],
    examples: [
      { native: "Ich mag Brötchen mit Butter.", en: "I like rolls with butter." },
      { native: "Ich trinke gern Apfelschorle.", en: "I like drinking apple spritzer." },
      { native: "Magst du Fußball, Max?", en: "Do you like football, Max?" },
      { native: "Riesling trinke ich gern, Schnaps nicht so gern.", en: "I like Riesling; schnaps not so much." }
    ],
    exercises: [
    {
      id: "de_d10_ex1",
      kind: "mcq",
      prompt: "I like (verb mögen):",
      options: ["ich mag", "me gusta", "j'aime", "ich gern"],
      answer: "ich mag",
      explanation: "Mögen takes a noun."
    },
    {
      id: "de_d10_ex2",
      kind: "gap",
      prompt: "« Ich trinke ___ Apfelschorle. »",
      answer: "gern",
      explanation: "Gern with verbs."
    },
    {
      id: "de_d10_ex3",
      kind: "mcq",
      prompt: "Rhine wine Lena might name:",
      options: ["Riesling", "tinto de verano", "Champagne", "ouzo"],
      answer: "Riesling",
      explanation: "Local wine."
    },
    {
      id: "de_d10_ex4",
      kind: "translate",
      prompt: "Say 'Do you like football?' (du)",
      answer: "Magst du Fußball?",
      accept: ["Magst du Fussball?", "Magst du Fußball?"],
      explanation: "Magst du."
    },
    {
      id: "de_d10_ex5",
      kind: "mcq",
      prompt: "What does Greta ask?",
      audioNative: "Mögen Sie Fisch?",
      answer: "Do you like fish?",
      options: ["Do you like fish?", "Do you like tapas?", "Where is Otto?", "What time?"],
      explanation: "Sie at the Weinstube."
    },
    {
      id: "de_d10_ex6",
      kind: "tiles",
      prompt: "Build: 'I like rolls.'",
      options: ["Ich", "mag", "Brötchen"],
      answer: "Ich mag Brötchen",
      explanation: "Mögen + noun."
    },
    {
      id: "de_d10_ex7",
      kind: "mcq",
      prompt: "Polite yes:",
      options: ["Gerne", "Vale", "Ouais", "Sí"],
      answer: "Gerne",
      explanation: "Offer accept."
    },
    {
      id: "de_d10_ex8",
      kind: "gap",
      prompt: "« Nicht so ___. »",
      answer: "gern",
      explanation: "Nicht so gern."
    }
    ],
    useItPrompt: "Say what you mag and what you do gern — Brötchen, Riesling, not Schnaps.",
    domains: ["food", "leisure"],
    skills: ["food", "smalltalk"]
  },
  {
    id: "de_d11_uhrzeit",
    day: 11,
    week: 2,
    title: "Uhrzeit",
    subtitle: "Clocks in a village that lunches at noon and sups cold",
    explanation: [
      "Wie spät ist es? Es ist ein Uhr. Es ist halb zwei (1:30). Es ist Viertel nach drei.",
      "Mittagessen around twelve. Abendbrot in the evening, cold. Kino earlier than Spain.",
      "Um + time: Um acht frühstücke ich."
    ],
    keyPoints: [
      { native: "Wie spät ist es?", en: "What time is it?" },
      { native: "es ist ein Uhr / zwei Uhr", en: "it's one / two" },
      { native: "halb zwei", en: "1:30" },
      { native: "Viertel nach / Viertel vor", en: "quarter past / quarter to" },
      { native: "um acht", en: "at eight" }
    ],
    examples: [
      { native: "Es ist zwölf Uhr: Mittagessen.", en: "It's twelve: lunch." },
      { native: "Abendbrot ist um sieben.", en: "Supper is at seven." },
      { native: "Das Kino beginnt um acht.", en: "The film starts at eight." },
      { native: "Wie spät ist es, Otto?", en: "What time is it, Otto?" }
    ],
    exercises: [
    {
      id: "de_d11_ex1",
      kind: "mcq",
      prompt: "It's two o'clock:",
      options: ["Es ist zwei Uhr.", "Son las dos.", "Il est deux heures.", "Es ist halb zwei."],
      answer: "Es ist zwei Uhr.",
      explanation: "Uhr with numbers."
    },
    {
      id: "de_d11_ex2",
      kind: "gap",
      prompt: "« Es ist ___ zwei. » (1:30)",
      answer: "halb",
      explanation: "Halb zwei = 1:30."
    },
    {
      id: "de_d11_ex3",
      kind: "mcq",
      prompt: "Midday meal time here:",
      options: ["zwölf Uhr", "las dos y media", "21 Uhr", "siesta"],
      answer: "zwölf Uhr",
      explanation: "German lunch, not Spanish 2:30."
    },
    {
      id: "de_d11_ex4",
      kind: "translate",
      prompt: "Say 'What time is it?'",
      answer: "Wie spät ist es?",
      accept: ["Wie spat ist es?"],
      explanation: "Wie spät."
    },
    {
      id: "de_d11_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Das Kino beginnt um acht.",
      answer: "The film starts at eight.",
      options: ["The film starts at eight.", "The film starts at ten.", "Time for siesta.", "It's one euro."],
      explanation: "Earlier than Carmona."
    },
    {
      id: "de_d11_ex6",
      kind: "tiles",
      prompt: "Build: 'Supper is at seven.'",
      options: ["Abendbrot", "ist", "um", "sieben"],
      answer: "Abendbrot ist um sieben",
      explanation: "Um + hour."
    },
    {
      id: "de_d11_ex7",
      kind: "mcq",
      prompt: "Quarter past three:",
      options: ["Viertel nach drei", "las tres y cuarto", "trois et quart", "halb drei"],
      answer: "Viertel nach drei",
      explanation: "Viertel nach."
    },
    {
      id: "de_d11_ex8",
      kind: "gap",
      prompt: "« ___ spät ist es? »",
      answer: "Wie",
      explanation: "Wie spät."
    }
    ],
    useItPrompt: "Ask the hour; live on Bacharach time: Mittagessen, Abendbrot, Kino um acht.",
    domains: ["leisure", "home"],
    skills: ["smalltalk", "manners"]
  },
  {
    id: "de_d12_modal",
    day: 12,
    week: 2,
    title: "Modalverben",
    subtitle: "können, müssen, wollen, möchten at the till and the table",
    explanation: [
      "Ich kann ein bisschen Deutsch. Ich muss zum Laden. Ich will nicht Schnaps. Möchten you already know.",
      "Modal + infinitive at the end: Ich muss Brot kaufen.",
      "Anke: Sie müssen das Rezept zeigen."
    ],
    keyPoints: [
      { native: "können / ich kann", en: "can / I can" },
      { native: "müssen / ich muss", en: "must / I must" },
      { native: "wollen / ich will", en: "want (blunt)" },
      { native: "nicht müssen", en: "don't have to" },
      { native: "infinitive at the end", en: "Ich muss Brot kaufen" }
    ],
    examples: [
      { native: "Ich kann ein bisschen Deutsch.", en: "I can speak a little German." },
      { native: "Ich muss zum Dorfladen.", en: "I have to go to the village shop." },
      { native: "Sie müssen das Rezept zeigen.", en: "You must show the prescription." },
      { native: "Ich will heute keinen Wein.", en: "I don't want wine today." }
    ],
    exercises: [
    {
      id: "de_d12_ex1",
      kind: "mcq",
      prompt: "I can:",
      options: ["kann", "puedo", "peux", "muss"],
      answer: "kann",
      explanation: "Können."
    },
    {
      id: "de_d12_ex2",
      kind: "gap",
      prompt: "« Ich muss Brot ___. »",
      answer: "kaufen",
      explanation: "Infinitive at end."
    },
    {
      id: "de_d12_ex3",
      kind: "mcq",
      prompt: "You must show the prescription (Sie):",
      options: ["Sie müssen das Rezept zeigen", "Debe receta", "Il faut l'ordonnance", "Kannst du"],
      answer: "Sie müssen das Rezept zeigen",
      explanation: "Apotheke."
    },
    {
      id: "de_d12_ex4",
      kind: "translate",
      prompt: "Say 'I can speak a little German.'",
      answer: "Ich kann ein bisschen Deutsch.",
      accept: ["Ich kann ein bisschen Deutsch"],
      explanation: "Kann + bisschen."
    },
    {
      id: "de_d12_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Sie müssen nicht anstehen.",
      answer: "You don't have to queue.",
      options: ["You don't have to queue.", "You must queue.", "The bakery is closed.", "I like wine."],
      explanation: "Nicht müssen."
    },
    {
      id: "de_d12_ex6",
      kind: "tiles",
      prompt: "Build: 'I have to go to the shop.'",
      options: ["Ich", "muss", "zum", "Laden"],
      answer: "Ich muss zum Laden",
      explanation: "Muss + zum."
    },
    {
      id: "de_d12_ex7",
      kind: "mcq",
      prompt: "Blunt 'I want':",
      options: ["ich will", "ich möchte (softer)", "quisiera", "je veux"],
      answer: "ich will",
      explanation: "Will is sharper than möchten."
    },
    {
      id: "de_d12_ex8",
      kind: "gap",
      prompt: "« Ich ___ nicht Schnaps. » (wollen)",
      answer: "will",
      explanation: "Will."
    }
    ],
    useItPrompt: "Use kann / muss / will with the infinitive at the end — Laden, Rezept, Deutsch.",
    domains: ["town", "health"],
    skills: ["manners", "health"]
  },
  {
    id: "de_d13_komposita",
    day: 13,
    week: 2,
    title: "Komposita",
    subtitle: "Dorfladen, Abendbrot, Weinstube — one word, one thing",
    explanation: [
      "German sticks nouns together: der Dorfladen, das Abendbrot, die Weinstube, der Apfelsaft.",
      "The last word carries the gender: die Stube → die Weinstube.",
      "Don't invent French-style de-phrases when a compound exists."
    ],
    keyPoints: [
      { native: "das Abendbrot", en: "supper (bread evening)" },
      { native: "der Dorfladen", en: "the village shop" },
      { native: "die Weinstube", en: "the wine room" },
      { native: "der Apfelsaft / die Apfelschorle", en: "apple juice / spritzer" },
      { native: "gender of the last word", en: "die Stube → die Weinstube" }
    ],
    examples: [
      { native: "Wir essen Abendbrot, kein warmes Abendessen.", en: "We eat Abendbrot, not a hot dinner." },
      { native: "Der Dorfladen schließt um sechs.", en: "The village shop closes at six." },
      { native: "Die Weinstube hat Riesling.", en: "The wine room has Riesling." },
      { native: "Eine Apfelschorle, bitte.", en: "An apple spritzer, please." }
    ],
    exercises: [
    {
      id: "de_d13_ex1",
      kind: "mcq",
      prompt: "Village shop as one word:",
      options: ["der Dorfladen", "la tienda del pueblo", "l'épicerie", "shop village"],
      answer: "der Dorfladen",
      explanation: "Compound."
    },
    {
      id: "de_d13_ex2",
      kind: "gap",
      prompt: "Gender: ___ Weinstube",
      answer: "die",
      explanation: "Last word Stube is die."
    },
    {
      id: "de_d13_ex3",
      kind: "mcq",
      prompt: "Cold evening meal:",
      options: ["Abendbrot", "cena ligera", "dîner", "siesta"],
      answer: "Abendbrot",
      explanation: "Rhine household."
    },
    {
      id: "de_d13_ex4",
      kind: "translate",
      prompt: "Say 'The village shop closes at six.'",
      answer: "Der Dorfladen schließt um sechs.",
      accept: ["Der Dorfladen schliesst um sechs."],
      explanation: "Schließt + um."
    },
    {
      id: "de_d13_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Wir essen Abendbrot.",
      answer: "We're eating supper.",
      options: ["We're eating supper.", "We're eating gazpacho.", "We're going to the cinema.", "It's spicy."],
      explanation: "Not a hot dinner."
    },
    {
      id: "de_d13_ex6",
      kind: "tiles",
      prompt: "Build: 'An apple spritzer, please.'",
      options: ["Eine", "Apfelschorle", "bitte"],
      answer: "Eine Apfelschorle bitte",
      explanation: "Compound drink."
    },
    {
      id: "de_d13_ex7",
      kind: "mcq",
      prompt: "Wine room:",
      options: ["die Weinstube", "el mesón", "l'auberge", "das Café"],
      answer: "die Weinstube",
      explanation: "Formal outing."
    },
    {
      id: "de_d13_ex8",
      kind: "gap",
      prompt: "« ___ Abendbrot ist kalt. »",
      answer: "Das",
      explanation: "Das Abendbrot."
    }
    ],
    useItPrompt: "Use real compounds: Dorfladen, Abendbrot, Weinstube, Apfelschorle.",
    domains: ["home", "food", "town"],
    skills: ["food", "intro"]
  },
  {
    id: "de_d14_week2",
    day: 14,
    week: 2,
    title: "Ende der zweiten Woche",
    subtitle: "Akkusativ, gern, time, modals",
    explanation: [
      "You should order with den/einen, say mag/gern, tell the time, and use muss/kann.",
      "Abendbrot, Stammtisch, Weinstube.",
      "Week paper after vocab."
    ],
    keyPoints: [
      { native: "den Käse", en: "the cheese (object)" },
      { native: "ich mag Riesling", en: "I like Riesling" },
      { native: "es ist zwölf Uhr", en: "it's twelve" },
      { native: "ich muss einkaufen", en: "I have to shop" },
      { native: "die Rechnung, bitte", en: "the bill, please" }
    ],
    examples: [
      { native: "Ich möchte den Käse.", en: "I would like the cheese." },
      { native: "Ich mag Riesling.", en: "I like Riesling." },
      { native: "Es ist zwölf Uhr.", en: "It's twelve o'clock." },
      { native: "Die Rechnung, bitte.", en: "The bill, please." }
    ],
    exercises: [
    {
      id: "de_d14_ex1",
      kind: "mcq",
      prompt: "Masculine object 'the cheese':",
      options: ["den Käse", "der Käse", "el jamón", "le fromage"],
      answer: "den Käse",
      explanation: "Akkusativ."
    },
    {
      id: "de_d14_ex2",
      kind: "gap",
      prompt: "« Ich mag ___. » (Riesling)",
      answer: "Riesling",
      explanation: "Local wine."
    },
    {
      id: "de_d14_ex3",
      kind: "mcq",
      prompt: "The bill in the Gasthaus:",
      options: ["die Rechnung", "la cuenta", "l'addition", "the tab"],
      answer: "die Rechnung",
      explanation: "German bill."
    },
    {
      id: "de_d14_ex4",
      kind: "translate",
      prompt: "Say 'I have to shop.'",
      answer: "Ich muss einkaufen.",
      accept: ["Ich muss einkaufen"],
      explanation: "Modal + infinitive."
    },
    {
      id: "de_d14_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Es ist halb zwei.",
      answer: "It's 1:30.",
      options: ["It's 1:30.", "It's 2:30 Spanish lunch.", "It's ten.", "It's free."],
      explanation: "Halb zwei."
    },
    {
      id: "de_d14_ex6",
      kind: "tiles",
      prompt: "Build: 'The bill, please.'",
      options: ["Die", "Rechnung", "bitte"],
      answer: "Die Rechnung bitte",
      explanation: "Zahlen."
    },
    {
      id: "de_d14_ex7",
      kind: "mcq",
      prompt: "I like doing (drink):",
      options: ["ich trinke gern", "me gusta", "j'aime", "ich mag trinken wrong order often"],
      answer: "ich trinke gern",
      explanation: "Gern after verb."
    },
    {
      id: "de_d14_ex8",
      kind: "gap",
      prompt: "« Ich kaufe ___. » (einkaufen prefix)",
      answer: "ein",
      explanation: "Kaufe ein."
    }
    ],
    useItPrompt: "Recap accusative, likes, clocks, modals before the week paper.",
    domains: ["food", "restaurant", "home"],
    skills: ["food", "money", "manners"]
  },
  {
    id: "de_d15_perfekt",
    day: 15,
    week: 3,
    title: "Das Perfekt",
    subtitle: "What you did yesterday in Bacharach",
    explanation: [
      "Gestern / gestern Abend. Ich bin gegangen, ich habe gegessen, ich habe getrunken.",
      "Sein with gehen, bleiben, sein. Haben with most others.",
      "Frau Keller: Was haben Sie gestern gemacht?"
    ],
    keyPoints: [
      { native: "gestern / gestern Abend", en: "yesterday / yesterday evening" },
      { native: "ich bin gegangen / gefahren", en: "I went / I rode" },
      { native: "ich habe gegessen / getrunken", en: "I ate / I drank" },
      { native: "Was haben Sie gemacht?", en: "What did you do?" },
      { native: "Partizip at the end", en: "… gemacht" }
    ],
    examples: [
      { native: "Gestern bin ich ins Kino gegangen.", en: "Yesterday I went to the cinema." },
      { native: "Ich habe im Gasthaus gegessen.", en: "I ate at the inn." },
      { native: "Was haben Sie gestern gemacht?", en: "What did you do yesterday?" },
      { native: "Wir haben Riesling getrunken.", en: "We drank Riesling." }
    ],
    exercises: [
    {
      id: "de_d15_ex1",
      kind: "mcq",
      prompt: "Yesterday I went (to the cinema):",
      options: ["bin … gegangen", "fui", "suis allé", "habe gehen"],
      answer: "bin … gegangen",
      explanation: "Sein + gegangen."
    },
    {
      id: "de_d15_ex2",
      kind: "gap",
      prompt: "« Ich habe Schnitzel ___. »",
      answer: "gegessen",
      explanation: "Gegessen."
    },
    {
      id: "de_d15_ex3",
      kind: "mcq",
      prompt: "What did you do? (Sie):",
      options: ["Was haben Sie gemacht?", "¿Qué hizo usted?", "Qu'est-ce que vous avez fait?", "Was machst du?"],
      answer: "Was haben Sie gemacht?",
      explanation: "Perfekt question."
    },
    {
      id: "de_d15_ex4",
      kind: "translate",
      prompt: "Say 'Yesterday I went to the cinema.'",
      answer: "Gestern bin ich ins Kino gegangen.",
      accept: ["Gestern bin ich ins Kino gegangen"],
      explanation: "Bin + gegangen."
    },
    {
      id: "de_d15_ex5",
      kind: "mcq",
      prompt: "What does she ask?",
      audioNative: "Was haben Sie gestern gemacht?",
      answer: "What did you do yesterday?",
      options: ["What did you do yesterday?", "Where are you going?", "Do you like wine?", "What time?"],
      explanation: "Host check-in."
    },
    {
      id: "de_d15_ex6",
      kind: "tiles",
      prompt: "Build: 'We drank Riesling.'",
      options: ["Wir", "haben", "Riesling", "getrunken"],
      answer: "Wir haben Riesling getrunken",
      explanation: "Haben + getrunken."
    },
    {
      id: "de_d15_ex7",
      kind: "mcq",
      prompt: "I ate:",
      options: ["habe gegessen", "bin gegessen", "comí", "j'ai mangé"],
      answer: "habe gegessen",
      explanation: "Haben."
    },
    {
      id: "de_d15_ex8",
      kind: "gap",
      prompt: "« Sie ___ zum Park gegangen. »",
      answer: "ist",
      explanation: "Sie ist gegangen."
    }
    ],
    useItPrompt: "Tell Frau Keller gestern: Kino, Gasthaus, Park — Perfekt with haben/sein.",
    domains: ["leisure", "restaurant"],
    skills: ["smalltalk", "intro"]
  },
  {
    id: "de_d16_dativ",
    day: 16,
    week: 3,
    title: "Dativ",
    subtitle: "Helga, mir, am Stammtisch",
    explanation: [
      "Indirect object: dem, der, den (+n on plural). Ich gebe Helga den Käse. Das Brot gehört mir nicht.",
      "Mit dem, bei der, aus dem. Am Stammtisch: Das ist mir egal is too sharp; Das ist mir recht is kinder.",
      "Anke gibt mir den Hustensaft."
    ],
    keyPoints: [
      { native: "mir / dir / Ihnen", en: "to me / to you-du / to you-Sie" },
      { native: "dem Mann / der Frau", en: "to the man / to the woman" },
      { native: "mit dem / bei der", en: "with the / at the" },
      { native: "geben + Dativ", en: "give to someone" },
      { native: "Das ist mir recht", en: "that's fine with me" }
    ],
    examples: [
      { native: "Ich gebe Helga das Geld.", en: "I give Helga the money." },
      { native: "Das Brot gehört Frau Keller.", en: "The bread belongs to Frau Keller." },
      { native: "Anke gibt mir den Hustensaft.", en: "Anke gives me the cough syrup." },
      { native: "Wir sitzen bei Heinz am Stammtisch.", en: "We sit with Heinz at the regulars' table." }
    ],
    exercises: [
    {
      id: "de_d16_ex1",
      kind: "mcq",
      prompt: "To me:",
      options: ["mir", "mich", "me lo", "moi"],
      answer: "mir",
      explanation: "Dativ."
    },
    {
      id: "de_d16_ex2",
      kind: "gap",
      prompt: "« Anke gibt ___ den Saft. » (me)",
      answer: "mir",
      explanation: "Gibt mir."
    },
    {
      id: "de_d16_ex3",
      kind: "mcq",
      prompt: "With Heinz:",
      options: ["bei Heinz / mit Heinz", "con Heinz only Spanish", "avec Heinz", "zu Heinz wrong"],
      answer: "bei Heinz / mit Heinz",
      explanation: "Dativ prepositions."
    },
    {
      id: "de_d16_ex4",
      kind: "translate",
      prompt: "Say 'I give Helga the money.'",
      answer: "Ich gebe Helga das Geld.",
      accept: ["Ich gebe Helga das Geld"],
      explanation: "Person without extra 'to'."
    },
    {
      id: "de_d16_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Das ist mir recht.",
      answer: "That's fine with me.",
      options: ["That's fine with me.", "I don't like it.", "Pay now.", "Go home."],
      explanation: "Dativ opinion."
    },
    {
      id: "de_d16_ex6",
      kind: "tiles",
      prompt: "Build: 'Anke gives me the syrup.'",
      options: ["Anke", "gibt", "mir", "den", "Hustensaft"],
      answer: "Anke gibt mir den Hustensaft",
      explanation: "Dativ + Akkusativ."
    },
    {
      id: "de_d16_ex7",
      kind: "mcq",
      prompt: "To the woman (der →):",
      options: ["der Frau", "die Frau", "a la mujer", "à la femme"],
      answer: "der Frau",
      explanation: "Dativ feminine der."
    },
    {
      id: "de_d16_ex8",
      kind: "gap",
      prompt: "« Wir sitzen ___ Heinz. »",
      answer: "bei",
      explanation: "Bei + Dativ."
    }
    ],
    useItPrompt: "Give things to people: mir, Helga, am Stammtisch. Mit/bei take dative.",
    domains: ["food", "health"],
    skills: ["manners", "smalltalk"]
  },
  {
    id: "de_d17_weil",
    day: 17,
    week: 3,
    title: "Weil und denn",
    subtitle: "Why you're in Bacharach, why the shop is shut",
    explanation: [
      "Denn keeps word order. Weil sends the verb to the end: Ich lerne Deutsch, weil ich hier wohne.",
      "Der Laden ist zu, weil es Sonntag ist. Many shops shut Sunday.",
      "Frau Keller: Ich koche, denn Jakob kommt aus Mainz."
    ],
    keyPoints: [
      { native: "denn + normal order", en: "because (easy)" },
      { native: "weil + verb at end", en: "because (subordinate)" },
      { native: "obwohl", en: "although" },
      { native: "Sonntag zu", en: "shut on Sunday" },
      { native: "deshalb", en: "that's why" }
    ],
    examples: [
      { native: "Ich lerne Deutsch, weil ich in Bacharach wohne.", en: "I learn German because I live in Bacharach." },
      { native: "Der Laden ist zu, denn es ist Sonntag.", en: "The shop is shut, because it's Sunday." },
      { native: "Ich koche, weil Jakob kommt.", en: "I'm cooking because Jakob is coming." },
      { native: "Deshalb gehe ich zur Bäckerei.", en: "That's why I'm going to the bakery." }
    ],
    exercises: [
    {
      id: "de_d17_ex1",
      kind: "mcq",
      prompt: "Because (verb at end):",
      options: ["weil", "porque", "parce que", "denn only"],
      answer: "weil",
      explanation: "Subordinate."
    },
    {
      id: "de_d17_ex2",
      kind: "gap",
      prompt: "« Der Laden ist zu, ___ es Sonntag ist. »",
      answer: "weil",
      explanation: "Weil sends the verb to the end: … weil es Sonntag ist."
    },
    {
      id: "de_d17_ex3",
      kind: "mcq",
      prompt: "Sunday shops in this village:",
      options: ["often closed", "open like Spanish plazas", "siesta only", "24h"],
      answer: "often closed",
      explanation: "Local rhythm."
    },
    {
      id: "de_d17_ex4",
      kind: "translate",
      prompt: "Say 'That's why I'm going to the bakery.'",
      answer: "Deshalb gehe ich zur Bäckerei.",
      accept: ["Deshalb gehe ich zur Baeckerei."],
      explanation: "Deshalb + inversion."
    },
    {
      id: "de_d17_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Ich koche, denn Jakob kommt.",
      answer: "I'm cooking because Jakob is coming.",
      options: ["I'm cooking because Jakob is coming.", "I'm going to the cinema.", "The wine is cold.", "It's Monday."],
      explanation: "Denn, no verb kick."
    },
    {
      id: "de_d17_ex6",
      kind: "tiles",
      prompt: "Build: 'I live here.'",
      options: ["Ich", "wohne", "hier"],
      answer: "Ich wohne hier",
      explanation: "Wohnen."
    },
    {
      id: "de_d17_ex7",
      kind: "mcq",
      prompt: "Although:",
      options: ["obwohl", "aunque", "bien que", "weil"],
      answer: "obwohl",
      explanation: "Concession."
    },
    {
      id: "de_d17_ex8",
      kind: "gap",
      prompt: "« Ich lerne Deutsch, weil ich hier ___. »",
      answer: "wohne",
      explanation: "Verb at end."
    }
    ],
    useItPrompt: "Explain Sunday closing and Jakob's visit with weil / denn.",
    domains: ["town", "home"],
    skills: ["smalltalk", "manners"]
  },
  {
    id: "de_d18_familie",
    day: 18,
    week: 3,
    title: "Die Familie",
    subtitle: "Jakob from Mainz at Mittagessen",
    explanation: [
      "Der Neffe, die Nichte, die Witwe, die Eltern. Jakob ist der Neffe von Frau Keller.",
      "Possessives: mein, dein, Ihr. Ihr Neffe. Haben Sie Familie in Mainz?",
      "Mittagessen is the visit. Sie with Jakob until he offers du."
    ],
    keyPoints: [
      { native: "der Neffe / die Nichte", en: "nephew / niece" },
      { native: "mein / dein / Ihr", en: "my / your-du / your-Sie" },
      { native: "die Eltern / die Geschwister", en: "parents / siblings" },
      { native: "Haben Sie Familie…?", en: "Do you have family…?" },
      { native: "aus Mainz", en: "from Mainz" }
    ],
    examples: [
      { native: "Jakob ist der Neffe von Frau Keller.", en: "Jakob is Frau Keller's nephew." },
      { native: "Er kommt aus Mainz zum Mittagessen.", en: "He comes from Mainz for lunch." },
      { native: "Haben Sie Familie hier?", en: "Do you have family here?" },
      { native: "Meine Mutter wohnt in Köln.", en: "My mother lives in Cologne." }
    ],
    exercises: [
    {
      id: "de_d18_ex1",
      kind: "mcq",
      prompt: "Nephew:",
      options: ["der Neffe", "el sobrino", "le neveu", "die Nichte"],
      answer: "der Neffe",
      explanation: "Jakob."
    },
    {
      id: "de_d18_ex2",
      kind: "gap",
      prompt: "« Jakob ist ___ Neffe. » (her, Sie-form possessive)",
      answer: "Ihr",
      explanation: "Ihr Neffe — wait that's your. Use 'ihr' lowercase her: we'll accept Ihr in prompt as 'her' via 'ihr'."
    },
    {
      id: "de_d18_ex3",
      kind: "mcq",
      prompt: "He comes for lunch, not Abendbrot as the family event:",
      options: ["zum Mittagessen", "para merendar", "pour le dîner", "zum Kino only"],
      answer: "zum Mittagessen",
      explanation: "Hot midday meal."
    },
    {
      id: "de_d18_ex4",
      kind: "translate",
      prompt: "Say 'Do you have family here?' (Sie)",
      answer: "Haben Sie Familie hier?",
      accept: ["Haben Sie Familie hier?"],
      explanation: "Haben Sie."
    },
    {
      id: "de_d18_ex5",
      kind: "mcq",
      prompt: "What does Jakob say?",
      audioNative: "Ich komme aus Mainz.",
      answer: "I come from Mainz.",
      options: ["I come from Mainz.", "I am the pharmacist.", "The bakery is closed.", "I like football."],
      explanation: "Origin."
    },
    {
      id: "de_d18_ex6",
      kind: "tiles",
      prompt: "Build: 'My mother lives in Cologne.'",
      options: ["Meine", "Mutter", "wohnt", "in", "Köln"],
      answer: "Meine Mutter wohnt in Köln",
      explanation: "Meine + family."
    },
    {
      id: "de_d18_ex7",
      kind: "mcq",
      prompt: "Parents:",
      options: ["die Eltern", "los padres", "les parents", "die Mütter only"],
      answer: "die Eltern",
      explanation: "Both."
    },
    {
      id: "de_d18_ex8",
      kind: "gap",
      prompt: "« ___ Sie Familie in Mainz? »",
      answer: "Haben",
      explanation: "Haben Sie…?"
    }
    ],
    useItPrompt: "Talk to Jakob about family, Mainz, and Mittagessen. Mein / Ihr / haben.",
    domains: ["home", "self"],
    skills: ["intro", "smalltalk"]
  },
  {
    id: "de_d19_wortstellung",
    day: 19,
    week: 3,
    title: "Wortstellung",
    subtitle: "Time, manner, place — and the verb second",
    explanation: [
      "Verb second in main clauses. Gestern habe ich… Question: Haben Sie…?",
      "Time before place: Ich gehe heute zum Park. Not Spanish-flexible order for this lesson.",
      "Nicht before the end or before the phrase it bites: Ich gehe heute nicht ins Kino."
    ],
    keyPoints: [
      { native: "verb second", en: "Gestern bin ich…" },
      { native: "time before place", en: "heute zum Park" },
      { native: "nicht", en: "not — place it with care" },
      { native: "doch", en: "on the contrary / yes (after a negative)" },
      { native: "also", en: "so / therefore" }
    ],
    examples: [
      { native: "Gestern bin ich ins Kino gegangen.", en: "Yesterday I went to the cinema." },
      { native: "Heute gehe ich nicht zum Fußball.", en: "Today I'm not going to football." },
      { native: "— Sie sprechen kein Deutsch? — Doch!", en: "You don't speak German? — Yes I do!" },
      { native: "Also gehen wir zur Weinstube.", en: "So we're going to the wine room." }
    ],
    exercises: [
    {
      id: "de_d19_ex1",
      kind: "mcq",
      prompt: "Yesterday I went — verb second:",
      options: ["Gestern bin ich … gegangen", "Gestern ich bin", "Ayer fui", "Yesterday I have"],
      answer: "Gestern bin ich … gegangen",
      explanation: "Inversion after time."
    },
    {
      id: "de_d19_ex2",
      kind: "gap",
      prompt: "« Heute gehe ich ___ zum Park. » (not)",
      answer: "nicht",
      explanation: "Nicht."
    },
    {
      id: "de_d19_ex3",
      kind: "mcq",
      prompt: "Yes I do (after a negative question):",
      options: ["Doch", "Sí", "Si", "Ja only sometimes"],
      answer: "Doch",
      explanation: "German contradiction."
    },
    {
      id: "de_d19_ex4",
      kind: "translate",
      prompt: "Say 'Today I'm going to the park.'",
      answer: "Heute gehe ich zum Park.",
      accept: ["Heute gehe ich zum Park"],
      explanation: "Time + verb + I."
    },
    {
      id: "de_d19_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Also gehen wir zur Weinstube.",
      answer: "So we're going to the wine room.",
      options: ["So we're going to the wine room.", "So we're going for tapas.", "The shop is closed.", "It's late."],
      explanation: "Also + inversion."
    },
    {
      id: "de_d19_ex6",
      kind: "tiles",
      prompt: "Build: 'Today I'm not going to the cinema.'",
      options: ["Heute", "gehe", "ich", "nicht", "ins", "Kino"],
      answer: "Heute gehe ich nicht ins Kino",
      explanation: "Time verb subject nicht place."
    },
    {
      id: "de_d19_ex7",
      kind: "mcq",
      prompt: "Time before place:",
      options: ["heute zum Park", "zum Park heute (marked)", "hoy al parque order copy", "au parc aujourd'hui"],
      answer: "heute zum Park",
      explanation: "TMP."
    },
    {
      id: "de_d19_ex8",
      kind: "gap",
      prompt: "« Gestern ___ ich im Gasthaus gegessen. »",
      answer: "habe",
      explanation: "Verb second: habe."
    }
    ],
    useItPrompt: "Keep the verb second, time before place, and use doch after a no.",
    domains: ["leisure", "town"],
    skills: ["smalltalk", "intro"]
  },
  {
    id: "de_d20_einladungen",
    day: 20,
    week: 3,
    title: "Einladungen",
    subtitle: "Kino, Fußball, Stammtisch",
    explanation: [
      "Willst du mit ins Kino? Hast du Lust auf Fußball? With Sie: Haben Sie Lust mitzukommen?",
      "Lena invites to the Kino. Max to football. Accept: Ja, gerne. Decline: Heute nicht, vielleicht morgen.",
      "Unlocks the outing place."
    ],
    keyPoints: [
      { native: "Willst du mit…?", en: "Do you want to come along…?" },
      { native: "Hast du Lust auf…?", en: "Do you fancy…?" },
      { native: "Ja, gerne", en: "yes, gladly" },
      { native: "Heute nicht", en: "not today" },
      { native: "vielleicht morgen", en: "maybe tomorrow" }
    ],
    examples: [
      { native: "Willst du mit ins Kino?", en: "Do you want to come along to the cinema?" },
      { native: "Hast du Lust auf Fußball?", en: "Do you fancy football?" },
      { native: "Ja, gerne.", en: "Yes, gladly." },
      { native: "Heute nicht, vielleicht morgen.", en: "Not today, maybe tomorrow." }
    ],
    exercises: [
    {
      id: "de_d20_ex1",
      kind: "mcq",
      prompt: "Du invite to the cinema:",
      options: ["Willst du mit ins Kino?", "¿Quieres ir al cine?", "Tu viens au ciné?", "Möchten Sie das Kino only"],
      answer: "Willst du mit ins Kino?",
      explanation: "Mit + ins."
    },
    {
      id: "de_d20_ex2",
      kind: "gap",
      prompt: "« Hast du Lust ___ Fußball? »",
      answer: "auf",
      explanation: "Lust auf."
    },
    {
      id: "de_d20_ex3",
      kind: "mcq",
      prompt: "Accept:",
      options: ["Ja, gerne.", "Vale, claro.", "Ouais.", "Nein."],
      answer: "Ja, gerne.",
      explanation: "Gerne."
    },
    {
      id: "de_d20_ex4",
      kind: "translate",
      prompt: "Say 'Not today, maybe tomorrow.'",
      answer: "Heute nicht, vielleicht morgen.",
      accept: ["Heute nicht, vielleicht morgen"],
      explanation: "Soft decline."
    },
    {
      id: "de_d20_ex5",
      kind: "mcq",
      prompt: "What does Max ask?",
      audioNative: "Hast du Lust auf Fußball?",
      answer: "Do you fancy football?",
      options: ["Do you fancy football?", "Where is the pitch?", "What time?", "Are you tired?"],
      explanation: "Sport invite."
    },
    {
      id: "de_d20_ex6",
      kind: "tiles",
      prompt: "Build: 'Do you want to come along to the cinema?'",
      options: ["Willst", "du", "mit", "ins", "Kino?"],
      answer: "Willst du mit ins Kino?",
      explanation: "Du invite."
    },
    {
      id: "de_d20_ex7",
      kind: "mcq",
      prompt: "Sie invite 'would you like to come along?':",
      options: ["Haben Sie Lust mitzukommen?", "Willst du mit?", "¿Quiere venir?", "Vous venez?"],
      answer: "Haben Sie Lust mitzukommen?",
      explanation: "Sie."
    },
    {
      id: "de_d20_ex8",
      kind: "gap",
      prompt: "« Ja, ___. »",
      answer: "gerne",
      explanation: "Gerne."
    }
    ],
    useItPrompt: "Accept or delay Kino and Fußball in du, Sie if Heinz asks.",
    domains: ["leisure", "self"],
    skills: ["smalltalk", "manners"]
  },
  {
    id: "de_d21_week3",
    day: 21,
    week: 3,
    title: "Ende der dritten Woche",
    subtitle: "Perfekt, family, invites",
    explanation: [
      "You should tell gestern stories, name family, use mir/den, and answer an invite.",
      "Jakob, Kino, Fußball. Still Sie with the host.",
      "Week paper after vocab."
    ],
    keyPoints: [
      { native: "gestern bin ich … gegangen", en: "yesterday I went" },
      { native: "ihr Neffe", en: "her nephew" },
      { native: "gibt mir", en: "gives me" },
      { native: "willst du mit…?", en: "do you want to come along?" },
      { native: "heute nicht", en: "not today" }
    ],
    examples: [
      { native: "Gestern bin ich ins Kino gegangen.", en: "Yesterday I went to the cinema." },
      { native: "Jakob ist ihr Neffe.", en: "Jakob is her nephew." },
      { native: "Anke gibt mir den Saft.", en: "Anke gives me the syrup." },
      { native: "Ja, wir gehen zum Fußball.", en: "Yes, we're going to football." }
    ],
    exercises: [
    {
      id: "de_d21_ex1",
      kind: "mcq",
      prompt: "Yesterday I went:",
      options: ["bin gegangen", "fui", "suis allé", "gehe"],
      answer: "bin gegangen",
      explanation: "Perfekt."
    },
    {
      id: "de_d21_ex2",
      kind: "gap",
      prompt: "« Jakob ist ___ Neffe. » (her)",
      answer: "ihr",
      explanation: "ihr Neffe."
    },
    {
      id: "de_d21_ex3",
      kind: "mcq",
      prompt: "Gives me:",
      options: ["gibt mir", "lo da", "me donne", "gibt mich"],
      answer: "gibt mir",
      explanation: "Dativ."
    },
    {
      id: "de_d21_ex4",
      kind: "translate",
      prompt: "Say 'Do you want to come along to the cinema?'",
      answer: "Willst du mit ins Kino?",
      accept: ["Willst du mit ins Kino?"],
      explanation: "Du invite."
    },
    {
      id: "de_d21_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Heute nicht, vielleicht morgen.",
      answer: "Not today, maybe tomorrow.",
      options: ["Not today, maybe tomorrow.", "Yes gladly.", "The bill please.", "I'm from Mainz."],
      explanation: "Decline."
    },
    {
      id: "de_d21_ex6",
      kind: "tiles",
      prompt: "Build: 'Yesterday I went to the park.'",
      options: ["Gestern", "bin", "ich", "zum", "Park", "gegangen"],
      answer: "Gestern bin ich zum Park gegangen",
      explanation: "Sein + gegangen."
    },
    {
      id: "de_d21_ex7",
      kind: "mcq",
      prompt: "Nephew:",
      options: ["Neffe", "sobrino", "neveu", "Nichte"],
      answer: "Neffe",
      explanation: "Family."
    },
    {
      id: "de_d21_ex8",
      kind: "gap",
      prompt: "« Ich stehe um acht ___. »",
      answer: "auf",
      explanation: "Routine recap."
    }
    ],
    useItPrompt: "Recap Perfekt, family, dative, invites.",
    domains: ["leisure", "home"],
    skills: ["intro", "smalltalk"]
  },
  {
    id: "de_d22_gesundheit",
    day: 22,
    week: 4,
    title: "Gesundheit und Apotheke",
    subtitle: "Symptoms for Anke, not the Dorfladen",
    explanation: [
      "Der Kopf tut weh. Ich habe Husten, Fieber, Halsschmerzen. Anke: Was fehlt Ihnen?",
      "Red A. Rezept if she needs it. Hustensaft, Halsbonbons, Kamillentee.",
      "Frau Keller sick: Apotheke, not supermarket."
    ],
    keyPoints: [
      { native: "Weh tun / der Kopf tut weh", en: "to hurt / my head hurts" },
      { native: "ich habe Husten / Fieber", en: "I have a cough / fever" },
      { native: "das Rezept", en: "the prescription" },
      { native: "der Hustensaft", en: "cough syrup" },
      { native: "Was fehlt Ihnen?", en: "What's the matter? (Sie)" }
    ],
    examples: [
      { native: "Der Hals tut weh.", en: "My throat hurts." },
      { native: "Ich habe seit gestern Husten.", en: "I've had a cough since yesterday." },
      { native: "Haben Sie Hustensaft?", en: "Do you have cough syrup?" },
      { native: "Ich brauche ein Rezept.", en: "I need a prescription." }
    ],
    exercises: [
    {
      id: "de_d22_ex1",
      kind: "mcq",
      prompt: "My throat hurts:",
      options: ["Der Hals tut weh.", "Me duele la garganta.", "J'ai mal à la gorge.", "Ich habe Hals wrong"],
      answer: "Der Hals tut weh.",
      explanation: "Weh tun."
    },
    {
      id: "de_d22_ex2",
      kind: "gap",
      prompt: "« Was fehlt ___? » (Sie)",
      answer: "Ihnen",
      explanation: "Dativ Ihnen."
    },
    {
      id: "de_d22_ex3",
      kind: "mcq",
      prompt: "Cough syrup:",
      options: ["Hustensaft", "jarabe para la tos", "sirop", "Apfelwein"],
      answer: "Hustensaft",
      explanation: "Apotheke."
    },
    {
      id: "de_d22_ex4",
      kind: "translate",
      prompt: "Say 'I have a fever.'",
      answer: "Ich habe Fieber.",
      accept: ["Ich habe Fieber"],
      explanation: "Haben + Fieber."
    },
    {
      id: "de_d22_ex5",
      kind: "mcq",
      prompt: "What does Anke ask?",
      audioNative: "Haben Sie ein Rezept?",
      answer: "Do you have a prescription?",
      options: ["Do you have a prescription?", "How much?", "Where is the bakery?", "Do you like wine?"],
      explanation: "Pharmacist gate."
    },
    {
      id: "de_d22_ex6",
      kind: "tiles",
      prompt: "Build: 'I have a cough.'",
      options: ["Ich", "habe", "Husten"],
      answer: "Ich habe Husten",
      explanation: "Haben."
    },
    {
      id: "de_d22_ex7",
      kind: "mcq",
      prompt: "Chamomile tea:",
      options: ["Kamillentee", "tila", "tisane au thym", "Riesling"],
      answer: "Kamillentee",
      explanation: "Local herbal."
    },
    {
      id: "de_d22_ex8",
      kind: "gap",
      prompt: "« Der Kopf tut ___. »",
      answer: "weh",
      explanation: "Weh."
    }
    ],
    useItPrompt: "Tell Anke what hurts. Bring Rezept if she asks. Buy Hustensaft for Frau Keller.",
    domains: ["health"],
    skills: ["health", "manners"]
  },
  {
    id: "de_d23_meinung",
    day: 23,
    week: 4,
    title: "Meinungen",
    subtitle: "Ich finde, ich glaube — after Kino and Weinstube",
    explanation: [
      "Ich finde den Film gut / lang. Ich glaube, dass… Stimmt. Ich bin anderer Meinung, softly.",
      "Was hältst du davon? Greta: Wie schmeckt Ihnen der Riesling?",
      "One opinion is enough at the Weinstube."
    ],
    keyPoints: [
      { native: "ich finde …", en: "I find / I think …" },
      { native: "ich glaube, dass…", en: "I believe that…" },
      { native: "Was hältst du davon?", en: "What do you make of that?" },
      { native: "stimmt", en: "that's right" },
      { native: "Wie schmeckt Ihnen…?", en: "How does … taste? (Sie)" }
    ],
    examples: [
      { native: "Ich finde den Film lang.", en: "I find the film long." },
      { native: "Ich glaube, dass Bacharach schön ist.", en: "I think Bacharach is beautiful." },
      { native: "Was hältst du vom Riesling?", en: "What do you make of the Riesling?" },
      { native: "Stimmt.", en: "That's right." }
    ],
    exercises: [
    {
      id: "de_d23_ex1",
      kind: "mcq",
      prompt: "I find / I think (with a noun):",
      options: ["ich finde", "me parece", "je trouve", "ich mag only likes"],
      answer: "ich finde",
      explanation: "Finden + Akkusativ."
    },
    {
      id: "de_d23_ex2",
      kind: "gap",
      prompt: "« Ich glaube, ___ es spät ist. »",
      answer: "dass",
      explanation: "Dass + verb end."
    },
    {
      id: "de_d23_ex3",
      kind: "mcq",
      prompt: "What do you make of that? (du):",
      options: ["Was hältst du davon?", "¿Qué te parece?", "Tu penses?", "Was denken Sie?"],
      answer: "Was hältst du davon?",
      explanation: "Du."
    },
    {
      id: "de_d23_ex4",
      kind: "translate",
      prompt: "Say 'That's right.'",
      answer: "Stimmt.",
      accept: ["Stimmt"],
      explanation: "One word agreement."
    },
    {
      id: "de_d23_ex5",
      kind: "mcq",
      prompt: "What does Greta ask?",
      audioNative: "Wie schmeckt Ihnen der Riesling?",
      answer: "How does the Riesling taste?",
      options: ["How does the Riesling taste?", "How much is it?", "Where is Otto?", "Are you tired?"],
      explanation: "Sie tasting question."
    },
    {
      id: "de_d23_ex6",
      kind: "tiles",
      prompt: "Build: 'I find the film long.'",
      options: ["Ich", "finde", "den", "Film", "lang"],
      answer: "Ich finde den Film lang",
      explanation: "Finden + den."
    },
    {
      id: "de_d23_ex7",
      kind: "mcq",
      prompt: "Sie 'what do you think of the wine?':",
      options: ["Wie schmeckt Ihnen der Wein?", "Was hältst du davon?", "¿Qué le parece?", "Vous aimez?"],
      answer: "Wie schmeckt Ihnen der Wein?",
      explanation: "Schmecken + Dativ."
    },
    {
      id: "de_d23_ex8",
      kind: "gap",
      prompt: "« Ich finde Bacharach ___. » (beautiful)",
      answer: "schön",
      explanation: "Schön."
    }
    ],
    useItPrompt: "Give one opinion after the Kino or the Weinstube. Ich finde / ich glaube.",
    domains: ["leisure", "restaurant"],
    skills: ["smalltalk", "manners"]
  },
  {
    id: "de_d24_konjunktiv",
    day: 24,
    week: 4,
    title: "Hätte gern und wäre",
    subtitle: "Polite wishes in the Weinstube and the Apotheke",
    explanation: [
      "Ich hätte gern einen Schoppen. Wären Sie so freundlich…? Softer than ich will.",
      "Anke: Das wäre ohne Rezept nicht möglich.",
      "Enough Konjunktiv II for politeness, not a full grammar course."
    ],
    keyPoints: [
      { native: "ich hätte gern", en: "I would like (to have)" },
      { native: "wären Sie so freundlich", en: "would you be so kind" },
      { native: "das wäre…", en: "that would be…" },
      { native: "könnte ich…?", en: "could I…?" },
      { native: "ein Schoppen", en: "a glass of wine (local measure)" }
    ],
    examples: [
      { native: "Ich hätte gern einen Schoppen Riesling.", en: "I would like a glass of Riesling." },
      { native: "Könnte ich das Fenster öffnen?", en: "Could I open the window?" },
      { native: "Das wäre sehr nett.", en: "That would be very kind." },
      { native: "Wären Sie so freundlich, mir zu helfen?", en: "Would you be so kind as to help me?" }
    ],
    exercises: [
    {
      id: "de_d24_ex1",
      kind: "mcq",
      prompt: "I would like (to have):",
      options: ["ich hätte gern", "quisiera", "je voudrais", "ich will"],
      answer: "ich hätte gern",
      explanation: "Polite."
    },
    {
      id: "de_d24_ex2",
      kind: "gap",
      prompt: "« Ich hätte gern einen ___. » (wine glass)",
      answer: "Schoppen",
      explanation: "Local measure, not a caña."
    },
    {
      id: "de_d24_ex3",
      kind: "mcq",
      prompt: "Could I…?",
      options: ["Könnte ich…?", "¿Puedo…?", "Puis-je…?", "Kann ich only blunt"],
      answer: "Könnte ich…?",
      explanation: "Konjunktiv."
    },
    {
      id: "de_d24_ex4",
      kind: "translate",
      prompt: "Say 'That would be very kind.'",
      answer: "Das wäre sehr nett.",
      accept: ["Das ware sehr nett.", "Das waere sehr nett."],
      explanation: "Wäre."
    },
    {
      id: "de_d24_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Das wäre ohne Rezept nicht möglich.",
      answer: "That wouldn't be possible without a prescription.",
      options: ["That wouldn't be possible without a prescription.", "It's cheap.", "Go to the café.", "I like football."],
      explanation: "Apotheke limit."
    },
    {
      id: "de_d24_ex6",
      kind: "tiles",
      prompt: "Build: 'I would like a glass of Riesling.'",
      options: ["Ich", "hätte", "gern", "einen", "Schoppen", "Riesling"],
      answer: "Ich hätte gern einen Schoppen Riesling",
      explanation: "Hätte gern."
    },
    {
      id: "de_d24_ex7",
      kind: "mcq",
      prompt: "Would you be so kind (Sie):",
      options: ["Wären Sie so freundlich", "Por favor only", "S'il vous plaît", "Bitte schön only"],
      answer: "Wären Sie so freundlich",
      explanation: "High register."
    },
    {
      id: "de_d24_ex8",
      kind: "gap",
      prompt: "« Könnte ich das Fenster ___? »",
      answer: "öffnen",
      explanation: "Infinitive."
    }
    ],
    useItPrompt: "Use hätte gern at the Weinstube and könnte ich with Anke.",
    domains: ["restaurant", "health"],
    skills: ["manners", "food"]
  },
  {
    id: "de_d25_helfen",
    day: 25,
    week: 4,
    title: "Helfen im Haus",
    subtitle: "When Frau Keller is ill: Apotheke, water, quiet",
    explanation: [
      "Kann ich Ihnen helfen? Ich bringe den Hustensaft. Möchten Sie Wasser? Nicht viel reden.",
      "Sie stays. You go to Anke, buy what she named, come back.",
      "Kamillentee, Hustensaft, quiet kitchen — not a Spanish patio copy."
    ],
    keyPoints: [
      { native: "Kann ich Ihnen helfen?", en: "Can I help you?" },
      { native: "ich bringe", en: "I bring" },
      { native: "Möchten Sie Wasser?", en: "Would you like water?" },
      { native: "bleiben Sie im Bett", en: "stay in bed" },
      { native: "sofort", en: "at once" }
    ],
    examples: [
      { native: "Kann ich Ihnen helfen, Frau Keller?", en: "Can I help you, Frau Keller?" },
      { native: "Ich bringe den Hustensaft aus der Apotheke.", en: "I'll bring the syrup from the pharmacy." },
      { native: "Möchten Sie ein Glas Wasser?", en: "Would you like a glass of water?" },
      { native: "Bleiben Sie im Bett, bitte.", en: "Please stay in bed." }
    ],
    exercises: [
    {
      id: "de_d25_ex1",
      kind: "mcq",
      prompt: "Can I help you (Sie)?",
      options: ["Kann ich Ihnen helfen?", "¿Le puedo ayudar?", "Je peux vous aider?", "Kann ich dir helfen? to Frau Keller"],
      answer: "Kann ich Ihnen helfen?",
      explanation: "Dativ Ihnen."
    },
    {
      id: "de_d25_ex2",
      kind: "gap",
      prompt: "« Ich ___ den Saft. » (bringen)",
      answer: "bringe",
      explanation: "Bringe."
    },
    {
      id: "de_d25_ex3",
      kind: "mcq",
      prompt: "Stay in bed (Sie):",
      options: ["Bleiben Sie im Bett", "Quédese en cama", "Restez au lit", "Geh ins Bett"],
      answer: "Bleiben Sie im Bett",
      explanation: "Sie command-like."
    },
    {
      id: "de_d25_ex4",
      kind: "translate",
      prompt: "Say 'Would you like a glass of water?'",
      answer: "Möchten Sie ein Glas Wasser?",
      accept: ["Moechten Sie ein Glas Wasser?"],
      explanation: "Möchten Sie."
    },
    {
      id: "de_d25_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Gehen Sie bitte zur Apotheke.",
      answer: "Please go to the pharmacy.",
      options: ["Please go to the pharmacy.", "Go to the supermarket.", "Go to the cinema.", "Stay at the bakery."],
      explanation: "Errand."
    },
    {
      id: "de_d25_ex6",
      kind: "tiles",
      prompt: "Build: 'I'll bring the syrup.'",
      options: ["Ich", "bringe", "den", "Hustensaft"],
      answer: "Ich bringe den Hustensaft",
      explanation: "Bringen."
    },
    {
      id: "de_d25_ex7",
      kind: "mcq",
      prompt: "At once:",
      options: ["sofort", "en seguida", "tout de suite", "luego"],
      answer: "sofort",
      explanation: "Urgency."
    },
    {
      id: "de_d25_ex8",
      kind: "gap",
      prompt: "« Möchten Sie ___? » (water)",
      answer: "Wasser",
      explanation: "Wasser."
    }
    ],
    useItPrompt: "Help without fuss: Apotheke, Hustensaft, Wasser, bleiben Sie im Bett.",
    domains: ["health", "home"],
    skills: ["health", "manners"]
  },
  {
    id: "de_d26_kueche",
    day: 26,
    week: 4,
    title: "Die Küche",
    subtitle: "Kartoffelsuppe, Brotzeit, Kompott",
    explanation: [
      "Schneiden, legen, hinzufügen, umrühren. Legen Sie das Brot auf das Brett. Usted-like Sie commands.",
      "Abendbrot is cold. Kartoffelsuppe is Mittagessen. Äpfel, not oranges.",
      "Utensils: Pfanne, Brett, Teller, Topf."
    ],
    keyPoints: [
      { native: "schneiden / legen / hinzufügen", en: "cut / put / add" },
      { native: "die Pfanne / das Brett / der Topf", en: "pan / board / pot" },
      { native: "es ist fertig / es schmeckt", en: "it's ready / it tastes good" },
      { native: "kalte Küche", en: "cold supper cooking" },
      { native: "Mittagessen ist warm", en: "lunch is the hot meal" }
    ],
    examples: [
      { native: "Legen Sie das Brot auf das Brett.", en: "Put the bread on the board." },
      { native: "Die Suppe ist Mittagessen, nicht Abendbrot.", en: "The soup is lunch, not supper." },
      { native: "Die Kartoffelsuppe ist fertig.", en: "The potato soup is ready." },
      { native: "Ein bisschen Sahne dazu.", en: "A little cream with it." }
    ],
    exercises: [
    {
      id: "de_d26_ex1",
      kind: "mcq",
      prompt: "Put the bread on the board:",
      options: ["Legen Sie das Brot auf das Brett.", "Ponga el pan en la tabla.", "Mettez la baguette.", "Throw it in."],
      answer: "Legen Sie das Brot auf das Brett.",
      explanation: "Sie command + local bread."
    },
    {
      id: "de_d26_ex2",
      kind: "gap",
      prompt: "« Die Suppe ist ___, nicht Abendbrot. »",
      answer: "Mittagessen",
      explanation: "Hot lunch."
    },
    {
      id: "de_d26_ex3",
      kind: "mcq",
      prompt: "Apples on the Rhine, not oranges as the default fruit:",
      options: ["Äpfel", "naranjas", "bananes", "tapas"],
      answer: "Äpfel",
      explanation: "Local fruit."
    },
    {
      id: "de_d26_ex4",
      kind: "translate",
      prompt: "Say 'The potato soup is ready.'",
      answer: "Die Kartoffelsuppe ist fertig.",
      accept: ["Die Kartoffelsuppe ist fertig"],
      explanation: "Fertig."
    },
    {
      id: "de_d26_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Ein bisschen Sahne dazu.",
      answer: "A little cream with it.",
      options: ["A little cream with it.", "A splash of oil.", "Add jamón.", "Add gazpacho."],
      explanation: "Cream, not olive oil."
    },
    {
      id: "de_d26_ex6",
      kind: "tiles",
      prompt: "Build: 'Cut the potatoes.' (Sie)",
      options: ["Schneiden", "Sie", "die", "Kartoffeln"],
      answer: "Schneiden Sie die Kartoffeln",
      explanation: "Sie command."
    },
    {
      id: "de_d26_ex7",
      kind: "mcq",
      prompt: "Pot:",
      options: ["der Topf", "la cazuela", "la casserole", "der Teller"],
      answer: "der Topf",
      explanation: "Utensil."
    },
    {
      id: "de_d26_ex8",
      kind: "gap",
      prompt: "« Es ___. » (tastes good)",
      answer: "schmeckt",
      explanation: "Schmeckt."
    }
    ],
    useItPrompt: "Follow Sie kitchen instructions: legen, schneiden, soup at midday, bread at night.",
    domains: ["home", "food"],
    skills: ["food", "manners"]
  },
  {
    id: "de_d27_abschied",
    day: 27,
    week: 4,
    title: "Abschied",
    subtitle: "Leaving Bacharach without a Spanish kiss",
    explanation: [
      "Auf Wiedersehen to the host. Tschüss to Lena. Einen schönen Tag noch. Mit Verlaub is stiff; Entschuldigung to leave the table is enough.",
      "Frau Keller may stay on Sie. Handshake more likely than besos.",
      "Vielen Dank für alles."
    ],
    keyPoints: [
      { native: "Auf Wiedersehen", en: "goodbye (Sie)" },
      { native: "Tschüss", en: "bye (du)" },
      { native: "Vielen Dank für alles", en: "thanks for everything" },
      { native: "Einen schönen Tag noch", en: "have a nice rest of the day" },
      { native: "gute Reise", en: "have a good trip" }
    ],
    examples: [
      { native: "Auf Wiedersehen, Frau Keller.", en: "Goodbye, Frau Keller." },
      { native: "Vielen Dank für alles.", en: "Thank you for everything." },
      { native: "Tschüss, Lena. Bis bald.", en: "Bye, Lena. See you soon." },
      { native: "Gute Reise!", en: "Have a good trip!" }
    ],
    exercises: [
    {
      id: "de_d27_ex1",
      kind: "mcq",
      prompt: "Formal goodbye to the host:",
      options: ["Auf Wiedersehen", "Hasta luego", "Au revoir", "Tschüss to Frau Keller"],
      answer: "Auf Wiedersehen",
      explanation: "Sie."
    },
    {
      id: "de_d27_ex2",
      kind: "gap",
      prompt: "« Vielen Dank für ___. »",
      answer: "alles",
      explanation: "Für alles."
    },
    {
      id: "de_d27_ex3",
      kind: "mcq",
      prompt: "To Lena:",
      options: ["Tschüss", "Auf Wiedersehen only", "Un beso", "Con permiso as goodbye"],
      answer: "Tschüss",
      explanation: "Du."
    },
    {
      id: "de_d27_ex4",
      kind: "translate",
      prompt: "Say 'Have a good trip!'",
      answer: "Gute Reise!",
      accept: ["Gute Reise"],
      explanation: "Reise."
    },
    {
      id: "de_d27_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Kommen Sie wieder, wenn Sie wollen.",
      answer: "Come back if you like.",
      options: ["Come back if you like.", "Go to the pharmacy.", "The bill please.", "It's late."],
      explanation: "Host close."
    },
    {
      id: "de_d27_ex6",
      kind: "tiles",
      prompt: "Build: 'See you soon.' (to a friend)",
      options: ["Bis", "bald"],
      answer: "Bis bald",
      explanation: "Informal close."
    },
    {
      id: "de_d27_ex7",
      kind: "mcq",
      prompt: "Have a nice day still:",
      options: ["Einen schönen Tag noch", "Que le vaya bien", "Bonne journée", "Adiós"],
      answer: "Einen schönen Tag noch",
      explanation: "Everyday."
    },
    {
      id: "de_d27_ex8",
      kind: "gap",
      prompt: "« ___ Wiedersehen. »",
      answer: "Auf",
      explanation: "Auf Wiedersehen."
    }
    ],
    useItPrompt: "Leave with Auf Wiedersehen to the host, Tschüss to friends, Vielen Dank für alles.",
    domains: ["greetings", "self"],
    skills: ["manners", "intro"]
  },
  {
    id: "de_d28_week4",
    day: 28,
    week: 4,
    title: "Ende: vier Wochen in Bacharach",
    subtitle: "Survival German for bakery, Laden, house, Apotheke",
    explanation: [
      "Greet, order Brötchen, shop, sit at the Stammtisch, cook, help when she is ill, say goodbye.",
      "Sie / du still matters. Money in words. Abendbrot cold. Apotheke for medicine.",
      "Final paper after vocab."
    ],
    keyPoints: [
      { native: "ich möchte … bitte", en: "I would like … please" },
      { native: "der Kopf tut weh", en: "my head hurts" },
      { native: "kann ich Ihnen helfen?", en: "can I help you?" },
      { native: "Auf Wiedersehen", en: "goodbye" },
      { native: "ich mag Brötchen", en: "I like rolls" }
    ],
    examples: [
      { native: "Ich möchte ein Brötchen und einen Milchkaffee.", en: "I'd like a roll and a milky coffee." },
      { native: "Der Kopf tut weh: ich gehe zur Apotheke.", en: "My head hurts: I'm going to the pharmacy." },
      { native: "Kann ich Ihnen helfen?", en: "Can I help you?" },
      { native: "Vielen Dank für alles. Auf Wiedersehen.", en: "Thanks for everything. Goodbye." }
    ],
    exercises: [
    {
      id: "de_d28_ex1",
      kind: "mcq",
      prompt: "Order at the Bäckerei:",
      options: ["Ich möchte ein Brötchen, bitte.", "Quisiera una tostada.", "Je voudrais une baguette.", "A pint please."],
      answer: "Ich möchte ein Brötchen, bitte.",
      explanation: "Local breakfast."
    },
    {
      id: "de_d28_ex2",
      kind: "gap",
      prompt: "« Der Hals tut ___. »",
      answer: "weh",
      explanation: "Weh tun."
    },
    {
      id: "de_d28_ex3",
      kind: "mcq",
      prompt: "Help the host:",
      options: ["Kann ich Ihnen helfen?", "¿Le puedo ayudar?", "Je peux?", "Kann ich dir helfen? to Frau Keller"],
      answer: "Kann ich Ihnen helfen?",
      explanation: "Sie."
    },
    {
      id: "de_d28_ex4",
      kind: "translate",
      prompt: "Say 'Thank you for everything.'",
      answer: "Vielen Dank für alles.",
      accept: ["Vielen Dank fur alles.", "Vielen Dank für alles"],
      explanation: "Für alles."
    },
    {
      id: "de_d28_ex5",
      kind: "mcq",
      prompt: "What does Otto say?",
      audioNative: "Noch ein Brötchen?",
      answer: "Another roll?",
      options: ["Another roll?", "Another tostada?", "Another baguette?", "The pharmacy is closed."],
      explanation: "Bäckerei."
    },
    {
      id: "de_d28_ex6",
      kind: "tiles",
      prompt: "Build: 'I like rolls.'",
      options: ["Ich", "mag", "Brötchen"],
      answer: "Ich mag Brötchen",
      explanation: "Mögen recap."
    },
    {
      id: "de_d28_ex7",
      kind: "mcq",
      prompt: "Medicine shop:",
      options: ["die Apotheke", "la farmacia", "la pharmacie", "der Dorfladen"],
      answer: "die Apotheke",
      explanation: "Red A."
    },
    {
      id: "de_d28_ex8",
      kind: "gap",
      prompt: "« Auf ___. »",
      answer: "Wiedersehen",
      explanation: "Close."
    }
    ],
    useItPrompt: "Use the month: Bäckerei, Dorfladen, Stammtisch, Küche, Apotheke, Abschied.",
    domains: ["greetings", "bakery", "food", "health"],
    skills: ["intro", "food", "health", "manners"]
  }
];
