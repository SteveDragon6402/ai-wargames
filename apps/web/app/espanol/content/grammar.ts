import type { StayGrammarLesson } from "@/lib/stay/types";

export const ESPANOL_GRAMMAR: StayGrammarLesson[] = [
  {
    id: "es_d1_saludos_ser",
    day: 1,
    week: 1,
    title: "Saludos, llamarse y ser",
    subtitle: "Hello, your name, and who you are — at Café Central",
    explanation: [
      "Carmona mornings start late. At Café Central you say Buenos días to Pepa, then Me llamo… Doña Carmen is Doña plus first name; shopkeepers get usted.",
      "Ser is for who you are: soy, es, es usted. Estar waits until tomorrow. Encantado if you are a man, Encantada if you are a woman.",
      "Order comes after the greeting. A tostada con tomate is breakfast, not a baguette."
    ],
    keyPoints: [
      { native: "Buenos días / Buenas tardes", en: "Good morning / Good afternoon", note: "días until lunch, which is late" },
      { native: "Me llamo…", en: "My name is…" },
      { native: "soy / es / es usted", en: "I am / he-she is / you (formal) are" },
      { native: "Doña Carmen", en: "Mrs Carmen", note: "Doña + first name in Andalusia is respectful" },
      { native: "Encantado / Encantada", en: "Nice to meet you" }
    ],
    examples: [
      { native: "Buenos días, me llamo Ana. Encantada.", en: "Good morning, my name is Ana. Nice to meet you." },
      { native: "Soy el huésped de Doña Carmen.", en: "I am Doña Carmen's guest." },
      { native: "¿Cómo se llama usted?", en: "What is your name? (formal)" },
      { native: "Pepa es de Carmona.", en: "Pepa is from Carmona." }
    ],
    exercises: [
    {
      id: "es_d1_ex1",
      kind: "mcq",
      prompt: "How do you greet Pepa at Café Central in the morning?",
      options: ["Buenos días", "Buenas noches", "Salut", "Guten Morgen"],
      answer: "Buenos días",
      explanation: "Mornings in Carmona use Buenos días, not a French or German hello."
    },
    {
      id: "es_d1_ex2",
      kind: "gap",
      prompt: "Complete: « Me ___ Ana. »",
      answer: "llamo",
      accept: ["Llamo", "me llamo"],
      explanation: "Me llamo is how you give your name."
    },
    {
      id: "es_d1_ex3",
      kind: "mcq",
      prompt: "How do you say 'I am' with ser?",
      options: ["soy", "estoy", "tengo", "voy"],
      answer: "soy",
      explanation: "Ser, not estar, for who you are."
    },
    {
      id: "es_d1_ex4",
      kind: "translate",
      prompt: "Say 'Good morning, my name is Luis.'",
      answer: "Buenos días, me llamo Luis.",
      accept: ["Buenos dias, me llamo Luis", "Buenos días me llamo Luis."],
      explanation: "Greeting then Me llamo."
    },
    {
      id: "es_d1_ex5",
      kind: "mcq",
      prompt: "What does Pepa say?",
      audioNative: "¿Cómo se llama usted?",
      answer: "What is your name?",
      options: ["What is your name?", "How are you?", "Where is the café?", "How much is it?"],
      explanation: "Usted because Pepa is a shopkeeper."
    },
    {
      id: "es_d1_ex6",
      kind: "tiles",
      prompt: "Build: 'I am Doña Carmen's guest.'",
      options: ["Soy", "el", "huésped", "de", "Doña", "Carmen"],
      answer: "Soy el huésped de Doña Carmen",
      explanation: "Soy + noun phrase. Huésped is guest."
    },
    {
      id: "es_d1_ex7",
      kind: "mcq",
      prompt: "With Doña Carmen and Pepa you use:",
      options: ["usted", "tú", "du", "vous"],
      answer: "usted",
      explanation: "Formal address until they invite tú."
    },
    {
      id: "es_d1_ex8",
      kind: "gap",
      prompt: "A woman meeting Pepa says: « ___. » (Nice to meet you)",
      answer: "Encantada",
      accept: ["encantada"],
      explanation: "Gendered: Encantada for a woman."
    }
    ],
    useItPrompt: "Greet Pepa with Buenos días, give your name with Me llamo, and use usted at the café.",
    domains: ["greetings", "cafe", "self"],
    skills: ["intro", "manners"]
  },
  {
    id: "es_d2_estar_articulos",
    day: 2,
    week: 1,
    title: "Estar y los artículos",
    subtitle: "Where things are on the plaza, and el / la / un / una",
    explanation: [
      "Estar locates: estoy, está, estamos. ¿Dónde está el café? En la plaza. Ser would be wrong for location of people and open shops.",
      "Spanish gender: el café, la plaza, la tostada, el aceite. Un / una for 'a'. Doña Carmen's house is en la Calle Nueva.",
      "The plaza is the centre of the morning, not a station platform."
    ],
    keyPoints: [
      { native: "estoy / está / estamos", en: "I am / he-she is / we are (location or state)" },
      { native: "¿Dónde está…?", en: "Where is…?" },
      { native: "el café / la plaza", en: "the café / the square" },
      { native: "un / una", en: "a (masculine / feminine)" },
      { native: "en la plaza", en: "on the square" }
    ],
    examples: [
      { native: "El café está en la plaza.", en: "The café is on the square." },
      { native: "Estoy en Carmona, en casa de Doña Carmen.", en: "I am in Carmona, at Doña Carmen's." },
      { native: "¿Dónde está la tienda?", en: "Where is the grocer's?" },
      { native: "Hay una plaza con naranjos.", en: "There is a square with orange trees." }
    ],
    exercises: [
    {
      id: "es_d2_ex1",
      kind: "mcq",
      prompt: "How do you ask where Café Central is?",
      options: ["¿Dónde está el café?", "¿Qué es el café?", "Wo ist das Café?", "Où est le café?"],
      answer: "¿Dónde está el café?",
      explanation: "Estar for location."
    },
    {
      id: "es_d2_ex2",
      kind: "gap",
      prompt: "« El café ___ en la plaza. »",
      answer: "está",
      explanation: "Third person of estar."
    },
    {
      id: "es_d2_ex3",
      kind: "mcq",
      prompt: "Choose the right article: ___ plaza.",
      options: ["la", "el", "los", "un"],
      answer: "la",
      explanation: "Plaza is feminine."
    },
    {
      id: "es_d2_ex4",
      kind: "translate",
      prompt: "Say 'I am at Doña Carmen's house.'",
      answer: "Estoy en casa de Doña Carmen.",
      accept: ["Estoy en la casa de Doña Carmen."],
      explanation: "Estar + en casa de."
    },
    {
      id: "es_d2_ex5",
      kind: "mcq",
      prompt: "What is she asking?",
      audioNative: "¿Dónde está la tienda?",
      answer: "Where is the grocer's?",
      options: ["Where is the grocer's?", "Where is the cinema?", "How much is it?", "What is your name?"],
      explanation: "Tienda is the ultramarinos, not a supermarket yet."
    },
    {
      id: "es_d2_ex6",
      kind: "tiles",
      prompt: "Build: 'The café is on the square.'",
      options: ["El", "café", "está", "en", "la", "plaza"],
      answer: "El café está en la plaza",
      explanation: "Estar + en + place."
    },
    {
      id: "es_d2_ex7",
      kind: "mcq",
      prompt: "'A toast' (with tomato) is:",
      options: ["una tostada", "un tostada", "el tostada", "une tartine"],
      answer: "una tostada",
      explanation: "Feminine."
    },
    {
      id: "es_d2_ex8",
      kind: "gap",
      prompt: "« Estoy ___ Carmona. »",
      answer: "en",
      explanation: "En for cities."
    }
    ],
    useItPrompt: "Ask Pepa dónde está the ultramarinos, and notice el / la on the plaza.",
    domains: ["town", "cafe", "greetings"],
    skills: ["intro", "smalltalk"]
  },
  {
    id: "es_d3_querer_numeros",
    day: 3,
    week: 1,
    title: "Quisiera y los números",
    subtitle: "Ordering at Café Central without pointing in silence",
    explanation: [
      "Quisiera is the polite want: Quisiera un café con leche. Quiero is blunter. Pepa expects the item, then por favor.",
      "Prices are euros. Un café solo is about un euro treinta. Say the number in words when you can: dos, tres, cuatro, cinco, diez.",
      "A tostada con tomate is the breakfast, not a croissant. Churros exist, but not every morning."
    ],
    keyPoints: [
      { native: "quisiera", en: "I would like" },
      { native: "un café con leche / un café solo", en: "milky coffee / espresso" },
      { native: "una tostada con tomate", en: "toast with tomato" },
      { native: "por favor / gracias", en: "please / thank you" },
      { native: "¿Cuánto es?", en: "How much is it?" }
    ],
    examples: [
      { native: "Quisiera un café con leche, por favor.", en: "I would like a milky coffee, please." },
      { native: "¿Cuánto es la tostada?", en: "How much is the toast?" },
      { native: "Son dos euros veinte.", en: "That's two euros twenty." },
      { native: "Y un zumo de naranja, también.", en: "And an orange juice as well." }
    ],
    exercises: [
    {
      id: "es_d3_ex1",
      kind: "mcq",
      prompt: "The polite way to order at Café Central:",
      options: ["Quisiera un café con leche, por favor.", "Je voudrais un café.", "Ich möchte einen Kaffee.", "Give me coffee."],
      answer: "Quisiera un café con leche, por favor.",
      explanation: "Quisiera + item + por favor."
    },
    {
      id: "es_d3_ex2",
      kind: "gap",
      prompt: "Ask the price: « ¿___ es? »",
      answer: "Cuánto",
      accept: ["cuánto", "Cuanto"],
      explanation: "¿Cuánto es?"
    },
    {
      id: "es_d3_ex3",
      kind: "mcq",
      prompt: "Breakfast at Café Central is typically:",
      options: ["una tostada con tomate", "una baguette", "ein Brötchen", "un croissant"],
      answer: "una tostada con tomate",
      explanation: "Andalusian breakfast, not French pastry."
    },
    {
      id: "es_d3_ex4",
      kind: "translate",
      prompt: "Say 'I would like an espresso, please.'",
      answer: "Quisiera un café solo, por favor.",
      accept: ["Quisiera un cafe solo, por favor."],
      explanation: "Café solo is espresso."
    },
    {
      id: "es_d3_ex5",
      kind: "mcq",
      prompt: "What is Pepa saying?",
      audioNative: "Son un euro treinta.",
      answer: "That's one euro thirty.",
      options: ["That's one euro thirty.", "That's ten euros.", "It's free.", "Come back tomorrow."],
      explanation: "Prices spoken, not shown as digits."
    },
    {
      id: "es_d3_ex6",
      kind: "tiles",
      prompt: "Build: 'I would like a toast with tomato.'",
      options: ["Quisiera", "una", "tostada", "con", "tomate"],
      answer: "Quisiera una tostada con tomate",
      explanation: "Una because tostada is feminine."
    },
    {
      id: "es_d3_ex7",
      kind: "mcq",
      prompt: "Two in Spanish:",
      options: ["dos", "deux", "zwei", "dous"],
      answer: "dos",
      explanation: "Cardinal used at the till."
    },
    {
      id: "es_d3_ex8",
      kind: "gap",
      prompt: "« Un café ___ leche. »",
      answer: "con",
      explanation: "Café con leche."
    }
    ],
    useItPrompt: "Order with quisiera, ask ¿cuánto es?, and listen for the price in words.",
    domains: ["cafe", "numbers", "food"],
    skills: ["food", "money"]
  },
  {
    id: "es_d4_presente",
    day: 4,
    week: 1,
    title: "El presente: -ar en la taberna",
    subtitle: "tomar, pedir, hablar — tapas at Los Arcos",
    explanation: [
      "Regular -ar verbs: yo tomo, tú tomas, usted toma, nosotros tomamos. Pedir is irregular (pido) but you will hear it for tapas.",
      "At Taberna Los Arcos you tomar una caña and pedir una ración. Sharing plates is the point.",
      "Diego will switch to tú if you do. Until then, usted toma."
    ],
    keyPoints: [
      { native: "tomo / toma / tomamos", en: "I drink-take / you-he takes / we take" },
      { native: "pido / pide", en: "I order / he-she orders" },
      { native: "hablo / habla", en: "I speak / he-she speaks" },
      { native: "una caña", en: "a small draught beer" },
      { native: "una ración / una tapa", en: "a sharing plate / a small plate" }
    ],
    examples: [
      { native: "Tomo una caña.", en: "I'll have a small beer." },
      { native: "¿Qué pide usted?", en: "What are you ordering?" },
      { native: "Pedimos aceitunas y jamón.", en: "We're ordering olives and ham." },
      { native: "Hablo un poco de español.", en: "I speak a little Spanish." }
    ],
    exercises: [
    {
      id: "es_d4_ex1",
      kind: "mcq",
      prompt: "I take / I drink, first person:",
      options: ["tomo", "tomas", "tomar", "nehme"],
      answer: "tomo",
      explanation: "Yo tomo."
    },
    {
      id: "es_d4_ex2",
      kind: "gap",
      prompt: "« Nosotros ___ una ración de jamón. » (pedir)",
      answer: "pedimos",
      explanation: "Nosotros pedimos."
    },
    {
      id: "es_d4_ex3",
      kind: "mcq",
      prompt: "A small beer in a tapas bar is:",
      options: ["una caña", "una jarra", "ein Pils", "un verre de vin"],
      answer: "una caña",
      explanation: "Andalusian bar measure."
    },
    {
      id: "es_d4_ex4",
      kind: "translate",
      prompt: "Say 'I speak a little Spanish.'",
      answer: "Hablo un poco de español.",
      accept: ["Hablo un poco espanol", "Hablo un poco de espanol."],
      explanation: "Hablo + un poco de."
    },
    {
      id: "es_d4_ex5",
      kind: "mcq",
      prompt: "What does Diego ask?",
      audioNative: "¿Qué toma usted?",
      answer: "What are you having?",
      options: ["What are you having?", "What is your name?", "Where is the park?", "How much is it?"],
      explanation: "Tomar for drinks and dishes."
    },
    {
      id: "es_d4_ex6",
      kind: "tiles",
      prompt: "Build: 'We order olives.'",
      options: ["Pedimos", "aceitunas"],
      answer: "Pedimos aceitunas",
      explanation: "Pedimos is we-order."
    },
    {
      id: "es_d4_ex7",
      kind: "mcq",
      prompt: "Usted of hablar:",
      options: ["habla", "hablo", "hablas", "hablamos"],
      answer: "habla",
      explanation: "Usted takes the he/she form."
    },
    {
      id: "es_d4_ex8",
      kind: "gap",
      prompt: "« Yo ___ una tapa de tortilla. » (tomar)",
      answer: "tomo",
      explanation: "Yo tomo."
    }
    ],
    useItPrompt: "At the taberna, tomar a caña and pedir a ración. Use yo / usted forms.",
    domains: ["restaurant", "cafe"],
    skills: ["food", "smalltalk"]
  },
  {
    id: "es_d5_tener_hay",
    day: 5,
    week: 1,
    title: "Tener y hay",
    subtitle: "What the ultramarinos has, and what you have in your bag",
    explanation: [
      "Tener: tengo, tiene, tenemos. Hay means 'there is / there are' — Hay aceite de oliva, hay garbanzos.",
      "Tomás keeps jamón at the counter. You do not serve yourself. Ask ¿Tiene…? or ¿Hay…?",
      "Doña Carmen may send you for aceite and tomates for supper tostadas, not for a French soup."
    ],
    keyPoints: [
      { native: "tengo / tiene / tenemos", en: "I have / he-she has / we have" },
      { native: "¿Tiene…?", en: "Do you have…?" },
      { native: "hay", en: "there is / there are" },
      { native: "aceite de oliva / garbanzos / jamón", en: "olive oil / chickpeas / cured ham" },
      { native: "la bolsa", en: "the bag" }
    ],
    examples: [
      { native: "¿Tiene aceite de oliva?", en: "Do you have olive oil?" },
      { native: "Hay tomates, pero no hay pepinos.", en: "There are tomatoes, but there are no cucumbers." },
      { native: "Tengo la lista de Doña Carmen.", en: "I have Doña Carmen's list." },
      { native: "¿Cuánto es el jamón?", en: "How much is the ham?" }
    ],
    exercises: [
    {
      id: "es_d5_ex1",
      kind: "mcq",
      prompt: "How do you ask Tomás if he has olive oil?",
      options: ["¿Tiene aceite de oliva?", "Avez-vous de l'huile?", "Haben Sie Öl?", "Is there baguette?"],
      answer: "¿Tiene aceite de oliva?",
      explanation: "¿Tiene + item?"
    },
    {
      id: "es_d5_ex2",
      kind: "gap",
      prompt: "« ___ garbanzos en la tienda. » (there are)",
      answer: "Hay",
      accept: ["hay"],
      explanation: "Hay does not change for plural."
    },
    {
      id: "es_d5_ex3",
      kind: "mcq",
      prompt: "I have:",
      options: ["tengo", "tiene", "hay", "soy"],
      answer: "tengo",
      explanation: "Yo tengo."
    },
    {
      id: "es_d5_ex4",
      kind: "translate",
      prompt: "Say 'There is ham.'",
      answer: "Hay jamón.",
      accept: ["Hay jamon.", "Hay jamón"],
      explanation: "Hay + noun, no article needed in many shop lines."
    },
    {
      id: "es_d5_ex5",
      kind: "mcq",
      prompt: "What does Tomás say?",
      audioNative: "No hay pepinos hoy.",
      answer: "There are no cucumbers today.",
      options: ["There are no cucumbers today.", "There is no bread.", "I have no money.", "The shop is closed."],
      explanation: "Hay in the negative: no hay."
    },
    {
      id: "es_d5_ex6",
      kind: "tiles",
      prompt: "Build: 'I have the list.'",
      options: ["Tengo", "la", "lista"],
      answer: "Tengo la lista",
      explanation: "Tengo + noun."
    },
    {
      id: "es_d5_ex7",
      kind: "mcq",
      prompt: "Chickpeas, a Carmona potaje staple:",
      options: ["garbanzos", "lentilles", "Kartoffeln", "baguette"],
      answer: "garbanzos",
      explanation: "Local stew, not French lentils."
    },
    {
      id: "es_d5_ex8",
      kind: "gap",
      prompt: "« Nosotros ___ tomates. » (tener)",
      answer: "tenemos",
      explanation: "Nosotros tenemos."
    }
    ],
    useItPrompt: "At the ultramarinos ask ¿Tiene…? and listen for hay / no hay.",
    domains: ["food", "home"],
    skills: ["food", "money"]
  },
  {
    id: "es_d6_ir_lugares",
    day: 6,
    week: 1,
    title: "Ir y los lugares",
    subtitle: "Going to the plaza, the park, the house",
    explanation: [
      "Ir: voy, va, vamos, van. Voy a la plaza. Voy al café (a + el = al). Voy a casa.",
      "Places in Carmona: la plaza, el parque, la tienda, el cine, casa de Doña Carmen.",
      "Pilar will ask ¿Adónde va usted? Use ir, not caminar, for the destination."
    ],
    keyPoints: [
      { native: "voy / va / vamos", en: "I go / he-she-you go / we go" },
      { native: "voy a / voy al", en: "I go to / I go to the (masc.)" },
      { native: "la plaza / el parque / a casa", en: "the square / the park / home" },
      { native: "¿Adónde va?", en: "Where are you going?" },
      { native: "a la derecha / a la izquierda", en: "to the right / to the left" }
    ],
    examples: [
      { native: "Voy al café.", en: "I'm going to the café." },
      { native: "Vamos al parque debajo del Alcázar.", en: "We're going to the park below the Alcázar." },
      { native: "¿Adónde va usted?", en: "Where are you going?" },
      { native: "La tienda está a la derecha.", en: "The grocer's is on the right." }
    ],
    exercises: [
    {
      id: "es_d6_ex1",
      kind: "mcq",
      prompt: "I go:",
      options: ["voy", "va", "ir", "estoy"],
      answer: "voy",
      explanation: "Yo voy."
    },
    {
      id: "es_d6_ex2",
      kind: "gap",
      prompt: "« Voy ___ café. » (to the café)",
      answer: "al",
      explanation: "a + el = al."
    },
    {
      id: "es_d6_ex3",
      kind: "mcq",
      prompt: "Where is Pilar's park?",
      options: ["debajo del Alcázar", "à côté de la gare", "am Rhein", "next to the bakery"],
      answer: "debajo del Alcázar",
      explanation: "Carmona's walls, not a Rhine castle."
    },
    {
      id: "es_d6_ex4",
      kind: "translate",
      prompt: "Say 'We are going to the square.'",
      answer: "Vamos a la plaza.",
      accept: ["Vamos a la plaza"],
      explanation: "Vamos a + feminine place."
    },
    {
      id: "es_d6_ex5",
      kind: "mcq",
      prompt: "What is she asking?",
      audioNative: "¿Adónde va usted?",
      answer: "Where are you going?",
      options: ["Where are you going?", "How are you?", "What time is it?", "How much is it?"],
      explanation: "Adónde with ir."
    },
    {
      id: "es_d6_ex6",
      kind: "tiles",
      prompt: "Build: 'I'm going home.'",
      options: ["Voy", "a", "casa"],
      answer: "Voy a casa",
      explanation: "A casa, no article."
    },
    {
      id: "es_d6_ex7",
      kind: "mcq",
      prompt: "To the right:",
      options: ["a la derecha", "a la izquierda", "rechts", "à droite"],
      answer: "a la derecha",
      explanation: "Direction on the plaza."
    },
    {
      id: "es_d6_ex8",
      kind: "gap",
      prompt: "« Ella ___ al parque. » (ir)",
      answer: "va",
      explanation: "Ella va."
    }
    ],
    useItPrompt: "Tell Pilar voy al parque or voy a casa. Use al and a la.",
    domains: ["town", "leisure"],
    skills: ["intro", "smalltalk"]
  },
  {
    id: "es_d7_usted_tu",
    day: 7,
    week: 1,
    title: "Usted y tú — cierre de la semana",
    subtitle: "Who gets usted in Carmona, and a week-one recap",
    explanation: [
      "Usted with Doña Carmen, Pepa, Tomás, Elena, Inés, and Pilar until invited. Tú with Lucía, Rafa, Diego if they switch.",
      "Verb forms: usted habla like él/ella. Tú hablas. Never mix ¿Cómo te llamas usted?",
      "Week paper after vocab tonight. You should greet, order at the café, find the plaza, and shop with hay / tiene."
    ],
    keyPoints: [
      { native: "usted habla / tú hablas", en: "you speak (formal / familiar)" },
      { native: "¿Cómo se llama? / ¿Cómo te llamas?", en: "What is your name? (usted / tú)" },
      { native: "perdone / perdona", en: "excuse me (usted / tú)" },
      { native: "buenas tardes", en: "good afternoon", note: "after the late lunch" },
      { native: "hasta luego", en: "see you later" }
    ],
    examples: [
      { native: "Perdone, ¿tiene pan?", en: "Excuse me, do you have bread?" },
      { native: "Lucía, ¿cómo te llamas? — Ya me conoces.", en: "Lucía, what's your name? — You already know me." },
      { native: "Hasta luego, Doña Carmen.", en: "See you later, Doña Carmen." },
      { native: "Buenas tardes, Pepa.", en: "Good afternoon, Pepa." }
    ],
    exercises: [
    {
      id: "es_d7_ex1",
      kind: "mcq",
      prompt: "To Doña Carmen you say:",
      options: ["¿Cómo se llama usted?", "¿Cómo te llamas?", "Wie heißt du?", "Comment tu t'appelles?"],
      answer: "¿Cómo se llama usted?",
      explanation: "Usted for the host."
    },
    {
      id: "es_d7_ex2",
      kind: "gap",
      prompt: "Tú form of hablar: « tú ___ »",
      answer: "hablas",
      explanation: "Tú hablas."
    },
    {
      id: "es_d7_ex3",
      kind: "mcq",
      prompt: "After the late lunch, greet with:",
      options: ["Buenas tardes", "Buenos días", "Buenas noches", "Bonne après-midi"],
      answer: "Buenas tardes",
      explanation: "Tardes once the afternoon starts."
    },
    {
      id: "es_d7_ex4",
      kind: "translate",
      prompt: "Say 'See you later' to Pepa.",
      answer: "Hasta luego.",
      accept: ["Hasta luego"],
      explanation: "Hasta luego is the everyday close."
    },
    {
      id: "es_d7_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Puedes tutearme.",
      answer: "You can use tú with me.",
      options: ["You can use tú with me.", "Use usted please.", "Go home.", "The café is closed."],
      explanation: "The invitation to drop usted."
    },
    {
      id: "es_d7_ex6",
      kind: "tiles",
      prompt: "Build: 'Excuse me, do you have bread?' (usted)",
      options: ["Perdone", "¿tiene", "pan?"],
      answer: "Perdone ¿tiene pan?",
      explanation: "Perdone + tiene."
    },
    {
      id: "es_d7_ex7",
      kind: "mcq",
      prompt: "With Lucía at the intercambio you normally use:",
      options: ["tú", "usted", "Sie", "vous"],
      answer: "tú",
      explanation: "Young friends."
    },
    {
      id: "es_d7_ex8",
      kind: "gap",
      prompt: "Usted of ser: « usted ___ »",
      answer: "es",
      explanation: "Usted es."
    }
    ],
    useItPrompt: "Keep usted with the host and shopkeepers; tú only when invited. Recap greetings and orders.",
    domains: ["greetings", "self"],
    skills: ["manners", "intro"]
  },
  {
    id: "es_d8_pedir_tapas",
    day: 8,
    week: 2,
    title: "Pedir tapas y raciones",
    subtitle: "How a taberna order actually works",
    explanation: [
      "You do not order a starter-main-dessert. You pedir tapas or raciones to share. Una caña with olives is a start.",
      "Quisiera unas aceitunas. Para picar. Diego writes on a slip, not a French addition until later.",
      "Numbers of plates: una, dos, tres raciones. Jamón is sliced at the bar."
    ],
    keyPoints: [
      { native: "para picar", en: "to nibble" },
      { native: "unas aceitunas", en: "some olives" },
      { native: "una ración de jamón", en: "a plate of ham" },
      { native: "la caña / el tinto de verano", en: "small beer / red wine with soda" },
      { native: "la cuenta", en: "the bill" }
    ],
    examples: [
      { native: "Para picar, unas aceitunas.", en: "To nibble, some olives." },
      { native: "Una ración de jamón, por favor.", en: "A plate of ham, please." },
      { native: "¿Nos pone la cuenta?", en: "Could you bring us the bill?" },
      { native: "Esto se comparte.", en: "This is for sharing." }
    ],
    exercises: [
    {
      id: "es_d8_ex1",
      kind: "mcq",
      prompt: "Tapas are:",
      options: ["shared small plates", "a three-course menu", "breakfast toast", "pharmacy items"],
      answer: "shared small plates",
      explanation: "Taberna culture."
    },
    {
      id: "es_d8_ex2",
      kind: "gap",
      prompt: "« ¿Nos pone la ___? » (the bill)",
      answer: "cuenta",
      explanation: "La cuenta, not l'addition."
    },
    {
      id: "es_d8_ex3",
      kind: "mcq",
      prompt: "Wine with soda at the bar:",
      options: ["un tinto de verano", "un verre de rouge", "ein Schoppen", "un café solo"],
      answer: "un tinto de verano",
      explanation: "Summer red, not Rhine wine."
    },
    {
      id: "es_d8_ex4",
      kind: "translate",
      prompt: "Say 'A plate of ham, please.'",
      answer: "Una ración de jamón, por favor.",
      accept: ["Una racion de jamon, por favor."],
      explanation: "Ración, not une assiette."
    },
    {
      id: "es_d8_ex5",
      kind: "mcq",
      prompt: "What does Diego say?",
      audioNative: "Esto se comparte.",
      answer: "This is for sharing.",
      options: ["This is for sharing.", "This is only yours.", "Pay now.", "We are closed."],
      explanation: "Sharing is the default."
    },
    {
      id: "es_d8_ex6",
      kind: "tiles",
      prompt: "Build: 'Some olives, please.'",
      options: ["Unas", "aceitunas", "por", "favor"],
      answer: "Unas aceitunas por favor",
      explanation: "Unas + plural."
    },
    {
      id: "es_d8_ex7",
      kind: "mcq",
      prompt: "To nibble:",
      options: ["para picar", "pour manger", "zum Abendbrot", "para cenar formal"],
      answer: "para picar",
      explanation: "Bar Spanish."
    },
    {
      id: "es_d8_ex8",
      kind: "gap",
      prompt: "« Quisiera ___ caña. »",
      answer: "una",
      explanation: "Una caña."
    }
    ],
    useItPrompt: "Order tapas to share, then ask for la cuenta.",
    domains: ["restaurant", "food"],
    skills: ["food", "money"]
  },
  {
    id: "es_d9_gustar",
    day: 9,
    week: 2,
    title: "Gustar y gustan",
    subtitle: "What you like at the taberna and the café",
    explanation: [
      "Gustar works backwards: me gusta el café, me gustan las tapas. The thing is the subject.",
      "Me encanta is stronger. No me gusta el anís — say so politely.",
      "Lucía will ask ¿Te gusta Carmona? Tú because she is young."
    ],
    keyPoints: [
      { native: "me gusta / me gustan", en: "I like (singular / plural)" },
      { native: "te gusta", en: "you like (tú)" },
      { native: "le gusta", en: "you like (usted) / he-she likes" },
      { native: "me encanta", en: "I love it" },
      { native: "¿Te gusta…?", en: "Do you like…?" }
    ],
    examples: [
      { native: "Me gusta el café con leche.", en: "I like milky coffee." },
      { native: "Me gustan las aceitunas.", en: "I like olives." },
      { native: "¿Le gusta el gazpacho?", en: "Do you like gazpacho? (usted)" },
      { native: "No me gusta el anís.", en: "I don't like anise liqueur." }
    ],
    exercises: [
    {
      id: "es_d9_ex1",
      kind: "mcq",
      prompt: "I like olives:",
      options: ["Me gustan las aceitunas.", "Me gusta las aceitunas.", "J'aime les olives.", "Ich mag Oliven."],
      answer: "Me gustan las aceitunas.",
      explanation: "Plural thing → gustan."
    },
    {
      id: "es_d9_ex2",
      kind: "gap",
      prompt: "« Me ___ el gazpacho. »",
      answer: "gusta",
      explanation: "Singular thing → gusta."
    },
    {
      id: "es_d9_ex3",
      kind: "mcq",
      prompt: "Usted question 'do you like…?':",
      options: ["¿Le gusta…?", "¿Te gusta…?", "¿Tú gusta…?", "¿Vous aimez…?"],
      answer: "¿Le gusta…?",
      explanation: "Le for usted."
    },
    {
      id: "es_d9_ex4",
      kind: "translate",
      prompt: "Say 'I like Carmona.'",
      answer: "Me gusta Carmona.",
      accept: ["Me gusta Carmona"],
      explanation: "Place names take gusta."
    },
    {
      id: "es_d9_ex5",
      kind: "mcq",
      prompt: "What does Lucía ask?",
      audioNative: "¿Te gusta el cine?",
      answer: "Do you like the cinema?",
      options: ["Do you like the cinema?", "Where is the cinema?", "How much is a ticket?", "Are you tired?"],
      explanation: "Tú with Lucía."
    },
    {
      id: "es_d9_ex6",
      kind: "tiles",
      prompt: "Build: 'I don't like anise.'",
      options: ["No", "me", "gusta", "el", "anís"],
      answer: "No me gusta el anís",
      explanation: "No + me gusta."
    },
    {
      id: "es_d9_ex7",
      kind: "mcq",
      prompt: "Stronger than me gusta:",
      options: ["me encanta", "me hay", "me soy", "me voy"],
      answer: "me encanta",
      explanation: "Encantar."
    },
    {
      id: "es_d9_ex8",
      kind: "gap",
      prompt: "« Me gustan las ___. » (tapas)",
      answer: "tapas",
      explanation: "Plural."
    }
    ],
    useItPrompt: "Tell Diego me gustan las tapas; tell Doña Carmen le gusta in questions.",
    domains: ["restaurant", "cafe"],
    skills: ["food", "smalltalk"]
  },
  {
    id: "es_d10_ir_a_inf",
    day: 10,
    week: 2,
    title: "Ir a + infinitivo",
    subtitle: "Plans after the siesta",
    explanation: [
      "Voy a + infinitive is the near future: Voy a dormir la siesta. Vamos a ir al intercambio.",
      "The siesta is real in Carmona heat. Shops reopen. The intercambio is after merienda.",
      "Doña Carmen: Voy a poner el gazpacho en la nevera."
    ],
    keyPoints: [
      { native: "voy a + infinitive", en: "I'm going to…" },
      { native: "vamos a…", en: "we're going to…" },
      { native: "la siesta", en: "the afternoon rest" },
      { native: "la merienda", en: "the late-afternoon snack" },
      { native: "luego / más tarde", en: "later" }
    ],
    examples: [
      { native: "Voy a dormir la siesta.", en: "I'm going to have a siesta." },
      { native: "Vamos a ir al intercambio a las seis.", en: "We're going to the language exchange at six." },
      { native: "¿Qué va a hacer usted?", en: "What are you going to do?" },
      { native: "Voy a merendar en el café.", en: "I'm going to have merienda at the café." }
    ],
    exercises: [
    {
      id: "es_d10_ex1",
      kind: "mcq",
      prompt: "Near future 'I'm going to eat':",
      options: ["Voy a comer", "Voy comer", "Je vais manger", "Ich werde essen"],
      answer: "Voy a comer",
      explanation: "Ir a + infinitive."
    },
    {
      id: "es_d10_ex2",
      kind: "gap",
      prompt: "« Voy ___ dormir la siesta. »",
      answer: "a",
      explanation: "The a is required."
    },
    {
      id: "es_d10_ex3",
      kind: "mcq",
      prompt: "Late-afternoon snack:",
      options: ["la merienda", "le goûter", "Kaffee und Kuchen", "el desayuno"],
      answer: "la merienda",
      explanation: "Spanish afternoon, not German cake hour."
    },
    {
      id: "es_d10_ex4",
      kind: "translate",
      prompt: "Say 'We're going to the park.' (near future)",
      answer: "Vamos a ir al parque.",
      accept: ["Vamos a ir al parque"],
      explanation: "Vamos a ir + al."
    },
    {
      id: "es_d10_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Voy a poner el gazpacho en la nevera.",
      answer: "I'm going to put the gazpacho in the fridge.",
      options: ["I'm going to put the gazpacho in the fridge.", "I'm heating the soup.", "The shop is closed.", "Let's have wine."],
      explanation: "Cold soup stays cold."
    },
    {
      id: "es_d10_ex6",
      kind: "tiles",
      prompt: "Build: 'I'm going to have a siesta.'",
      options: ["Voy", "a", "dormir", "la", "siesta"],
      answer: "Voy a dormir la siesta",
      explanation: "Local rhythm."
    },
    {
      id: "es_d10_ex7",
      kind: "mcq",
      prompt: "Later:",
      options: ["luego", "hier", "jetzt", "maintenant"],
      answer: "luego",
      explanation: "Timing."
    },
    {
      id: "es_d10_ex8",
      kind: "gap",
      prompt: "« ¿Qué ___ a hacer usted? »",
      answer: "va",
      explanation: "Usted va a."
    }
    ],
    useItPrompt: "Use voy a for after-siesta plans: intercambio, merienda, park.",
    domains: ["leisure", "home"],
    skills: ["smalltalk", "intro"]
  },
  {
    id: "es_d11_horas",
    day: 11,
    week: 2,
    title: "Las horas y la merienda",
    subtitle: "Clock time in a town that eats late",
    explanation: [
      "¿Qué hora es? Es la una. Son las dos. Son las dos y media. Son las cinco menos diez.",
      "Lunch is often two-thirty. Merienda around six. Supper is late and light.",
      "The cine listings use evening hours, not a 7pm German start."
    ],
    keyPoints: [
      { native: "¿Qué hora es?", en: "What time is it?" },
      { native: "es la una / son las dos", en: "it's one / it's two" },
      { native: "y media / y cuarto / menos cuarto", en: "half / quarter past / quarter to" },
      { native: "a las seis", en: "at six" },
      { native: "tarde / temprano", en: "late / early" }
    ],
    examples: [
      { native: "Son las dos y media: la comida.", en: "It's half past two: the midday meal." },
      { native: "La merienda es a las seis.", en: "Merienda is at six." },
      { native: "El cine empieza a las diez.", en: "The film starts at ten." },
      { native: "Es temprano para cenar.", en: "It's early for supper." }
    ],
    exercises: [
    {
      id: "es_d11_ex1",
      kind: "mcq",
      prompt: "It's two o'clock:",
      options: ["Son las dos.", "Es las dos.", "Il est deux heures.", "Es ist zwei Uhr."],
      answer: "Son las dos.",
      explanation: "Son las for 2–12."
    },
    {
      id: "es_d11_ex2",
      kind: "gap",
      prompt: "« Es la ___. » (one o'clock)",
      answer: "una",
      explanation: "Only one uses es la."
    },
    {
      id: "es_d11_ex3",
      kind: "mcq",
      prompt: "Half past two, lunch time:",
      options: ["las dos y media", "zwei Uhr", "midi pile", "las ocho"],
      answer: "las dos y media",
      explanation: "Late lunch."
    },
    {
      id: "es_d11_ex4",
      kind: "translate",
      prompt: "Say 'What time is it?'",
      answer: "¿Qué hora es?",
      accept: ["Que hora es?", "¿Que hora es?"],
      explanation: "Fixed phrase."
    },
    {
      id: "es_d11_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "El cine empieza a las diez.",
      answer: "The film starts at ten.",
      options: ["The film starts at ten.", "The film starts at five.", "The café opens.", "Time for siesta."],
      explanation: "Late Spanish screening."
    },
    {
      id: "es_d11_ex6",
      kind: "tiles",
      prompt: "Build: 'Merienda is at six.'",
      options: ["La", "merienda", "es", "a", "las", "seis"],
      answer: "La merienda es a las seis",
      explanation: "A las + hour."
    },
    {
      id: "es_d11_ex7",
      kind: "mcq",
      prompt: "Quarter to five:",
      options: ["las cinco menos cuarto", "las cinco y cuarto", "vier Uhr", "cinq heures"],
      answer: "las cinco menos cuarto",
      explanation: "Menos cuarto."
    },
    {
      id: "es_d11_ex8",
      kind: "gap",
      prompt: "« Son las dos ___ media. »",
      answer: "y",
      explanation: "Y media."
    }
    ],
    useItPrompt: "Ask the hour, and live on Carmona time: comida, merienda, late cine.",
    domains: ["leisure", "cafe"],
    skills: ["smalltalk", "manners"]
  },
  {
    id: "es_d12_ser_estar",
    day: 12,
    week: 2,
    title: "Ser y estar",
    subtitle: "Who you are, how the gazpacho is, where the café is",
    explanation: [
      "Ser: identity, origin, time, the material of things. Estar: location, result, how food is (frío, rico, cansado).",
      "El gazpacho está frío. Doña Carmen es de Carmona. Estoy cansado after the plaza.",
      "A classic trap: soy aburrido (I am boring) vs estoy aburrido (I am bored)."
    ],
    keyPoints: [
      { native: "ser: origen, identidad, hora", en: "who, where from, what time" },
      { native: "estar: lugar, estado, comida", en: "where, how you feel, how food is" },
      { native: "está frío / está rico", en: "it's cold / it's tasty" },
      { native: "estoy cansado / cansada", en: "I'm tired" },
      { native: "es de Sevilla", en: "he-she is from Seville" }
    ],
    examples: [
      { native: "Doña Carmen es de Carmona.", en: "Doña Carmen is from Carmona." },
      { native: "El gazpacho está frío.", en: "The gazpacho is cold (served cold)." },
      { native: "Estoy cansado después de la plaza.", en: "I'm tired after the square." },
      { native: "La taberna está cerrada a las cinco.", en: "The tapas bar is closed at five." }
    ],
    exercises: [
    {
      id: "es_d12_ex1",
      kind: "mcq",
      prompt: "Doña Carmen is from Carmona:",
      options: ["es de Carmona", "está de Carmona", "hat aus Carmona", "vient de"],
      answer: "es de Carmona",
      explanation: "Origin uses ser."
    },
    {
      id: "es_d12_ex2",
      kind: "gap",
      prompt: "« El gazpacho ___ frío. »",
      answer: "está",
      explanation: "Temperature of food: estar."
    },
    {
      id: "es_d12_ex3",
      kind: "mcq",
      prompt: "I'm tired (man):",
      options: ["estoy cansado", "soy cansado", "ich bin müde", "je suis fatigué"],
      answer: "estoy cansado",
      explanation: "State: estar."
    },
    {
      id: "es_d12_ex4",
      kind: "translate",
      prompt: "Say 'The café is on the square.'",
      answer: "El café está en la plaza.",
      accept: ["El cafe esta en la plaza."],
      explanation: "Location: estar."
    },
    {
      id: "es_d12_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "La taberna está cerrada.",
      answer: "The tapas bar is closed.",
      options: ["The tapas bar is closed.", "The tapas bar is cheap.", "She is from Seville.", "It's two o'clock."],
      explanation: "State of the shop."
    },
    {
      id: "es_d12_ex6",
      kind: "tiles",
      prompt: "Build: 'Jorge is from Seville.'",
      options: ["Jorge", "es", "de", "Sevilla"],
      answer: "Jorge es de Sevilla",
      explanation: "Family visitor origin."
    },
    {
      id: "es_d12_ex7",
      kind: "mcq",
      prompt: "Tasty, of food:",
      options: ["está rico", "es rico (only money)", "ist lecker", "c'est bon"],
      answer: "está rico",
      explanation: "Food state."
    },
    {
      id: "es_d12_ex8",
      kind: "gap",
      prompt: "« ¿Qué hora ___? »",
      answer: "es",
      explanation: "Time uses ser."
    }
    ],
    useItPrompt: "Use ser for origin and time, estar for the plaza, the fridge, and how you feel.",
    domains: ["home", "food", "town"],
    skills: ["intro", "food"]
  },
  {
    id: "es_d13_comparativos",
    day: 13,
    week: 2,
    title: "Comparativos",
    subtitle: "More oil, less hurry, as good as Sevilla — almost",
    explanation: [
      "Más… que, menos… que, tan… como. El gazpacho está más frío que la sopa. Carmona no es tan grande como Sevilla.",
      "Tomás: esto es más barato. Diego: más picante.",
      "Do not copy French plus… que word-for-word without más."
    ],
    keyPoints: [
      { native: "más… que", en: "more… than" },
      { native: "menos… que", en: "less… than" },
      { native: "tan… como", en: "as… as" },
      { native: "más barato / más picante", en: "cheaper / spicier" },
      { native: "mejor / peor", en: "better / worse" }
    ],
    examples: [
      { native: "El aceite de aquí es mejor.", en: "The oil from here is better." },
      { native: "Carmona no es tan grande como Sevilla.", en: "Carmona is not as big as Seville." },
      { native: "Esta tapa está más picante.", en: "This tapa is spicier." },
      { native: "El café es más barato que el cine.", en: "Coffee is cheaper than the cinema." }
    ],
    exercises: [
    {
      id: "es_d13_ex1",
      kind: "mcq",
      prompt: "More than:",
      options: ["más… que", "plus… que", "mehr… als", "muy… que"],
      answer: "más… que",
      explanation: "Spanish comparative."
    },
    {
      id: "es_d13_ex2",
      kind: "gap",
      prompt: "« Carmona no es tan grande ___ Sevilla. »",
      answer: "como",
      explanation: "Tan… como."
    },
    {
      id: "es_d13_ex3",
      kind: "mcq",
      prompt: "Cheaper:",
      options: ["más barato", "más caro", "weniger", "moins cher"],
      answer: "más barato",
      explanation: "Price talk with Tomás."
    },
    {
      id: "es_d13_ex4",
      kind: "translate",
      prompt: "Say 'This is spicier.'",
      answer: "Esto está más picante.",
      accept: ["Esto esta mas picante."],
      explanation: "Estar + más."
    },
    {
      id: "es_d13_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "El aceite de aquí es mejor.",
      answer: "The oil from here is better.",
      options: ["The oil from here is better.", "Buy French oil.", "It is closed.", "I am tired."],
      explanation: "Local oil pride."
    },
    {
      id: "es_d13_ex6",
      kind: "tiles",
      prompt: "Build: 'Coffee is cheaper than the cinema.'",
      options: ["El", "café", "es", "más", "barato", "que", "el", "cine"],
      answer: "El café es más barato que el cine",
      explanation: "Más + adjective + que."
    },
    {
      id: "es_d13_ex7",
      kind: "mcq",
      prompt: "Better:",
      options: ["mejor", "más bueno (avoid)", "besser", "meilleur"],
      answer: "mejor",
      explanation: "Irregular."
    },
    {
      id: "es_d13_ex8",
      kind: "gap",
      prompt: "« menos picante ___ eso. »",
      answer: "que",
      explanation: "Menos… que."
    }
    ],
    useItPrompt: "Compare tapas, prices, and Carmona with Sevilla using más / tan… como.",
    domains: ["food", "town"],
    skills: ["food", "smalltalk"]
  },
  {
    id: "es_d14_week2",
    day: 14,
    week: 2,
    title: "Cierre de la semana dos",
    subtitle: "Tapas, gustar, hours, ser/estar",
    explanation: [
      "You should pedir tapas, say what you like, tell the time, and not mix ser and estar.",
      "Merienda, siesta, la cuenta. Usted still with Doña Carmen.",
      "Week paper after vocab."
    ],
    keyPoints: [
      { native: "me gustan las tapas", en: "I like tapas" },
      { native: "voy a merendar", en: "I'm going to have merienda" },
      { native: "son las seis", en: "it's six" },
      { native: "está rico / es de Carmona", en: "it's tasty / he-she is from Carmona" },
      { native: "la cuenta, por favor", en: "the bill, please" }
    ],
    examples: [
      { native: "Me gustan las tapas de Diego.", en: "I like Diego's tapas." },
      { native: "Voy a merendar a las seis.", en: "I'm going to have merienda at six." },
      { native: "El gazpacho está rico.", en: "The gazpacho is tasty." },
      { native: "¿Nos pone la cuenta, por favor?", en: "Could we have the bill, please?" }
    ],
    exercises: [
    {
      id: "es_d14_ex1",
      kind: "mcq",
      prompt: "I like tapas:",
      options: ["Me gustan las tapas.", "Me gusta las tapas.", "Ich mag Tapas.", "J'aime les tapas."],
      answer: "Me gustan las tapas.",
      explanation: "Gustan + plural."
    },
    {
      id: "es_d14_ex2",
      kind: "gap",
      prompt: "« ¿Qué ___ es? »",
      answer: "hora",
      explanation: "¿Qué hora es?"
    },
    {
      id: "es_d14_ex3",
      kind: "mcq",
      prompt: "Location of the café:",
      options: ["está en la plaza", "es en la plaza", "ist auf dem Platz", "est sur la place"],
      answer: "está en la plaza",
      explanation: "Estar."
    },
    {
      id: "es_d14_ex4",
      kind: "translate",
      prompt: "Say 'The bill, please.'",
      answer: "La cuenta, por favor.",
      accept: ["La cuenta por favor"],
      explanation: "La cuenta."
    },
    {
      id: "es_d14_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Voy a dormir la siesta.",
      answer: "I'm going to have a siesta.",
      options: ["I'm going to have a siesta.", "I'm going to the pharmacy.", "It's one o'clock.", "I like ham."],
      explanation: "Ir a + infinitive."
    },
    {
      id: "es_d14_ex6",
      kind: "tiles",
      prompt: "Build: 'I'm going to have merienda.'",
      options: ["Voy", "a", "merendar"],
      answer: "Voy a merendar",
      explanation: "Near future."
    },
    {
      id: "es_d14_ex7",
      kind: "mcq",
      prompt: "Tasty gazpacho:",
      options: ["está rico", "es rico (wealth)", "c'est bon", "lecker"],
      answer: "está rico",
      explanation: "Food: estar."
    },
    {
      id: "es_d14_ex8",
      kind: "gap",
      prompt: "« Me ___ el café. »",
      answer: "gusta",
      explanation: "Singular."
    }
    ],
    useItPrompt: "Recap tapas, hours, and ser/estar before the week paper.",
    domains: ["restaurant", "cafe", "home"],
    skills: ["food", "manners"]
  },
  {
    id: "es_d15_preterito",
    day: 15,
    week: 3,
    title: "El pretérito",
    subtitle: "What you did yesterday in Carmona",
    explanation: [
      "Ayer / anoche. Regular -ar: hablé, hablaste, habló, hablamos. Irregular: fui, hizo, tuve, pedí.",
      "Ayer fui al cine. Anoche tomé una caña. Doña Carmen: ¿Qué hizo usted ayer?",
      "This is a finished past, not the French imparfait story-past."
    ],
    keyPoints: [
      { native: "ayer / anoche / esta mañana", en: "yesterday / last night / this morning" },
      { native: "hablé / habló", en: "I spoke / he-she-you spoke" },
      { native: "fui / fue", en: "I went / he-she-you went" },
      { native: "pedí / tomé", en: "I ordered / I had" },
      { native: "¿Qué hizo usted?", en: "What did you do?" }
    ],
    examples: [
      { native: "Ayer fui al cine con Lucía.", en: "Yesterday I went to the cinema with Lucía." },
      { native: "Anoche tomé una caña en Los Arcos.", en: "Last night I had a small beer at Los Arcos." },
      { native: "¿Qué hizo usted ayer?", en: "What did you do yesterday?" },
      { native: "Pedimos una ración de jamón.", en: "We ordered a plate of ham." }
    ],
    exercises: [
    {
      id: "es_d15_ex1",
      kind: "mcq",
      prompt: "Yesterday I went:",
      options: ["fui", "voy", "iba (habit)", "ging"],
      answer: "fui",
      explanation: "Pretérito of ir."
    },
    {
      id: "es_d15_ex2",
      kind: "gap",
      prompt: "« Ayer ___ una caña. » (tomar)",
      answer: "tomé",
      accept: ["tome"],
      explanation: "Yo tomé."
    },
    {
      id: "es_d15_ex3",
      kind: "mcq",
      prompt: "What did you do? (usted):",
      options: ["¿Qué hizo usted?", "¿Qué haces?", "Was hast du gemacht?", "Qu'est-ce que tu as fait?"],
      answer: "¿Qué hizo usted?",
      explanation: "Hizo is pretérito of hacer."
    },
    {
      id: "es_d15_ex4",
      kind: "translate",
      prompt: "Say 'Yesterday I went to the cinema.'",
      answer: "Ayer fui al cine.",
      accept: ["Ayer fui al cine"],
      explanation: "Fui + al."
    },
    {
      id: "es_d15_ex5",
      kind: "mcq",
      prompt: "What does she ask?",
      audioNative: "¿Qué hizo usted ayer?",
      answer: "What did you do yesterday?",
      options: ["What did you do yesterday?", "Where are you going?", "Do you like tapas?", "What time is it?"],
      explanation: "Host check-in."
    },
    {
      id: "es_d15_ex6",
      kind: "tiles",
      prompt: "Build: 'Last night I ordered ham.'",
      options: ["Anoche", "pedí", "jamón"],
      answer: "Anoche pedí jamón",
      explanation: "Pretérito pedir."
    },
    {
      id: "es_d15_ex7",
      kind: "mcq",
      prompt: "We ordered:",
      options: ["pedimos", "pedimos (same in present — context ayer)", "nous avons commandé", "wir haben bestellt"],
      answer: "pedimos",
      explanation: "Pedimos is present and pretérito — ayer makes it past."
    },
    {
      id: "es_d15_ex8",
      kind: "gap",
      prompt: "« Ella ___ al parque. » (ir, yesterday)",
      answer: "fue",
      explanation: "Ella fue."
    }
    ],
    useItPrompt: "Tell Doña Carmen what you did ayer: cine, taberna, plaza.",
    domains: ["leisure", "restaurant"],
    skills: ["smalltalk", "intro"]
  },
  {
    id: "es_d16_reflexivos",
    day: 16,
    week: 3,
    title: "Reflexivos y la mañana",
    subtitle: "Getting up in a house that sleeps late",
    explanation: [
      "Me levanto, me ducho, me llamo already known. In Carmona you might levantarse late.",
      "Doña Carmen: ¿A qué hora se levanta usted? The se is for usted.",
      "Acostarse is late. No German 10pm bedtime assumed."
    ],
    keyPoints: [
      { native: "me levanto / se levanta", en: "I get up / you (usted) get up" },
      { native: "me ducho / me visto", en: "I shower / I get dressed" },
      { native: "me acuesto", en: "I go to bed" },
      { native: "¿A qué hora se…?", en: "At what time do you…?" },
      { native: "temprano / tarde", en: "early / late" }
    ],
    examples: [
      { native: "Me levanto a las ocho, tarde para Alemania, temprano aquí.", en: "I get up at eight — late for Germany, early here." },
      { native: "¿A qué hora se acuesta usted?", en: "What time do you go to bed?" },
      { native: "Me ducho y voy al café.", en: "I shower and go to the café." },
      { native: "Nos acostamos tarde.", en: "We go to bed late." }
    ],
    exercises: [
    {
      id: "es_d16_ex1",
      kind: "mcq",
      prompt: "I get up:",
      options: ["me levanto", "levanto", "ich stehe auf", "je me lève"],
      answer: "me levanto",
      explanation: "Reflexive."
    },
    {
      id: "es_d16_ex2",
      kind: "gap",
      prompt: "« ¿A qué hora se ___ usted? » (levantarse)",
      answer: "levanta",
      explanation: "Usted se levanta."
    },
    {
      id: "es_d16_ex3",
      kind: "mcq",
      prompt: "I go to bed:",
      options: ["me acuesto", "acostar", "me dormir", "ich gehe schlafen"],
      answer: "me acuesto",
      explanation: "Acostarse stem change."
    },
    {
      id: "es_d16_ex4",
      kind: "translate",
      prompt: "Say 'I shower and go to the café.'",
      answer: "Me ducho y voy al café.",
      accept: ["Me ducho y voy al cafe."],
      explanation: "Two verbs, one morning."
    },
    {
      id: "es_d16_ex5",
      kind: "mcq",
      prompt: "What does she ask?",
      audioNative: "¿A qué hora se acuesta usted?",
      answer: "What time do you go to bed?",
      options: ["What time do you go to bed?", "What time is lunch?", "Where is the café?", "Are you tired?"],
      explanation: "Host small talk."
    },
    {
      id: "es_d16_ex6",
      kind: "tiles",
      prompt: "Build: 'We go to bed late.'",
      options: ["Nos", "acostamos", "tarde"],
      answer: "Nos acostamos tarde",
      explanation: "Nos + verb."
    },
    {
      id: "es_d16_ex7",
      kind: "mcq",
      prompt: "Early:",
      options: ["temprano", "tarde", "früh copied as fruh", "tôt"],
      answer: "temprano",
      explanation: "Opposite of tarde."
    },
    {
      id: "es_d16_ex8",
      kind: "gap",
      prompt: "« Yo me ___ a las ocho. » (levantarse)",
      answer: "levanto",
      explanation: "Me levanto."
    }
    ],
    useItPrompt: "Talk through the morning routine with se / me, and admit you sleep late.",
    domains: ["home", "greetings"],
    skills: ["intro", "smalltalk"]
  },
  {
    id: "es_d17_por_para",
    day: 17,
    week: 3,
    title: "Por y para",
    subtitle: "Why you're here, gifts, and the walk through the plaza",
    explanation: [
      "Para: purpose and destination. Para Doña Carmen. Para aprender español. Por: cause, duration, through.",
      "Gracias por el aceite. Paseo por la plaza. Estudio para el intercambio.",
      "Por favor is a chunk: don't analyse it as 'by favour' in the lesson."
    ],
    keyPoints: [
      { native: "para + person / goal", en: "for someone / in order to" },
      { native: "por + cause / through / duration", en: "because of / along / for (time)" },
      { native: "gracias por…", en: "thanks for…" },
      { native: "para aprender", en: "in order to learn" },
      { native: "por la plaza", en: "through the square" }
    ],
    examples: [
      { native: "Esto es para Doña Carmen.", en: "This is for Doña Carmen." },
      { native: "Gracias por el aceite.", en: "Thanks for the oil." },
      { native: "Paseo por la plaza.", en: "I walk through the square." },
      { native: "Estoy aquí para aprender español.", en: "I'm here to learn Spanish." }
    ],
    exercises: [
    {
      id: "es_d17_ex1",
      kind: "mcq",
      prompt: "This is for Doña Carmen:",
      options: ["Esto es para Doña Carmen.", "Esto es por Doña Carmen.", "Das ist für…", "C'est pour…"],
      answer: "Esto es para Doña Carmen.",
      explanation: "Para + recipient."
    },
    {
      id: "es_d17_ex2",
      kind: "gap",
      prompt: "« Gracias ___ el aceite. »",
      answer: "por",
      explanation: "Gracias por."
    },
    {
      id: "es_d17_ex3",
      kind: "mcq",
      prompt: "In order to learn:",
      options: ["para aprender", "por aprender", "um zu", "pour apprendre copied"],
      answer: "para aprender",
      explanation: "Purpose: para."
    },
    {
      id: "es_d17_ex4",
      kind: "translate",
      prompt: "Say 'I walk through the square.'",
      answer: "Paseo por la plaza.",
      accept: ["Paseo por la plaza"],
      explanation: "Por = through."
    },
    {
      id: "es_d17_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Estoy aquí para aprender español.",
      answer: "I'm here to learn Spanish.",
      options: ["I'm here to learn Spanish.", "I'm from Seville.", "The oil is good.", "It's late."],
      explanation: "Purpose of the stay."
    },
    {
      id: "es_d17_ex6",
      kind: "tiles",
      prompt: "Build: 'Thanks for the ham.'",
      options: ["Gracias", "por", "el", "jamón"],
      answer: "Gracias por el jamón",
      explanation: "Gracias por."
    },
    {
      id: "es_d17_ex7",
      kind: "mcq",
      prompt: "Along / through the park:",
      options: ["por el parque", "para el parque", "durch den Park", "à travers"],
      answer: "por el parque",
      explanation: "Por = along."
    },
    {
      id: "es_d17_ex8",
      kind: "gap",
      prompt: "« Un regalo ___ Pilar. »",
      answer: "para",
      explanation: "Gift for someone: para."
    }
    ],
    useItPrompt: "Use para for people and goals, por for thanks and walking the plaza.",
    domains: ["town", "home"],
    skills: ["manners", "smalltalk"]
  },
  {
    id: "es_d18_familia",
    day: 18,
    week: 3,
    title: "La familia",
    subtitle: "Jorge from Sevilla at the patio table",
    explanation: [
      "Family words: el sobrino, la sobrina, la viuda, los padres. Jorge is el sobrino de Doña Carmen.",
      "Possessives: mi, tu, su. Su sobrino. ¿Tiene familia en Sevilla?",
      "Lunch with family is the visit, not a phone call. Usted with Jorge until he says tú."
    ],
    keyPoints: [
      { native: "el sobrino / la sobrina", en: "nephew / niece" },
      { native: "mi / tu / su", en: "my / your (tú) / your (usted)-his" },
      { native: "los padres / los tíos", en: "parents / aunt and uncle" },
      { native: "¿Tiene familia…?", en: "Do you have family…?" },
      { native: "de Sevilla", en: "from Seville" }
    ],
    examples: [
      { native: "Jorge es el sobrino de Doña Carmen.", en: "Jorge is Doña Carmen's nephew." },
      { native: "Viene de Sevilla para comer.", en: "He comes from Seville to eat." },
      { native: "¿Tiene usted familia aquí?", en: "Do you have family here?" },
      { native: "Mi madre vive en Madrid.", en: "My mother lives in Madrid." }
    ],
    exercises: [
    {
      id: "es_d18_ex1",
      kind: "mcq",
      prompt: "Nephew:",
      options: ["el sobrino", "le neveu", "der Neffe", "la sobrina"],
      answer: "el sobrino",
      explanation: "Jorge."
    },
    {
      id: "es_d18_ex2",
      kind: "gap",
      prompt: "« Jorge es ___ sobrino. » (her)",
      answer: "su",
      explanation: "Su sobrino."
    },
    {
      id: "es_d18_ex3",
      kind: "mcq",
      prompt: "He comes to eat, not to stay the night as default:",
      options: ["viene para comer", "vient dîner", "kommt zum Abendbrot", "va al cine only"],
      answer: "viene para comer",
      explanation: "Family lunch visit."
    },
    {
      id: "es_d18_ex4",
      kind: "translate",
      prompt: "Say 'Do you have family here?' (usted)",
      answer: "¿Tiene usted familia aquí?",
      accept: ["Tiene usted familia aqui?"],
      explanation: "Tener + familia."
    },
    {
      id: "es_d18_ex5",
      kind: "mcq",
      prompt: "What does Jorge say?",
      audioNative: "Vengo de Sevilla.",
      answer: "I come from Seville.",
      options: ["I come from Seville.", "I am the pharmacist.", "The café is closed.", "I like football."],
      explanation: "Origin."
    },
    {
      id: "es_d18_ex6",
      kind: "tiles",
      prompt: "Build: 'My mother lives in Madrid.'",
      options: ["Mi", "madre", "vive", "en", "Madrid"],
      answer: "Mi madre vive en Madrid",
      explanation: "Mi + family."
    },
    {
      id: "es_d18_ex7",
      kind: "mcq",
      prompt: "Parents:",
      options: ["los padres", "les parents", "die Eltern", "las madres only"],
      answer: "los padres",
      explanation: "Both parents."
    },
    {
      id: "es_d18_ex8",
      kind: "gap",
      prompt: "« ¿___ familia en Sevilla? » (usted, tener)",
      answer: "Tiene",
      explanation: "¿Tiene familia…?"
    }
    ],
    useItPrompt: "Talk to Jorge about family, Sevilla, and lunch. Su / mi / tiene.",
    domains: ["home", "self"],
    skills: ["intro", "smalltalk"]
  },
  {
    id: "es_d19_objetos",
    day: 19,
    week: 3,
    title: "Pronombres de objeto",
    subtitle: "Lo, la, los — the ham, the bill, the tickets",
    explanation: [
      "Direct object: lo / la / los / las. ¿El jamón? Lo pido. ¿La cuenta? La pide Diego.",
      "Lo siento is a chunk. Le is indirect: le digo a Pepa.",
      "At the cine: los quiero (the tickets)."
    ],
    keyPoints: [
      { native: "lo / la / los / las", en: "it-him / it-her / them" },
      { native: "lo pido / la quiero", en: "I order it / I want it" },
      { native: "lo siento", en: "I'm sorry" },
      { native: "le digo", en: "I tell him-her" },
      { native: "¿Lo tiene?", en: "Do you have it?" }
    ],
    examples: [
      { native: "El jamón, lo pido yo.", en: "The ham — I'll order it." },
      { native: "La cuenta, la pide Diego.", en: "Diego asks for the bill." },
      { native: "¿Las entradas? Las quiero dos.", en: "The tickets? I want two of them." },
      { native: "Lo siento, no lo tengo.", en: "Sorry, I don't have it." }
    ],
    exercises: [
    {
      id: "es_d19_ex1",
      kind: "mcq",
      prompt: "The ham (masculine): I order ___ .",
      options: ["lo", "la", "le", "les"],
      answer: "lo",
      explanation: "Lo for el jamón."
    },
    {
      id: "es_d19_ex2",
      kind: "gap",
      prompt: "« ¿La cuenta? Diego ___ pide. »",
      answer: "la",
      explanation: "La cuenta → la."
    },
    {
      id: "es_d19_ex3",
      kind: "mcq",
      prompt: "I'm sorry:",
      options: ["lo siento", "pardon", "Entschuldigung", "je suis désolé"],
      answer: "lo siento",
      explanation: "Fixed lo."
    },
    {
      id: "es_d19_ex4",
      kind: "translate",
      prompt: "Say 'I don't have it.' (masculine)",
      answer: "No lo tengo.",
      accept: ["No lo tengo"],
      explanation: "No + lo + verb."
    },
    {
      id: "es_d19_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "¿Lo tiene Tomás?",
      answer: "Does Tomás have it?",
      options: ["Does Tomás have it?", "Where is Tomás?", "How much is it?", "I like ham."],
      explanation: "Object + tener."
    },
    {
      id: "es_d19_ex6",
      kind: "tiles",
      prompt: "Build: 'I want them' (the tickets, feminine plural)",
      options: ["Las", "quiero"],
      answer: "Las quiero",
      explanation: "Las + verb."
    },
    {
      id: "es_d19_ex7",
      kind: "mcq",
      prompt: "I tell Pepa:",
      options: ["le digo a Pepa", "lo digo a Pepa (wrong le/lo)", "je dis", "ich sage"],
      answer: "le digo a Pepa",
      explanation: "Indirect le."
    },
    {
      id: "es_d19_ex8",
      kind: "gap",
      prompt: "« El aceite, ___ compro. »",
      answer: "lo",
      explanation: "Lo compro."
    }
    ],
    useItPrompt: "Replace tapas, bills, and tickets with lo/la/los/las.",
    domains: ["restaurant", "leisure"],
    skills: ["food", "smalltalk"]
  },
  {
    id: "es_d20_invitaciones",
    day: 20,
    week: 3,
    title: "Invitaciones",
    subtitle: "Cine, fútbol, intercambio — getting asked out",
    explanation: [
      "¿Quieres ir al cine? ¿Te apetece un partido? With usted: ¿Quiere venir?",
      "Lucía invites to the cine. Rafa to fútbol sala. Accept: Vale, claro. Decline: Hoy no puedo, otra vez.",
      "Pending invite unlocks the outing place, like French friend gates."
    ],
    keyPoints: [
      { native: "¿Quieres ir a…?", en: "Do you want to go to…?" },
      { native: "¿Te apetece…?", en: "Do you fancy…?" },
      { native: "vale / claro", en: "ok / of course" },
      { native: "hoy no puedo", en: "I can't today" },
      { native: "otra vez", en: "another time" }
    ],
    examples: [
      { native: "¿Quieres ir al cine esta noche?", en: "Do you want to go to the cinema tonight?" },
      { native: "¿Te apetece jugar al fútbol?", en: "Do you fancy playing football?" },
      { native: "Vale, claro.", en: "OK, of course." },
      { native: "Hoy no puedo, otra vez.", en: "I can't today, another time." }
    ],
    exercises: [
    {
      id: "es_d20_ex1",
      kind: "mcq",
      prompt: "Tú invite to the cinema:",
      options: ["¿Quieres ir al cine?", "¿Quiere ir al cine?", "Willst du ins Kino?", "Tu viens au ciné?"],
      answer: "¿Quieres ir al cine?",
      explanation: "Quieres + ir a."
    },
    {
      id: "es_d20_ex2",
      kind: "gap",
      prompt: "« ¿Te ___ un partido? »",
      answer: "apetece",
      explanation: "¿Te apetece…?"
    },
    {
      id: "es_d20_ex3",
      kind: "mcq",
      prompt: "Accept:",
      options: ["Vale, claro.", "Nein danke.", "Non merci.", "Sie"],
      answer: "Vale, claro.",
      explanation: "Everyday yes."
    },
    {
      id: "es_d20_ex4",
      kind: "translate",
      prompt: "Say 'I can't today, another time.'",
      answer: "Hoy no puedo, otra vez.",
      accept: ["Hoy no puedo, otra vez"],
      explanation: "Soft decline."
    },
    {
      id: "es_d20_ex5",
      kind: "mcq",
      prompt: "What does Rafa ask?",
      audioNative: "¿Te apetece jugar al fútbol?",
      answer: "Do you fancy playing football?",
      options: ["Do you fancy playing football?", "Where is the pitch?", "What time is it?", "Are you tired?"],
      explanation: "Sport invite."
    },
    {
      id: "es_d20_ex6",
      kind: "tiles",
      prompt: "Build: 'Do you want to go to the cinema?'",
      options: ["¿Quieres", "ir", "al", "cine?"],
      answer: "¿Quieres ir al cine?",
      explanation: "Tú invite."
    },
    {
      id: "es_d20_ex7",
      kind: "mcq",
      prompt: "Usted invite 'would you like to come?':",
      options: ["¿Quiere venir?", "¿Quieres venir?", "Möchten Sie?", "Vous venez?"],
      answer: "¿Quiere venir?",
      explanation: "Quiere for usted."
    },
    {
      id: "es_d20_ex8",
      kind: "gap",
      prompt: "« Vale, ___. » (of course)",
      answer: "claro",
      explanation: "Claro."
    }
    ],
    useItPrompt: "Accept or delay cine and fútbol invites in tú, and note usted if Pilar asks.",
    domains: ["leisure", "self"],
    skills: ["smalltalk", "manners"]
  },
  {
    id: "es_d21_week3",
    day: 21,
    week: 3,
    title: "Cierre de la semana tres",
    subtitle: "Past, family, invites",
    explanation: [
      "You should tell ayer stories, name family, use lo/la, and answer an invite.",
      "Jorge, cine, fútbol. Still usted with the host.",
      "Week paper after vocab."
    ],
    keyPoints: [
      { native: "ayer fui…", en: "yesterday I went" },
      { native: "su sobrino", en: "her nephew" },
      { native: "lo pido", en: "I'll order it" },
      { native: "¿quieres ir…?", en: "do you want to go…?" },
      { native: "hoy no puedo", en: "I can't today" }
    ],
    examples: [
      { native: "Ayer fui al cine.", en: "Yesterday I went to the cinema." },
      { native: "Jorge es su sobrino.", en: "Jorge is her nephew." },
      { native: "El jamón, lo pido yo.", en: "I'll order the ham." },
      { native: "Vale, vamos al fútbol.", en: "OK, let's go to football." }
    ],
    exercises: [
    {
      id: "es_d21_ex1",
      kind: "mcq",
      prompt: "Yesterday I went:",
      options: ["fui", "voy", "iba", "ging"],
      answer: "fui",
      explanation: "Pretérito."
    },
    {
      id: "es_d21_ex2",
      kind: "gap",
      prompt: "« Jorge es ___ sobrino. »",
      answer: "su",
      explanation: "Su."
    },
    {
      id: "es_d21_ex3",
      kind: "mcq",
      prompt: "I'll order it (el jamón):",
      options: ["lo pido", "la pido", "le pido", "je commande"],
      answer: "lo pido",
      explanation: "Lo."
    },
    {
      id: "es_d21_ex4",
      kind: "translate",
      prompt: "Say 'Do you want to go to the cinema?'",
      answer: "¿Quieres ir al cine?",
      accept: ["Quieres ir al cine?"],
      explanation: "Tú invite."
    },
    {
      id: "es_d21_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Hoy no puedo, otra vez.",
      answer: "I can't today, another time.",
      options: ["I can't today, another time.", "Yes of course.", "The bill please.", "I'm from Seville."],
      explanation: "Decline."
    },
    {
      id: "es_d21_ex6",
      kind: "tiles",
      prompt: "Build: 'Yesterday I went to the park.'",
      options: ["Ayer", "fui", "al", "parque"],
      answer: "Ayer fui al parque",
      explanation: "Fui al."
    },
    {
      id: "es_d21_ex7",
      kind: "mcq",
      prompt: "Nephew:",
      options: ["sobrino", "niece", "Neffe", "neveu"],
      answer: "sobrino",
      explanation: "Family."
    },
    {
      id: "es_d21_ex8",
      kind: "gap",
      prompt: "« Me ___ a las ocho. » (levantarse)",
      answer: "levanto",
      explanation: "Routine recap."
    }
    ],
    useItPrompt: "Recap pretérito, family, objects, invites.",
    domains: ["leisure", "home"],
    skills: ["intro", "smalltalk"]
  },
  {
    id: "es_d22_salud",
    day: 22,
    week: 4,
    title: "La salud y la farmacia",
    subtitle: "Symptoms for Inés, not a shopping list",
    explanation: [
      "Me duele la cabeza / la garganta. Tengo tos, tengo fiebre. Inés asks ¿Qué le duele?",
      "The green cross. Receta if she needs a prescription. Jarabe, pastillas, tila.",
      "Doña Carmen sick: she wants the farmacia, not the supermercado."
    ],
    keyPoints: [
      { native: "me duele / le duele", en: "it hurts me / it hurts you-usted" },
      { native: "tengo tos / fiebre / frío", en: "I have a cough / fever / a chill" },
      { native: "la receta", en: "the prescription" },
      { native: "el jarabe / las pastillas", en: "syrup / tablets" },
      { native: "¿Qué le duele?", en: "What hurts?" }
    ],
    examples: [
      { native: "Me duele la garganta.", en: "My throat hurts." },
      { native: "Tengo tos desde anoche.", en: "I've had a cough since last night." },
      { native: "¿Tiene jarabe para la tos?", en: "Do you have cough syrup?" },
      { native: "Necesito una receta.", en: "I need a prescription." }
    ],
    exercises: [
    {
      id: "es_d22_ex1",
      kind: "mcq",
      prompt: "My throat hurts:",
      options: ["Me duele la garganta.", "Tengo garganta.", "Der Hals tut weh.", "J'ai mal à la gorge."],
      answer: "Me duele la garganta.",
      explanation: "Doler like gustar."
    },
    {
      id: "es_d22_ex2",
      kind: "gap",
      prompt: "« ¿Qué le ___? »",
      answer: "duele",
      explanation: "¿Qué le duele?"
    },
    {
      id: "es_d22_ex3",
      kind: "mcq",
      prompt: "Cough syrup:",
      options: ["jarabe para la tos", "Hustensaft", "sirop", "aceite de oliva"],
      answer: "jarabe para la tos",
      explanation: "Pharmacy Spanish."
    },
    {
      id: "es_d22_ex4",
      kind: "translate",
      prompt: "Say 'I have a fever.'",
      answer: "Tengo fiebre.",
      accept: ["Tengo fiebre"],
      explanation: "Tener + symptom."
    },
    {
      id: "es_d22_ex5",
      kind: "mcq",
      prompt: "What does Inés ask?",
      audioNative: "¿Tiene receta?",
      answer: "Do you have a prescription?",
      options: ["Do you have a prescription?", "How much is it?", "Where is the café?", "Do you like tapas?"],
      explanation: "Pharmacist gate."
    },
    {
      id: "es_d22_ex6",
      kind: "tiles",
      prompt: "Build: 'I have a cough.'",
      options: ["Tengo", "tos"],
      answer: "Tengo tos",
      explanation: "Tener."
    },
    {
      id: "es_d22_ex7",
      kind: "mcq",
      prompt: "Linden tea for a mild cold:",
      options: ["tila", "Kamillentee", "tisane au thym", "gazpacho"],
      answer: "tila",
      explanation: "Local herbal."
    },
    {
      id: "es_d22_ex8",
      kind: "gap",
      prompt: "« Me duele la ___. » (head)",
      answer: "cabeza",
      explanation: "Cabeza."
    }
    ],
    useItPrompt: "Tell Inés what hurts. Bring receta if she asks. Buy jarabe for Doña Carmen.",
    domains: ["health"],
    skills: ["health", "manners"]
  },
  {
    id: "es_d23_opiniones",
    day: 23,
    week: 4,
    title: "Opiniones",
    subtitle: "Me parece, creo que — after the cine and the mesón",
    explanation: [
      "Me parece bien / mal / raro. Creo que… Es un poco… The film, the gazpacho, Jorge's football talk.",
      "No estoy de acuerdo, said softly. ¿Qué te parece?",
      "Elena at the mesón will not want a lecture; one opinion is enough."
    ],
    keyPoints: [
      { native: "me parece…", en: "it seems to me…" },
      { native: "creo que…", en: "I think that…" },
      { native: "¿Qué te parece?", en: "What do you think?" },
      { native: "estoy de acuerdo", en: "I agree" },
      { native: "es un poco…", en: "it's a bit…" }
    ],
    examples: [
      { native: "Me parece bien el gazpacho.", en: "I think the gazpacho is good." },
      { native: "Creo que la película es larga.", en: "I think the film is long." },
      { native: "¿Qué te parece Carmona?", en: "What do you think of Carmona?" },
      { native: "Estoy de acuerdo.", en: "I agree." }
    ],
    exercises: [
    {
      id: "es_d23_ex1",
      kind: "mcq",
      prompt: "I think (it seems to me):",
      options: ["me parece", "ich denke", "je pense", "me gusto"],
      answer: "me parece",
      explanation: "Opinion chunk."
    },
    {
      id: "es_d23_ex2",
      kind: "gap",
      prompt: "« ___ que es tarde. »",
      answer: "Creo",
      explanation: "Creo que."
    },
    {
      id: "es_d23_ex3",
      kind: "mcq",
      prompt: "What do you think? (tú):",
      options: ["¿Qué te parece?", "¿Qué le parece?", "Was denkst du?", "Tu penses?"],
      answer: "¿Qué te parece?",
      explanation: "Te with friends."
    },
    {
      id: "es_d23_ex4",
      kind: "translate",
      prompt: "Say 'I agree.'",
      answer: "Estoy de acuerdo.",
      accept: ["Estoy de acuerdo"],
      explanation: "Estar de acuerdo."
    },
    {
      id: "es_d23_ex5",
      kind: "mcq",
      prompt: "What does Lucía ask?",
      audioNative: "¿Qué te parece la película?",
      answer: "What do you think of the film?",
      options: ["What do you think of the film?", "Where is the cinema?", "How much?", "Are you tired?"],
      explanation: "After the cine."
    },
    {
      id: "es_d23_ex6",
      kind: "tiles",
      prompt: "Build: 'I think that it's late.'",
      options: ["Creo", "que", "es", "tarde"],
      answer: "Creo que es tarde",
      explanation: "Creo que."
    },
    {
      id: "es_d23_ex7",
      kind: "mcq",
      prompt: "Usted 'what do you think?':",
      options: ["¿Qué le parece?", "¿Qué te parece?", "Was meinen Sie?", "Vous pensez?"],
      answer: "¿Qué le parece?",
      explanation: "Le with usted."
    },
    {
      id: "es_d23_ex8",
      kind: "gap",
      prompt: "« Me parece ___. » (good)",
      answer: "bien",
      explanation: "Me parece bien."
    }
    ],
    useItPrompt: "Give one opinion after the cine or the mesón. Me parece / creo que.",
    domains: ["leisure", "restaurant"],
    skills: ["smalltalk", "manners"]
  },
  {
    id: "es_d24_futuro",
    day: 24,
    week: 4,
    title: "Ir a e intenciones",
    subtitle: "Tomorrow, the Rhine is not your problem — Sevilla might be",
    explanation: [
      "Voy a volver. Vamos a despedirnos. ¿Va a quedarse otra semana?",
      "Jorge: Voy a volver a Sevilla. You: Voy a escribir.",
      "Still ir a, not a full morphological future. Enough for plans."
    ],
    keyPoints: [
      { native: "voy a volver", en: "I'm going to come back" },
      { native: "vamos a despedirnos", en: "we're going to say goodbye" },
      { native: "¿Va a quedarse?", en: "Are you going to stay?" },
      { native: "mañana / la semana que viene", en: "tomorrow / next week" },
      { native: "otra vez", en: "again" }
    ],
    examples: [
      { native: "Mañana voy a ir al mercado.", en: "Tomorrow I'm going to the market." },
      { native: "Jorge va a volver a Sevilla.", en: "Jorge is going back to Seville." },
      { native: "¿Va a quedarse otra semana?", en: "Are you going to stay another week?" },
      { native: "Voy a escribirle.", en: "I'm going to write to her." }
    ],
    exercises: [
    {
      id: "es_d24_ex1",
      kind: "mcq",
      prompt: "I'm going to come back:",
      options: ["Voy a volver", "Je vais revenir", "Ich komme wieder", "Vuelvo a ayer"],
      answer: "Voy a volver",
      explanation: "Ir a."
    },
    {
      id: "es_d24_ex2",
      kind: "gap",
      prompt: "« Jorge va ___ volver a Sevilla. »",
      answer: "a",
      explanation: "Va a."
    },
    {
      id: "es_d24_ex3",
      kind: "mcq",
      prompt: "Next week:",
      options: ["la semana que viene", "nächste Woche", "la semaine prochaine", "ayer"],
      answer: "la semana que viene",
      explanation: "Time chunk."
    },
    {
      id: "es_d24_ex4",
      kind: "translate",
      prompt: "Say 'Tomorrow I'm going to the market.'",
      answer: "Mañana voy a ir al mercado.",
      accept: ["Manana voy a ir al mercado."],
      explanation: "Mañana + voy a ir."
    },
    {
      id: "es_d24_ex5",
      kind: "mcq",
      prompt: "What does she ask?",
      audioNative: "¿Va a quedarse otra semana?",
      answer: "Are you going to stay another week?",
      options: ["Are you going to stay another week?", "Do you like gazpacho?", "What hurts?", "What time is it?"],
      explanation: "Host plans."
    },
    {
      id: "es_d24_ex6",
      kind: "tiles",
      prompt: "Build: 'I'm going to write to her.'",
      options: ["Voy", "a", "escribirle"],
      answer: "Voy a escribirle",
      explanation: "Indirect le attached."
    },
    {
      id: "es_d24_ex7",
      kind: "mcq",
      prompt: "We're going to say goodbye:",
      options: ["vamos a despedirnos", "wir sagen tschüss", "on se dit au revoir", "adios now"],
      answer: "vamos a despedirnos",
      explanation: "Reflexive infinitive."
    },
    {
      id: "es_d24_ex8",
      kind: "gap",
      prompt: "« ___ voy al café. » (tomorrow)",
      answer: "Mañana",
      explanation: "Mañana."
    }
    ],
    useItPrompt: "Talk about tomorrow and next week with voy a, including Jorge's return to Sevilla.",
    domains: ["self", "town"],
    skills: ["intro", "smalltalk"]
  },
  {
    id: "es_d25_ayudar",
    day: 25,
    week: 4,
    title: "Ayudar en casa",
    subtitle: "When Doña Carmen is ill: pharmacy, water, quiet",
    explanation: [
      "¿Le puedo ayudar? Traigo el jarabe. ¿Quiere agua? No hace falta hablar mucho.",
      "Usted stays. You go to Inés, buy what she named, come back.",
      "This is the sick event, not a French cold-in-Dijon copy: tila, jarabe, patio quiet."
    ],
    keyPoints: [
      { native: "¿Le puedo ayudar?", en: "Can I help you?" },
      { native: "traigo / traiga", en: "I bring / bring (usted command-ish)" },
      { native: "¿Quiere agua?", en: "Would you like water?" },
      { native: "quédese en cama", en: "stay in bed" },
      { native: "en seguida", en: "right away" }
    ],
    examples: [
      { native: "¿Le puedo ayudar, Doña Carmen?", en: "Can I help you, Doña Carmen?" },
      { native: "Traigo el jarabe de la farmacia.", en: "I'll bring the syrup from the pharmacy." },
      { native: "¿Quiere un vaso de agua?", en: "Would you like a glass of water?" },
      { native: "Quédese en cama, por favor.", en: "Please stay in bed." }
    ],
    exercises: [
    {
      id: "es_d25_ex1",
      kind: "mcq",
      prompt: "Can I help you (usted)?",
      options: ["¿Le puedo ayudar?", "Kann ich helfen?", "Je peux aider?", "¿Te ayudo? only"],
      answer: "¿Le puedo ayudar?",
      explanation: "Le + puedo."
    },
    {
      id: "es_d25_ex2",
      kind: "gap",
      prompt: "« ___ el jarabe. » (I bring)",
      answer: "Traigo",
      explanation: "Traigo."
    },
    {
      id: "es_d25_ex3",
      kind: "mcq",
      prompt: "Stay in bed (usted):",
      options: ["Quédese en cama", "Restez au lit", "Bleiben Sie im Bett", "Acuéstate"],
      answer: "Quédese en cama",
      explanation: "Usted command."
    },
    {
      id: "es_d25_ex4",
      kind: "translate",
      prompt: "Say 'Would you like a glass of water?'",
      answer: "¿Quiere un vaso de agua?",
      accept: ["Quiere un vaso de agua?"],
      explanation: "Quiere + vaso."
    },
    {
      id: "es_d25_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Ve a la farmacia, por favor.",
      answer: "Go to the pharmacy, please.",
      options: ["Go to the pharmacy, please.", "Go to the supermarket.", "Go to the cinema.", "Stay at the café."],
      explanation: "Errand."
    },
    {
      id: "es_d25_ex6",
      kind: "tiles",
      prompt: "Build: 'I'll bring the syrup.'",
      options: ["Traigo", "el", "jarabe"],
      answer: "Traigo el jarabe",
      explanation: "Traer."
    },
    {
      id: "es_d25_ex7",
      kind: "mcq",
      prompt: "Right away:",
      options: ["en seguida", "sofort", "tout de suite", "luego maybe"],
      answer: "en seguida",
      explanation: "Urgency."
    },
    {
      id: "es_d25_ex8",
      kind: "gap",
      prompt: "« ¿Quiere ___? » (water)",
      answer: "agua",
      explanation: "Agua."
    }
    ],
    useItPrompt: "Help without fuss: farmacia, jarabe, agua, quédese en cama.",
    domains: ["health", "home"],
    skills: ["health", "manners"]
  },
  {
    id: "es_d26_cocina",
    day: 26,
    week: 4,
    title: "La cocina",
    subtitle: "Tortilla, gazpacho, potaje — verbs at the board",
    explanation: [
      "Cortar, poner, añadir, remover. Ponga el pan en la tabla. Doña Carmen cooks with usted commands in the kitchen.",
      "Gazpacho stays cold. Tortilla cuajada. Potaje at midday.",
      "Name utensils: sartén, tabla, plato, cazuela."
    ],
    keyPoints: [
      { native: "corte / ponga / añada", en: "cut / put / add (usted)" },
      { native: "la sartén / la tabla / el plato", en: "pan / board / plate" },
      { native: "está listo / está rico", en: "it's ready / it's tasty" },
      { native: "a fuego lento", en: "on a slow flame" },
      { native: "frío, no caliente", en: "cold, not hot" }
    ],
    examples: [
      { native: "Ponga el pan en la tabla.", en: "Put the bread on the board." },
      { native: "No caliente el gazpacho.", en: "Don't heat the gazpacho." },
      { native: "La tortilla está lista.", en: "The omelette is ready." },
      { native: "Añada un chorrito de aceite.", en: "Add a splash of oil." }
    ],
    exercises: [
    {
      id: "es_d26_ex1",
      kind: "mcq",
      prompt: "Put the bread on the board:",
      options: ["Ponga el pan en la tabla.", "Mettez la baguette.", "Legen Sie das Brötchen.", "Put it anywhere."],
      answer: "Ponga el pan en la tabla.",
      explanation: "Usted command + local bread."
    },
    {
      id: "es_d26_ex2",
      kind: "gap",
      prompt: "« No ___ el gazpacho. » (calentar, usted)",
      answer: "caliente",
      explanation: "Don't heat it."
    },
    {
      id: "es_d26_ex3",
      kind: "mcq",
      prompt: "Slow flame:",
      options: ["a fuego lento", "à feu doux", "kleine Flamme", "microwave"],
      answer: "a fuego lento",
      explanation: "Potaje."
    },
    {
      id: "es_d26_ex4",
      kind: "translate",
      prompt: "Say 'The omelette is ready.'",
      answer: "La tortilla está lista.",
      accept: ["La tortilla esta lista."],
      explanation: "Estar listo."
    },
    {
      id: "es_d26_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Añada un chorrito de aceite.",
      answer: "Add a splash of oil.",
      options: ["Add a splash of oil.", "Add cream.", "Add sausage.", "Add Riesling."],
      explanation: "Oil at the end."
    },
    {
      id: "es_d26_ex6",
      kind: "tiles",
      prompt: "Build: 'Cut the tomatoes.' (usted)",
      options: ["Corte", "los", "tomates"],
      answer: "Corte los tomates",
      explanation: "Usted corte."
    },
    {
      id: "es_d26_ex7",
      kind: "mcq",
      prompt: "Frying pan:",
      options: ["la sartén", "die Pfanne", "la poêle", "el plato"],
      answer: "la sartén",
      explanation: "Utensil."
    },
    {
      id: "es_d26_ex8",
      kind: "gap",
      prompt: "« Está ___. » (tasty)",
      answer: "rico",
      explanation: "Está rico."
    }
    ],
    useItPrompt: "Follow usted kitchen instructions: ponga, corte, no caliente el gazpacho.",
    domains: ["home", "food"],
    skills: ["food", "manners"]
  },
  {
    id: "es_d27_despedida",
    day: 27,
    week: 4,
    title: "Despedidas",
    subtitle: "Leaving Carmona without a German handshake lecture",
    explanation: [
      "Hasta luego is everyday. Hasta pronto. Un abrazo in writing. Con permiso to leave the table.",
      "Doña Carmen may still use usted. Lucía: un beso, informal, don't force it.",
      "Gracias por todo is enough. Don't over-thank like a tourist script."
    ],
    keyPoints: [
      { native: "hasta luego / hasta pronto", en: "see you later / see you soon" },
      { native: "con permiso", en: "excuse me (leaving)" },
      { native: "gracias por todo", en: "thanks for everything" },
      { native: "un abrazo", en: "a hug, in letters" },
      { native: "que le vaya bien", en: "all the best (usted)" }
    ],
    examples: [
      { native: "Hasta luego, Pepa.", en: "See you later, Pepa." },
      { native: "Gracias por todo, Doña Carmen.", en: "Thanks for everything, Doña Carmen." },
      { native: "Con permiso.", en: "Excuse me (I need to leave)." },
      { native: "Que le vaya bien.", en: "All the best." }
    ],
    exercises: [
    {
      id: "es_d27_ex1",
      kind: "mcq",
      prompt: "Everyday goodbye:",
      options: ["Hasta luego", "Auf Wiedersehen", "Au revoir", "Bye now"],
      answer: "Hasta luego",
      explanation: "Not a final-sounding German goodbye."
    },
    {
      id: "es_d27_ex2",
      kind: "gap",
      prompt: "« Gracias por ___. »",
      answer: "todo",
      explanation: "Gracias por todo."
    },
    {
      id: "es_d27_ex3",
      kind: "mcq",
      prompt: "Leaving the table:",
      options: ["Con permiso", "Entschuldigung ich gehe", "Pardon je pars", "Ciao"],
      answer: "Con permiso",
      explanation: "Manners."
    },
    {
      id: "es_d27_ex4",
      kind: "translate",
      prompt: "Say 'All the best' to Doña Carmen.",
      answer: "Que le vaya bien.",
      accept: ["Que le vaya bien"],
      explanation: "Usted le."
    },
    {
      id: "es_d27_ex5",
      kind: "mcq",
      prompt: "What does she say?",
      audioNative: "Vuelva cuando quiera.",
      answer: "Come back whenever you like.",
      options: ["Come back whenever you like.", "Go to the pharmacy.", "The bill please.", "It's late."],
      explanation: "Host close."
    },
    {
      id: "es_d27_ex6",
      kind: "tiles",
      prompt: "Build: 'See you soon.'",
      options: ["Hasta", "pronto"],
      answer: "Hasta pronto",
      explanation: "Farewell."
    },
    {
      id: "es_d27_ex7",
      kind: "mcq",
      prompt: "In a note to the host:",
      options: ["un abrazo", "Liebe Grüße", "cordialement", "xoxo"],
      answer: "un abrazo",
      explanation: "Letter close."
    },
    {
      id: "es_d27_ex8",
      kind: "gap",
      prompt: "« Hasta ___. » (later)",
      answer: "luego",
      explanation: "Hasta luego."
    }
    ],
    useItPrompt: "Leave with hasta luego, gracias por todo, con permiso. Keep usted with the host.",
    domains: ["greetings", "self"],
    skills: ["manners", "intro"]
  },
  {
    id: "es_d28_week4",
    day: 28,
    week: 4,
    title: "Cierre: cuatro semanas en Carmona",
    subtitle: "Survival Spanish for café, tapas, house, pharmacy",
    explanation: [
      "Greet, order, shop, share tapas, cook, help when she is ill, say goodbye.",
      "Usted / tú still matters. Money in words. Gazpacho cold. Farmacia for medicine.",
      "Final paper after vocab."
    ],
    keyPoints: [
      { native: "quisiera… por favor", en: "I would like… please" },
      { native: "me duele…", en: "… hurts" },
      { native: "¿le puedo ayudar?", en: "can I help you?" },
      { native: "hasta luego", en: "see you later" },
      { native: "me gustan las tapas", en: "I like tapas" }
    ],
    examples: [
      { native: "Quisiera un café con leche y una tostada.", en: "I'd like a milky coffee and a toast." },
      { native: "Me duele la cabeza: voy a la farmacia.", en: "My head hurts: I'm going to the pharmacy." },
      { native: "¿Le puedo ayudar?", en: "Can I help you?" },
      { native: "Gracias por todo. Hasta luego.", en: "Thanks for everything. See you later." }
    ],
    exercises: [
    {
      id: "es_d28_ex1",
      kind: "mcq",
      prompt: "Order at Café Central:",
      options: ["Quisiera un café con leche, por favor.", "Ich möchte ein Brötchen.", "Je voudrais une baguette.", "A pint please."],
      answer: "Quisiera un café con leche, por favor.",
      explanation: "Local breakfast."
    },
    {
      id: "es_d28_ex2",
      kind: "gap",
      prompt: "« Me ___ la garganta. »",
      answer: "duele",
      explanation: "Doler."
    },
    {
      id: "es_d28_ex3",
      kind: "mcq",
      prompt: "Help the host:",
      options: ["¿Le puedo ayudar?", "Kann ich helfen?", "Je peux?", "¿Te ayudo? to Doña Carmen"],
      answer: "¿Le puedo ayudar?",
      explanation: "Usted."
    },
    {
      id: "es_d28_ex4",
      kind: "translate",
      prompt: "Say 'Thanks for everything.'",
      answer: "Gracias por todo.",
      accept: ["Gracias por todo"],
      explanation: "Por todo."
    },
    {
      id: "es_d28_ex5",
      kind: "mcq",
      prompt: "What does Pepa say?",
      audioNative: "¿Otra tostada?",
      answer: "Another toast?",
      options: ["Another toast?", "Another baguette?", "Another Brötchen?", "The pharmacy is closed."],
      explanation: "Café Central."
    },
    {
      id: "es_d28_ex6",
      kind: "tiles",
      prompt: "Build: 'I like tapas.'",
      options: ["Me", "gustan", "las", "tapas"],
      answer: "Me gustan las tapas",
      explanation: "Gustar recap."
    },
    {
      id: "es_d28_ex7",
      kind: "mcq",
      prompt: "Medicine shop:",
      options: ["la farmacia", "die Apotheke", "la pharmacie", "el ultramarinos"],
      answer: "la farmacia",
      explanation: "Green cross."
    },
    {
      id: "es_d28_ex8",
      kind: "gap",
      prompt: "« Hasta ___. »",
      answer: "luego",
      explanation: "Close."
    }
    ],
    useItPrompt: "Use the month: café, ultramarinos, tapas, cocina, farmacia, despedida.",
    domains: ["greetings", "cafe", "food", "health"],
    skills: ["intro", "food", "health", "manners"]
  }
];
