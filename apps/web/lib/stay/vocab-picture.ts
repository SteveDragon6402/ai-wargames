import type { StayVocabItem } from "./types";

/** Unique painted picture slug per stay vocab item. Same meaning shares one image. */
export const VOCAB_PICTURE_SLUG_BY_ID: Record<string, string> = {
  "es_1_greetings_1": "hello", // hola — hello
  "es_1_greetings_2": "good-morning", // buenos días — good morning
  "es_1_greetings_3": "thank-you", // gracias — thank you
  "es_1_greetings_4": "please", // por favor — please
  "es_1_greetings_5": "you-formal", // usted — you (formal)
  "es_1_greetings_6": "my-name-is", // me llamo — my name is
  "es_1_greetings_7": "nice-to-meet-you", // encantado — nice to meet you (m)
  "es_1_greetings_8": "guest", // huésped — guest
  "es_1_greetings_9": "square", // plaza — square
  "es_1_greetings_10": "cafe-coffee", // café — café / coffee
  "es_2_town_1": "where", // dónde — where
  "es_2_town_2": "is-location", // está — is (location)
  "es_2_town_3": "street", // calle — street
  "es_2_town_4": "house", // casa — house
  "es_2_town_5": "orange-tree", // naranjo — orange tree
  "es_2_town_6": "left", // izquierda — left
  "es_2_town_7": "right", // derecha — right
  "es_2_town_8": "here", // aquí — here
  "es_2_town_9": "there", // allí — there
  "es_2_town_10": "town", // pueblo — town
  "es_2_town_11": "map", // mapa — map
  "es_3_cafe_1": "milky-coffee", // café con leche — milky coffee
  "es_3_cafe_2": "espresso", // café solo — espresso
  "es_3_cafe_3": "toast", // tostada — toast
  "es_3_cafe_4": "juice", // zumo — juice
  "es_3_cafe_5": "churro", // churro — churro
  "es_3_cafe_6": "how-much", // cuánto — how much
  "es_3_cafe_7": "euro", // euro — euro
  "es_3_cafe_8": "sugar", // azúcar — sugar
  "es_3_cafe_9": "napkin", // servilleta — napkin
  "es_3_cafe_10": "bar", // barra — bar / counter
  "es_3_cafe_11": "bill", // cuenta — bill
  "es_4_restaurant_1": "small-plate", // tapa — small plate
  "es_4_restaurant_2": "sharing-plate", // ración — sharing plate
  "es_4_restaurant_3": "small-beer", // caña — small beer
  "es_4_restaurant_4": "olive", // aceituna — olive
  "es_4_restaurant_5": "cured-ham", // jamón — cured ham
  "es_4_restaurant_6": "to-order", // pedir — to order
  "es_4_restaurant_7": "to-drink", // tomar — to have / drink
  "es_4_restaurant_8": "waiter", // camarero — waiter
  "es_4_restaurant_9": "table", // mesa — table
  "es_4_restaurant_10": "spicy", // picante — spicy
  "es_5_food_1": "olive-oil", // aceite — olive oil
  "es_5_food_2": "tomato", // tomate — tomato
  "es_5_food_3": "chickpea", // garbanzo — chickpea
  "es_5_food_4": "egg", // huevo — egg
  "es_5_food_5": "bread", // pan — bread
  "es_5_food_6": "there-is", // hay — there is
  "es_5_food_7": "bag", // bolsa — bag
  "es_5_food_8": "list", // lista — list
  "es_5_food_9": "shop", // tienda — shop
  "es_5_food_10": "cured-sausage", // embutido — cured sausage
  "es_5_food_11": "weight", // peso — weight
  "es_6_leisure_1": "park", // parque — park
  "es_6_leisure_2": "fortress", // Alcázar — fortress
  "es_6_leisure_3": "stroll", // paseo — stroll
  "es_6_leisure_4": "to-go", // ir — to go
  "es_6_leisure_5": "let-s-go-we-go", // vamos — let's go / we go
  "es_6_leisure_6": "bench", // banco — bench
  "es_6_leisure_7": "shade", // sombra — shade
  "es_6_leisure_8": "heat", // calor — heat
  "es_6_leisure_9": "fountain", // fuente — fountain
  "es_6_leisure_10": "path", // camino — path
  "es_6_leisure_11": "town-wall", // muralla — town wall
  "es_7_self_1": "you-familiar", // tú — you (familiar)
  "es_7_self_2": "to-speak", // hablar — to speak
  "es_7_self_3": "spanish", // español — Spanish
  "es_7_self_4": "a-little", // poco — a little
  "es_7_self_5": "also", // también — also
  "es_7_self_6": "sorry", // perdón — sorry
  "es_7_self_7": "good-afternoon", // buenas tardes — good afternoon
  "es_7_self_8": "see-you-later", // hasta luego — see you later
  "es_7_self_9": "well", // bien — well
  "es_7_self_10": "name", // nombre — name
  "es_7_self_11": "from", // de — from / of
  "es_8_restaurant_1": "to-nibble", // para picar — to nibble
  "es_8_restaurant_2": "red-wine-spritzer", // tinto de verano — red wine spritzer
  "es_8_restaurant_3": "prawns", // gambas — prawns
  "es_8_restaurant_4": "potato-salad", // ensaladilla — potato salad
  "es_8_restaurant_5": "to-share", // compartir — to share
  "es_8_restaurant_6": "bar", // barra — bar
  "es_8_restaurant_7": "bill", // cuenta — bill
  "es_8_restaurant_8": "tip", // propina — tip
  "es_8_restaurant_9": "salt", // sal — salt
  "es_8_restaurant_10": "bread-with-tomato", // pan con tomate — bread with tomato
  "es_8_restaurant_11": "with-garlic", // al ajillo — with garlic
  "es_9_cafe_1": "to-be-pleasing", // gustar — to be pleasing
  "es_9_cafe_2": "to-love-things", // encantar — to love (things)
  "es_9_cafe_3": "anise-liqueur", // anís — anise liqueur
  "es_9_cafe_4": "sponge-bun", // magdalena — sponge bun
  "es_9_cafe_5": "bitter", // amargo — bitter
  "es_9_cafe_6": "sweet", // dulce — sweet
  "es_9_cafe_7": "another", // otro — another
  "es_9_cafe_8": "same", // igual — the same
  "es_9_cafe_9": "better", // mejor — better
  "es_9_cafe_10": "worse", // peor — worse
  "es_9_cafe_11": "nothing", // nada — nothing
  "es_10_home_1": "afternoon-rest", // siesta — afternoon rest
  "es_10_home_2": "late-snack", // merienda — late snack
  "es_10_home_3": "fridge", // nevera — fridge
  "es_10_home_4": "later", // luego — later
  "es_10_home_5": "to-sleep", // dormir — to sleep
  "es_10_home_6": "plan", // plan — plan
  "es_10_home_7": "to-open", // abrir — to open
  "es_10_home_8": "to-close", // cerrar — to close
  "es_10_home_9": "to-reopen", // reabrir — to reopen
  "es_10_home_10": "afternoon-late", // tarde — afternoon / late
  "es_10_home_11": "early", // temprano — early
  "es_11_leisure_1": "hour", // hora — hour
  "es_11_leisure_2": "half-past", // y media — half past
  "es_11_leisure_3": "quarter", // cuarto — quarter
  "es_11_leisure_4": "lunch", // comida — midday meal
  "es_11_leisure_5": "supper", // cena — supper
  "es_11_leisure_6": "cinema", // cine — cinema
  "es_11_leisure_7": "ticket", // entrada — ticket
  "es_11_leisure_8": "it-starts", // empieza — it starts
  "es_11_leisure_9": "clock", // reloj — clock
  "es_11_leisure_10": "minute", // minuto — minute
  "es_11_leisure_11": "now", // ahora — now
  "es_12_home_1": "cold", // frío — cold
  "es_12_home_2": "hot", // caliente — hot
  "es_12_home_3": "tired", // cansado — tired
  "es_12_home_4": "tasty", // rico — tasty / rich
  "es_12_home_5": "closed", // cerrado — closed
  "es_12_home_6": "open", // abierto — open
  "es_12_home_7": "origin", // origen — origin
  "es_12_home_8": "andalusia", // Andalucía — Andalusia
  "es_12_home_9": "boring", // aburrido — boring / bored
  "es_12_home_10": "glad", // contento — glad
  "es_12_home_11": "ready", // listo — ready
  "es_13_food_1": "more", // más — more
  "es_13_food_2": "less", // menos — less
  "es_13_food_3": "cheap", // barato — cheap
  "es_13_food_4": "expensive", // caro — expensive
  "es_13_food_5": "spicy", // picante — spicy
  "es_13_food_6": "big", // grande — big
  "es_13_food_7": "small", // pequeño — small
  "es_13_food_8": "better", // mejor — better
  "es_13_food_9": "than", // que — than
  "es_13_food_10": "same", // como — as
  "es_13_food_11": "same", // igual de — just as
  "es_14_restaurant_1": "waiter", // camarero — waiter
  "es_14_restaurant_2": "plate", // ración — plate
  "es_14_restaurant_3": "bill", // cuenta — bill
  "es_14_restaurant_4": "tip", // propina — tip
  "es_14_restaurant_5": "table", // mesa — table
  "es_14_restaurant_6": "to-book", // reservar — to book
  "es_14_restaurant_7": "full", // lleno — full
  "es_14_restaurant_8": "to-wait", // esperar — to wait
  "es_14_restaurant_9": "fast", // rápido — fast
  "es_14_restaurant_10": "slowly", // despacio — slowly
  "es_14_restaurant_11": "another-dish", // otro plato — another dish
  "es_15_leisure_1": "yesterday", // ayer — yesterday
  "es_15_leisure_2": "last-night", // anoche — last night
  "es_15_leisure_3": "i-went", // fui — I went
  "es_15_leisure_4": "i-saw", // vi — I saw
  "es_15_leisure_5": "film", // película — film
  "es_15_leisure_6": "match", // partido — match
  "es_15_leisure_7": "won", // ganamos — we won
  "es_15_leisure_8": "he-she-lost", // perdió — he-she lost
  "es_15_leisure_9": "after", // después — after
  "es_15_leisure_10": "before", // antes — before
  "es_15_leisure_11": "then", // entonces — then
  "es_16_home_1": "to-get-up", // levantarse — to get up
  "es_16_home_2": "to-shower", // ducharse — to shower
  "es_16_home_3": "to-go-to-bed", // acostarse — to go to bed
  "es_16_home_4": "to-get-dressed", // vestirse — to get dressed
  "es_16_home_5": "tooth", // diente — tooth
  "es_16_home_6": "bed", // cama — bed
  "es_16_home_7": "bathroom", // baño — bathroom
  "es_16_home_8": "towel", // toalla — towel
  "es_16_home_9": "soap", // jabón — soap
  "es_16_home_10": "morning-tomorrow", // mañana — morning / tomorrow
  "es_16_home_11": "night", // noche — night
  "es_17_town_1": "for-in-order-to", // para — for / in order to
  "es_17_town_2": "for-through-because-of", // por — for / through / because of
  "es_17_town_3": "gift", // regalo — gift
  "es_17_town_4": "stroll", // pasear — to stroll
  "es_17_town_5": "to-learn", // aprender — to learn
  "es_17_town_6": "reason", // motivo — reason
  "es_17_town_7": "work", // trabajo — work
  "es_17_town_8": "holiday", // vacaciones — holiday
  "es_17_town_9": "because", // porque — because
  "es_17_town_10": "thank-you", // gracias por — thanks for
  "es_17_town_11": "for-you-tu", // para ti — for you (tú)
  "es_18_self_1": "nephew", // sobrino — nephew
  "es_18_self_2": "family", // familia — family
  "es_18_self_3": "mother", // madre — mother
  "es_18_self_4": "father", // padre — father
  "es_18_self_5": "seville", // Sevilla — Seville
  "es_18_self_6": "lunch", // comer — to eat lunch
  "es_18_self_7": "to-visit", // visitar — to visit
  "es_18_self_8": "relative", // pariente — relative
  "es_18_self_9": "widow", // viuda — widow
  "es_18_self_10": "son", // hijo — son
  "es_18_self_11": "daughter", // hija — daughter
  "es_19_restaurant_1": "it-m", // lo — it (m)
  "es_19_restaurant_2": "it-f", // la — it (f)
  "es_19_restaurant_3": "them-m", // los — them (m)
  "es_19_restaurant_4": "them-f", // las — them (f)
  "es_19_restaurant_5": "i-m-sorry", // lo siento — I'm sorry
  "es_19_restaurant_6": "ticket", // entrada — ticket
  "es_19_restaurant_7": "to-order", // pedir — to order
  "es_19_restaurant_8": "to-bring", // traer — to bring
  "es_19_restaurant_9": "to-leave-let", // dejar — to leave / let
  "es_19_restaurant_10": "to-take", // coger — to take
  "es_19_restaurant_11": "to-pay", // pagar — to pay
  "es_20_leisure_1": "you-want-tu", // quieres — you want (tú)
  "es_20_leisure_2": "appeals", // apetece — appeals
  "es_20_leisure_3": "ok", // vale — ok
  "es_20_leisure_4": "of-course", // claro — of course
  "es_20_leisure_5": "football", // fútbol — football
  "es_20_leisure_6": "cinema", // cine — cinema
  "es_20_leisure_7": "to-invite", // invitar — to invite
  "es_20_leisure_8": "to-meet-up", // quedar — to meet up
  "es_20_leisure_9": "another-time", // otra vez — another time
  "es_20_leisure_10": "tonight", // esta noche — tonight
  "es_20_leisure_11": "match", // partido — match
  "es_21_self_1": "to-remember", // recuerdo — I remember
  "es_21_self_2": "to-forget", // olvidé — I forgot
  "es_21_self_3": "to-tell", // cuento — I tell
  "es_21_self_4": "question", // pregunta — question
  "es_21_self_5": "answer", // respuesta — answer
  "es_21_self_6": "truth", // verdad — truth
  "es_21_self_7": "lie", // mentira — lie
  "es_21_self_8": "always", // siempre — always
  "es_21_self_9": "never", // nunca — never
  "es_21_self_10": "sometimes", // a veces — sometimes
  "es_21_self_11": "still", // aún — still
  "es_22_health_1": "pharmacy", // farmacia — pharmacy
  "es_22_health_2": "it-hurts", // duele — it hurts
  "es_22_health_3": "cough", // tos — cough
  "es_22_health_4": "fever", // fiebre — fever
  "es_22_health_5": "throat", // garganta — throat
  "es_22_health_6": "syrup", // jarabe — syrup
  "es_22_health_7": "prescription", // receta — prescription
  "es_22_health_8": "tablet", // pastilla — tablet
  "es_22_health_9": "linden-tea", // tila — linden tea
  "es_22_health_10": "ill", // enfermo — ill
  "es_22_health_11": "doctor", // médico — doctor
  "es_23_leisure_1": "to-seem", // parecer — to seem
  "es_23_leisure_2": "to-believe", // creo — I believe
  "es_23_leisure_3": "agreement", // acuerdo — agreement
  "es_23_leisure_4": "film", // película — film
  "es_23_leisure_5": "opinion", // opinión — opinion
  "es_23_leisure_6": "odd", // raro — odd
  "es_23_leisure_7": "interesting", // interesante — interesting
  "es_23_leisure_8": "boring", // aburrido — boring
  "es_23_leisure_9": "better", // mejor — better
  "es_23_leisure_10": "worse", // peor — worse
  "es_23_leisure_11": "same", // igual — the same
  "es_24_self_1": "to-return", // volver — to return
  "es_24_self_2": "to-stay", // quedarse — to stay
  "es_24_self_3": "tomorrow", // mañana — tomorrow
  "es_24_self_4": "week", // semana — week
  "es_24_self_5": "to-write", // escribir — to write
  "es_24_self_6": "promise", // promesa — promise
  "es_24_self_7": "trip", // viaje — trip
  "es_24_self_8": "station", // estación — station
  "es_24_self_9": "suitcase", // maleta — suitcase
  "es_24_self_10": "ticket", // billete — ticket
  "es_24_self_11": "soon", // pronto — soon
  "es_25_health_1": "to-help", // ayudar — to help
  "es_25_health_2": "to-bring", // traer — to bring
  "es_25_health_3": "water", // agua — water
  "es_25_health_4": "bed", // cama — bed
  "es_25_health_5": "glass", // vaso — glass
  "es_25_health_6": "at-once", // en seguida — right away
  "es_25_health_7": "calm", // tranquilo — calm
  "es_25_health_8": "rest", // descanso — rest
  "es_25_health_9": "towel", // toalla — towel
  "es_25_health_10": "blanket", // manta — blanket
  "es_25_health_11": "silence", // silencio — silence
  "es_26_food_1": "frying-pan", // sartén — frying pan
  "es_26_food_2": "board", // tabla — board
  "es_26_food_3": "plate", // plato — plate
  "es_26_food_4": "to-cut", // cortar — to cut
  "es_26_food_5": "to-add", // añadir — to add
  "es_26_food_6": "splash", // chorrito — splash
  "es_26_food_7": "flame-heat", // fuego — flame / heat
  "es_26_food_8": "omelette", // tortilla — omelette
  "es_26_food_9": "cold-tomato-soup", // gazpacho — cold tomato soup
  "es_26_food_10": "stew", // potaje — stew
  "es_26_food_11": "set-omelette", // cuajada — set (omelette)
  "es_27_greetings_1": "see-you-later", // hasta pronto — see you soon
  "es_27_greetings_2": "excuse-me", // con permiso — excuse me (leaving)
  "es_27_greetings_3": "hug", // abrazo — hug
  "es_27_greetings_4": "kiss", // beso — kiss
  "es_27_greetings_5": "trip", // viaje — trip
  "es_27_greetings_6": "luck", // suerte — luck
  "es_27_greetings_7": "to-take-care", // cuidarse — to take care
  "es_27_greetings_8": "to-write-to-each-other", // escribirse — to write to each other
  "es_27_greetings_9": "keepsake-i-remember", // recuerdo — keepsake / I remember
  "es_27_greetings_10": "door", // puerta — door
  "es_27_greetings_11": "suitcase", // maleta — suitcase
  "es_28_greetings_1": "everything", // todo — everything
  "es_28_greetings_2": "always", // siempre — always
  "es_28_greetings_3": "never", // nunca — never
  "es_28_greetings_4": "another", // otra — another (f)
  "es_28_greetings_5": "same", // mismo — same
  "es_28_greetings_6": "last", // último — last
  "es_28_greetings_7": "first", // primero — first
  "es_28_greetings_8": "month", // mes — month
  "es_28_greetings_9": "stay", // estancia — stay
  "es_28_greetings_10": "town", // pueblo — town
  "es_28_greetings_11": "friend", // amigo — friend
  "de_1_greetings_1": "hello-rhine", // hallo — hello
  "de_1_greetings_2": "good-morning-rhine", // guten Morgen — good morning
  "de_1_greetings_3": "thank-you-rhine", // danke — thank you
  "de_1_greetings_4": "please-rhine", // bitte — please
  "de_1_greetings_5": "you-formal-rhine", // Sie — you (formal)
  "de_1_greetings_6": "to-be-called", // heißen — to be called
  "de_1_greetings_7": "nice-to-meet-you-rhine", // Freut mich — nice to meet you
  "de_1_greetings_8": "guest-rhine", // Gast — guest
  "de_1_greetings_9": "market", // Markt — market
  "de_1_greetings_10": "bakery-rhine", // Bäckerei — bakery
  "de_2_town_1": "where-rhine", // wo — where
  "de_2_town_2": "street-rhine", // Straße — street
  "de_2_town_3": "house-rhine", // Haus — house
  "de_2_town_4": "castle", // Burg — castle
  "de_2_town_5": "left-rhine", // links — left
  "de_2_town_6": "right-rhine", // rechts — right
  "de_2_town_7": "here-rhine", // hier — here
  "de_2_town_8": "there-rhine", // dort — there
  "de_2_town_9": "village-rhine", // Dorf — village
  "de_2_town_10": "map", // Karte — map
  "de_2_town_11": "square-rhine", // Platz — square / place
  "de_3_bakery_1": "roll", // Brötchen — roll
  "de_3_bakery_2": "pretzel-stick", // Laugenstange — pretzel stick
  "de_3_bakery_3": "milky-coffee", // Milchkaffee — milky coffee
  "de_3_bakery_4": "cake", // Kuchen — cake
  "de_3_bakery_5": "to-cost", // kosten — to cost
  "de_3_bakery_6": "euro", // Euro — euro
  "de_3_bakery_7": "bag", // Tüte — bag
  "de_3_bakery_8": "counter", // Theke — counter
  "de_3_bakery_9": "fresh", // frisch — fresh
  "de_3_bakery_10": "warm", // warm — warm
  "de_3_bakery_11": "piece", // Stück — piece
  "de_4_restaurant_1": "pilsner", // Pils — pilsner
  "de_4_restaurant_2": "apple-spritzer", // Apfelschorle — apple spritzer
  "de_4_restaurant_3": "schnitzel", // Schnitzel — schnitzel
  "de_4_restaurant_4": "menu", // Speisekarte — menu
  "de_4_restaurant_5": "to-drink", // trinken — to drink
  "de_4_restaurant_6": "to-eat", // essen — to eat
  "de_4_restaurant_7": "waiter", // Kellner — waiter
  "de_4_restaurant_8": "table", // Tisch — table
  "de_4_restaurant_9": "bill", // Rechnung — bill
  "de_4_restaurant_10": "to-order", // bestellen — to order
  "de_4_restaurant_11": "egg-noodles", // Spätzle — egg noodles
  "de_5_food_1": "butter", // Butter — butter
  "de_5_food_2": "sausage", // Wurst — sausage
  "de_5_food_3": "cheese", // Käse — cheese
  "de_5_food_4": "bread", // Brot — bread
  "de_5_food_5": "milk", // Milch — milk
  "de_5_food_6": "egg", // Ei — egg
  "de_5_food_7": "list", // Liste — list
  "de_5_food_8": "shop", // Laden — shop
  "de_5_food_9": "bag", // Tüte — bag
  "de_5_food_10": "cream", // Sahne — cream
  "de_5_food_11": "flour", // Mehl — flour
  "de_6_leisure_1": "park-rhine", // Park — park
  "de_6_leisure_2": "walk", // Spaziergang — walk
  "de_6_leisure_3": "to-go", // gehen — to go
  "de_6_leisure_4": "bench", // Bank — bench
  "de_6_leisure_5": "shade", // Schatten — shade
  "de_6_leisure_6": "rhine", // Rhein — Rhine
  "de_6_leisure_7": "path", // Weg — path
  "de_6_leisure_8": "steps", // Treppe — steps
  "de_6_leisure_9": "view", // Aussicht — view
  "de_6_leisure_10": "bridge", // Brücke — bridge
  "de_6_leisure_11": "boat", // Schiff — boat
  "de_7_self_1": "you-familiar-rhine", // du — you (familiar)
  "de_7_self_2": "to-speak", // sprechen — to speak
  "de_7_self_3": "german", // Deutsch — German
  "de_7_self_4": "a-little", // bisschen — a little
  "de_7_self_5": "also", // auch — also
  "de_7_self_6": "excuse-me", // Entschuldigung — excuse me
  "de_7_self_7": "good-afternoon", // Guten Tag — good day
  "de_7_self_8": "goodbye", // Auf Wiedersehen — goodbye
  "de_7_self_9": "name", // Name — name
  "de_7_self_10": "from", // aus — from
  "de_7_self_11": "bye", // Tschüss — bye
  "de_8_food_1": "cheese", // Käse — cheese
  "de_8_food_2": "counter", // Theke — counter
  "de_8_food_3": "seat", // Platz — seat
  "de_8_food_4": "to-understand", // verstehen — to understand
  "de_8_food_5": "to-put", // legen — to put
  "de_8_food_6": "bag", // Tüte — bag
  "de_8_food_7": "piece", // Stück — piece
  "de_8_food_8": "gram", // Gramm — gram
  "de_8_food_9": "to-cut", // schneiden — to cut
  "de_8_food_10": "to-wrap", // einpacken — to wrap
  "de_8_food_11": "to-pay", // zahlen — to pay
  "de_9_town_1": "to-shop", // einkaufen — to shop
  "de_9_town_2": "to-come-along", // mitkommen — to come along
  "de_9_town_3": "to-get-up", // aufstehen — to get up
  "de_9_town_4": "to-close", // zumachen — to close
  "de_9_town_5": "to-arrive", // ankommen — to arrive
  "de_9_town_6": "train", // Zug — train
  "de_9_town_7": "station", // Bahnhof — station
  "de_9_town_8": "bag", // Tüte — bag
  "de_9_town_9": "regulars-table", // Stammtisch — regulars' table
  "de_9_town_10": "with", // mit — along / with
  "de_9_town_11": "in-prefix-of-einkaufen", // ein — in (prefix of einkaufen)
  "de_10_food_1": "to-be-pleasing", // mögen — to like
  "de_10_food_2": "glad", // gern — gladly
  "de_10_food_3": "riesling", // Riesling — Riesling
  "de_10_food_4": "football", // Fußball — football
  "de_10_food_5": "cake", // Kuchen — cake
  "de_10_food_6": "fish", // Fisch — fish
  "de_10_food_7": "glass-of-wine", // Schoppen — glass of wine
  "de_10_food_8": "glad", // gerne — gladly
  "de_10_food_9": "not-so-much", // nicht so gern — not so much
  "de_10_food_10": "tasty", // lecker — tasty
  "de_10_food_11": "sweet", // süß — sweet
  "de_11_leisure_1": "clock", // Uhr — clock / o'clock
  "de_11_leisure_2": "half-to-the-next-hour", // halb — half (to the next hour)
  "de_11_leisure_3": "quarter", // Viertel — quarter
  "de_11_leisure_4": "lunch", // Mittagessen — lunch
  "de_11_leisure_5": "supper", // Abendbrot — supper
  "de_11_leisure_6": "cinema", // Kino — cinema
  "de_11_leisure_7": "start", // Anfang — start
  "de_11_leisure_8": "late", // spät — late
  "de_11_leisure_9": "early", // früh — early
  "de_11_leisure_10": "at-time", // um — at (time)
  "de_11_leisure_11": "minute", // Minute — minute
  "de_12_town_1": "can", // können — can
  "de_12_town_2": "must", // müssen — must
  "de_12_town_3": "want", // wollen — want
  "de_12_town_4": "prescription", // Rezept — prescription / recipe
  "de_12_town_5": "to-queue", // anstehen — to queue
  "de_12_town_6": "window", // Fenster — window
  "de_12_town_7": "to-open", // öffnen — to open
  "de_12_town_8": "german", // Deutsch — German
  "de_12_town_9": "a-little", // bisschen — a little
  "de_12_town_10": "today", // heute — today
  "de_12_town_11": "no-not-a", // kein — no / not a
  "de_13_home_1": "supper", // Abendbrot — supper
  "de_13_home_2": "village-shop", // Dorfladen — village shop
  "de_13_home_3": "wine-room", // Weinstube — wine room
  "de_13_home_4": "apple-juice", // Apfelsaft — apple juice
  "de_13_home_5": "apple-spritzer", // Apfelschorle — apple spritzer
  "de_13_home_6": "potato-soup", // Kartoffelsuppe — potato soup
  "de_13_home_7": "sour-milk-cheese", // Handkäs — sour milk cheese
  "de_13_home_8": "to-close", // schließen — to close
  "de_13_home_9": "sunday", // Sonntag — Sunday
  "de_13_home_10": "cold", // kalt — cold
  "de_13_home_11": "warm", // warm — hot / warm
  "de_14_restaurant_1": "bill", // Rechnung — bill
  "de_14_restaurant_2": "tip", // Trinkgeld — tip
  "de_14_restaurant_3": "table", // Tisch — table
  "de_14_restaurant_4": "to-book", // reservieren — to book
  "de_14_restaurant_5": "full", // voll — full
  "de_14_restaurant_6": "to-wait", // warten — to wait
  "de_14_restaurant_7": "fast", // schnell — fast
  "de_14_restaurant_8": "slow", // langsam — slow
  "de_14_restaurant_9": "anything-else", // noch etwas — anything else
  "de_14_restaurant_10": "enjoy-your-meal", // Guten Appetit — enjoy your meal
  "de_14_restaurant_11": "to-taste", // schmeckt — it tastes
  "de_15_leisure_1": "yesterday", // gestern — yesterday
  "de_15_leisure_2": "gone", // gegangen — gone
  "de_15_leisure_3": "eaten", // gegessen — eaten
  "de_15_leisure_4": "drunk", // getrunken — drunk
  "de_15_leisure_5": "done", // gemacht — done
  "de_15_leisure_6": "film", // Film — film
  "de_15_leisure_7": "match", // Spiel — match / game
  "de_15_leisure_8": "won", // gewonnen — won
  "de_15_leisure_9": "after", // danach — afterwards
  "de_15_leisure_10": "before", // vorher — beforehand
  "de_15_leisure_11": "then", // dann — then
  "de_16_home_1": "to-give", // geben — to give
  "de_16_home_2": "to-belong", // gehören — to belong
  "de_16_home_3": "to-help", // helfen — to help
  "de_16_home_4": "to-sit", // sitzen — to sit
  "de_16_home_5": "regulars-table", // Stammtisch — regulars' table
  "de_16_home_6": "money", // Geld — money
  "de_16_home_7": "cough-syrup", // Hustensaft — cough syrup
  "de_16_home_8": "fine-right", // recht — fine / right
  "de_16_home_9": "with", // mit — with
  "de_16_home_10": "at-with", // bei — at / with
  "de_16_home_11": "to-you-sie", // Ihnen — to you (Sie)
  "de_17_town_1": "because", // weil — because
  "de_17_town_2": "because", // denn — because
  "de_17_town_3": "although", // obwohl — although
  "de_17_town_4": "that-s-why", // deshalb — that's why
  "de_17_town_5": "sunday", // Sonntag — Sunday
  "de_17_town_6": "shut-to", // zu — shut / to
  "de_17_town_7": "to-live", // wohnen — to live
  "de_17_town_8": "to-cook", // kochen — to cook
  "de_17_town_9": "to-come", // kommen — to come
  "de_17_town_10": "to-stay", // bleiben — to stay
  "de_17_town_11": "open", // offen — open
  "de_18_self_1": "nephew", // Neffe — nephew
  "de_18_self_2": "family", // Familie — family
  "de_18_self_3": "mother", // Mutter — mother
  "de_18_self_4": "father", // Vater — father
  "de_18_self_5": "mainz", // Mainz — Mainz
  "de_18_self_6": "lunch", // Mittagessen — lunch
  "de_18_self_7": "to-visit", // besuchen — to visit
  "de_18_self_8": "relative", // Verwandte — relatives
  "de_18_self_9": "widow", // Witwe — widow
  "de_18_self_10": "son", // Sohn — son
  "de_18_self_11": "daughter", // Tochter — daughter
  "de_19_leisure_1": "yesterday", // gestern — yesterday
  "de_19_leisure_2": "today", // heute — today
  "de_19_leisure_3": "not", // nicht — not
  "de_19_leisure_4": "yes-contradiction", // doch — yes (contradiction)
  "de_19_leisure_5": "so", // also — so
  "de_19_leisure_6": "cinema", // Kino — cinema
  "de_19_leisure_7": "football", // Fußball — football
  "de_19_leisure_8": "wine-room", // Weinstube — wine room
  "de_19_leisure_9": "park-rhine", // Park — park
  "de_19_leisure_10": "then", // dann — then
  "de_19_leisure_11": "now", // jetzt — now
  "de_20_leisure_1": "inclination", // Lust — inclination
  "de_20_leisure_2": "to-come-along", // mitkommen — to come along
  "de_20_leisure_3": "glad", // gerne — gladly
  "de_20_leisure_4": "maybe", // vielleicht — maybe
  "de_20_leisure_5": "tomorrow", // morgen — tomorrow
  "de_20_leisure_6": "to-invite", // einladen — to invite
  "de_20_leisure_7": "to-meet", // treffen — to meet
  "de_20_leisure_8": "cinema", // Kino — cinema
  "de_20_leisure_9": "football", // Fußball — football
  "de_20_leisure_10": "today", // heute — today
  "de_20_leisure_11": "evening", // Abend — evening
  "de_21_self_1": "to-remember", // erinnern — to remember
  "de_21_self_2": "to-forget", // vergessen — to forget
  "de_21_self_3": "to-tell", // erzählen — to tell
  "de_21_self_4": "question", // Frage — question
  "de_21_self_5": "answer", // Antwort — answer
  "de_21_self_6": "truth", // Wahrheit — truth
  "de_21_self_7": "always", // immer — always
  "de_21_self_8": "never", // nie — never
  "de_21_self_9": "sometimes", // manchmal — sometimes
  "de_21_self_10": "still", // noch — still
  "de_21_self_11": "already", // schon — already
  "de_22_health_1": "pharmacy", // Apotheke — pharmacy
  "de_22_health_2": "ache", // weh — ache
  "de_22_health_3": "cough", // Husten — cough
  "de_22_health_4": "fever", // Fieber — fever
  "de_22_health_5": "throat", // Hals — throat
  "de_22_health_6": "cough-syrup", // Hustensaft — cough syrup
  "de_22_health_7": "prescription", // Rezept — prescription
  "de_22_health_8": "tablet", // Tablette — tablet
  "de_22_health_9": "chamomile-tea", // Kamillentee — chamomile tea
  "de_22_health_10": "ill", // krank — ill
  "de_22_health_11": "doctor", // Arzt — doctor
  "de_23_leisure_1": "to-find-think", // finden — to find / think
  "de_23_leisure_2": "to-believe", // glauben — to believe
  "de_23_leisure_3": "film", // Film — film
  "de_23_leisure_4": "opinion", // Meinung — opinion
  "de_23_leisure_5": "that-s-right", // stimmt — that's right
  "de_23_leisure_6": "beautiful", // schön — beautiful
  "de_23_leisure_7": "long", // lang — long
  "de_23_leisure_8": "interesting", // interessant — interesting
  "de_23_leisure_9": "boring", // langweilig — boring
  "de_23_leisure_10": "better", // besser — better
  "de_23_leisure_11": "to-taste", // schmecken — to taste
  "de_24_restaurant_1": "would-like", // hätte gern — would like
  "de_24_restaurant_2": "glass-of-wine", // Schoppen — glass of wine
  "de_24_restaurant_3": "could", // könnte — could
  "de_24_restaurant_4": "would-be", // wäre — would be
  "de_24_restaurant_5": "kind", // freundlich — kind
  "de_24_restaurant_6": "window", // Fenster — window
  "de_24_restaurant_7": "to-open", // öffnen — to open
  "de_24_restaurant_8": "nice", // nett — nice
  "de_24_restaurant_9": "possible", // möglich — possible
  "de_24_restaurant_10": "without", // ohne — without
  "de_24_restaurant_11": "prescription", // Rezept — prescription
  "de_25_health_1": "to-help", // helfen — to help
  "de_25_health_2": "to-bring", // bringen — to bring
  "de_25_health_3": "water", // Wasser — water
  "de_25_health_4": "bed", // Bett — bed
  "de_25_health_5": "glass", // Glas — glass
  "de_25_health_6": "at-once", // sofort — at once
  "de_25_health_7": "calm", // ruhig — calm
  "de_25_health_8": "quiet-rest", // Ruhe — quiet / rest
  "de_25_health_9": "blanket", // Decke — blanket
  "de_25_health_10": "towel", // Handtuch — towel
  "de_25_health_11": "to-stay", // bleiben — to stay
  "de_26_food_1": "pan", // Pfanne — pan
  "de_26_food_2": "board", // Brett — board
  "de_26_food_3": "plate", // Teller — plate
  "de_26_food_4": "pot", // Topf — pot
  "de_26_food_5": "to-cut", // schneiden — to cut
  "de_26_food_6": "potatoes", // Kartoffeln — potatoes
  "de_26_food_7": "cream", // Sahne — cream
  "de_26_food_8": "apple", // Apfel — apple
  "de_26_food_9": "soup", // Suppe — soup
  "de_26_food_10": "ready", // fertig — ready
  "de_26_food_11": "to-taste", // schmecken — to taste
  "de_27_greetings_1": "goodbye", // Auf Wiedersehen — goodbye
  "de_27_greetings_2": "bye", // Tschüss — bye
  "de_27_greetings_3": "everything-rhine", // alles — everything
  "de_27_greetings_4": "trip", // Reise — trip
  "de_27_greetings_5": "soon", // bald — soon
  "de_27_greetings_6": "day", // Tag — day
  "de_27_greetings_7": "luck", // Glück — luck
  "de_27_greetings_8": "suitcase", // Koffer — suitcase
  "de_27_greetings_9": "door", // Tür — door
  "de_27_greetings_10": "to-write", // schreiben — to write
  "de_27_greetings_11": "again", // wieder — again
  "de_28_greetings_1": "everything-rhine", // alles — everything
  "de_28_greetings_2": "always", // immer — always
  "de_28_greetings_3": "never", // nie — never
  "de_28_greetings_4": "last", // letzte — last
  "de_28_greetings_5": "first", // erste — first
  "de_28_greetings_6": "month", // Monat — month
  "de_28_greetings_7": "stay", // Aufenthalt — stay
  "de_28_greetings_8": "village-rhine", // Dorf — village
  "de_28_greetings_9": "friend", // Freund — friend
  "de_28_greetings_10": "friend", // Freundin — friend (f)
  "de_28_greetings_11": "still-another", // noch — still / another
};

export function vocabPictureSlug(item: StayVocabItem): string {
  const slug = VOCAB_PICTURE_SLUG_BY_ID[item.id];
  if (!slug) throw new Error(`Missing vocab picture slug for ${item.id} (${item.native})`);
  return slug;
}

export function vocabPictureSrc(item: StayVocabItem): string {
  return `/stay/vocab/${vocabPictureSlug(item)}.jpg`;
}
