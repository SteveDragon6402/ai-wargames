import type { StayVocabItem } from "./types";

/** Hand-picked picture per vocab id. Never substring-match, never a domain default. */
export const VOCAB_EMOJI_BY_ID: Record<string, string> = {
  "es_1_greetings_1": "👋", // hola — hello
  "es_1_greetings_2": "🌅", // buenos días — good morning
  "es_1_greetings_3": "🙏", // gracias — thank you
  "es_1_greetings_4": "🙏", // por favor — please
  "es_1_greetings_5": "🎩", // usted — you (formal)
  "es_1_greetings_6": "🪪", // me llamo — my name is
  "es_1_greetings_7": "🤝", // encantado — nice to meet you (m)
  "es_1_greetings_8": "🧳", // huésped — guest
  "es_1_greetings_9": "🏛️", // plaza — square
  "es_1_greetings_10": "☕", // café — café / coffee
  "es_2_town_1": "📍", // dónde — where
  "es_2_town_2": "📌", // está — is (location)
  "es_2_town_3": "🛣️", // calle — street
  "es_2_town_4": "🏠", // casa — house
  "es_2_town_5": "🍊", // naranjo — orange tree
  "es_2_town_6": "⬅️", // izquierda — left
  "es_2_town_7": "➡️", // derecha — right
  "es_2_town_8": "👇", // aquí — here
  "es_2_town_9": "👉", // allí — there
  "es_2_town_10": "🏘️", // pueblo — town
  "es_2_town_11": "🗺️", // mapa — map
  "es_3_cafe_1": "🥛", // café con leche — milky coffee
  "es_3_cafe_2": "☕", // café solo — espresso
  "es_3_cafe_3": "🍞", // tostada — toast
  "es_3_cafe_4": "🧃", // zumo — juice
  "es_3_cafe_5": "🥨", // churro — churro
  "es_3_cafe_6": "💶", // cuánto — how much
  "es_3_cafe_7": "💶", // euro — euro
  "es_3_cafe_8": "🍬", // azúcar — sugar
  "es_3_cafe_9": "🧻", // servilleta — napkin
  "es_3_cafe_10": "🪵", // barra — bar / counter
  "es_3_cafe_11": "🧾", // cuenta — bill
  "es_4_restaurant_1": "🍽️", // tapa — small plate
  "es_4_restaurant_2": "🥘", // ración — sharing plate
  "es_4_restaurant_3": "🍺", // caña — small beer
  "es_4_restaurant_4": "🫒", // aceituna — olive
  "es_4_restaurant_5": "🥓", // jamón — cured ham
  "es_4_restaurant_6": "🗣️", // pedir — to order
  "es_4_restaurant_7": "🥤", // tomar — to have / drink
  "es_4_restaurant_8": "🧑‍🍳", // camarero — waiter
  "es_4_restaurant_9": "🪑", // mesa — table
  "es_4_restaurant_10": "🌶️", // picante — spicy
  "es_5_food_1": "🫒", // aceite — olive oil
  "es_5_food_2": "🍅", // tomate — tomato
  "es_5_food_3": "🫘", // garbanzo — chickpea
  "es_5_food_4": "🥚", // huevo — egg
  "es_5_food_5": "🍞", // pan — bread
  "es_5_food_6": "👉", // hay — there is
  "es_5_food_7": "🛍️", // bolsa — bag
  "es_5_food_8": "📝", // lista — list
  "es_5_food_9": "🏪", // tienda — shop
  "es_5_food_10": "🌭", // embutido — cured sausage
  "es_5_food_11": "⚖️", // peso — weight
  "es_6_leisure_1": "🌳", // parque — park
  "es_6_leisure_2": "🏰", // Alcázar — fortress
  "es_6_leisure_3": "🚶", // paseo — stroll
  "es_6_leisure_4": "🚶", // ir — to go
  "es_6_leisure_5": "🚶", // vamos — let's go / we go
  "es_6_leisure_6": "🪑", // banco — bench
  "es_6_leisure_7": "🌳", // sombra — shade
  "es_6_leisure_8": "🌡️", // calor — heat
  "es_6_leisure_9": "⛲", // fuente — fountain
  "es_6_leisure_10": "🛤️", // camino — path
  "es_6_leisure_11": "🧱", // muralla — town wall
  "es_7_self_1": "🙂", // tú — you (familiar)
  "es_7_self_2": "🗣️", // hablar — to speak
  "es_7_self_3": "🇪🇸", // español — Spanish
  "es_7_self_4": "🤏", // poco — a little
  "es_7_self_5": "🔁", // también — also
  "es_7_self_6": "🙇", // perdón — sorry
  "es_7_self_7": "🌤️", // buenas tardes — good afternoon
  "es_7_self_8": "👋", // hasta luego — see you later
  "es_7_self_9": "👍", // bien — well
  "es_7_self_10": "🪪", // nombre — name
  "es_7_self_11": "📍", // de — from / of
  "es_8_restaurant_1": "🍴", // para picar — to nibble
  "es_8_restaurant_2": "🍷", // tinto de verano — red wine spritzer
  "es_8_restaurant_3": "🦐", // gambas — prawns
  "es_8_restaurant_4": "🥗", // ensaladilla — potato salad
  "es_8_restaurant_5": "🫱", // compartir — to share
  "es_8_restaurant_6": "🪵", // barra — bar
  "es_8_restaurant_7": "🧾", // cuenta — bill
  "es_8_restaurant_8": "💸", // propina — tip
  "es_8_restaurant_9": "🧂", // sal — salt
  "es_8_restaurant_10": "🍅", // pan con tomate — bread with tomato
  "es_8_restaurant_11": "🧄", // al ajillo — with garlic
  "es_9_cafe_1": "💛", // gustar — to be pleasing
  "es_9_cafe_2": "❤️", // encantar — to love (things)
  "es_9_cafe_3": "🥃", // anís — anise liqueur
  "es_9_cafe_4": "🧁", // magdalena — sponge bun
  "es_9_cafe_5": "😖", // amargo — bitter
  "es_9_cafe_6": "🍬", // dulce — sweet
  "es_9_cafe_7": "🔁", // otro — another
  "es_9_cafe_8": "🟰", // igual — the same
  "es_9_cafe_9": "👍", // mejor — better
  "es_9_cafe_10": "👎", // peor — worse
  "es_9_cafe_11": "🚫", // nada — nothing
  "es_10_home_1": "😴", // siesta — afternoon rest
  "es_10_home_2": "🥪", // merienda — late snack
  "es_10_home_3": "❄️", // nevera — fridge
  "es_10_home_4": "⏳", // luego — later
  "es_10_home_5": "😴", // dormir — to sleep
  "es_10_home_6": "📅", // plan — plan
  "es_10_home_7": "🚪", // abrir — to open
  "es_10_home_8": "🔒", // cerrar — to close
  "es_10_home_9": "🔓", // reabrir — to reopen
  "es_10_home_10": "🌇", // tarde — afternoon / late
  "es_10_home_11": "🌅", // temprano — early
  "es_11_leisure_1": "🕐", // hora — hour
  "es_11_leisure_2": "🕧", // y media — half past
  "es_11_leisure_3": "🕒", // cuarto — quarter
  "es_11_leisure_4": "🍽️", // comida — midday meal
  "es_11_leisure_5": "🌙", // cena — supper
  "es_11_leisure_6": "🎬", // cine — cinema
  "es_11_leisure_7": "🎫", // entrada — ticket
  "es_11_leisure_8": "▶️", // empieza — it starts
  "es_11_leisure_9": "⏰", // reloj — clock
  "es_11_leisure_10": "⏱️", // minuto — minute
  "es_11_leisure_11": "⏳", // ahora — now
  "es_12_home_1": "🥶", // frío — cold
  "es_12_home_2": "🥵", // caliente — hot
  "es_12_home_3": "🥱", // cansado — tired
  "es_12_home_4": "😋", // rico — tasty / rich
  "es_12_home_5": "🔒", // cerrado — closed
  "es_12_home_6": "🔓", // abierto — open
  "es_12_home_7": "🌱", // origen — origin
  "es_12_home_8": "🌞", // Andalucía — Andalusia
  "es_12_home_9": "😑", // aburrido — boring / bored
  "es_12_home_10": "😊", // contento — glad
  "es_12_home_11": "✅", // listo — ready
  "es_13_food_1": "⬆️", // más — more
  "es_13_food_2": "⬇️", // menos — less
  "es_13_food_3": "💸", // barato — cheap
  "es_13_food_4": "💎", // caro — expensive
  "es_13_food_5": "🌶️", // picante — spicy
  "es_13_food_6": "🐘", // grande — big
  "es_13_food_7": "🐭", // pequeño — small
  "es_13_food_8": "👍", // mejor — better
  "es_13_food_9": "⚖️", // que — than
  "es_13_food_10": "🟰", // como — as
  "es_13_food_11": "🟰", // igual de — just as
  "es_14_restaurant_1": "🧑‍🍳", // camarero — waiter
  "es_14_restaurant_2": "🍽️", // ración — plate
  "es_14_restaurant_3": "🧾", // cuenta — bill
  "es_14_restaurant_4": "💸", // propina — tip
  "es_14_restaurant_5": "🪑", // mesa — table
  "es_14_restaurant_6": "📓", // reservar — to book
  "es_14_restaurant_7": "🈵", // lleno — full
  "es_14_restaurant_8": "⏳", // esperar — to wait
  "es_14_restaurant_9": "🏃", // rápido — fast
  "es_14_restaurant_10": "🚶", // despacio — slowly
  "es_14_restaurant_11": "🍽️", // otro plato — another dish
  "es_15_leisure_1": "📅", // ayer — yesterday
  "es_15_leisure_2": "🌃", // anoche — last night
  "es_15_leisure_3": "🚶", // fui — I went
  "es_15_leisure_4": "👀", // vi — I saw
  "es_15_leisure_5": "🎬", // película — film
  "es_15_leisure_6": "⚽", // partido — match
  "es_15_leisure_7": "🏆", // ganamos — we won
  "es_15_leisure_8": "😞", // perdió — he-she lost
  "es_15_leisure_9": "⏩", // después — after
  "es_15_leisure_10": "⏪", // antes — before
  "es_15_leisure_11": "➡️", // entonces — then
  "es_16_home_1": "🌅", // levantarse — to get up
  "es_16_home_2": "🚿", // ducharse — to shower
  "es_16_home_3": "🛏️", // acostarse — to go to bed
  "es_16_home_4": "👕", // vestirse — to get dressed
  "es_16_home_5": "🦷", // diente — tooth
  "es_16_home_6": "🛏️", // cama — bed
  "es_16_home_7": "🚿", // baño — bathroom
  "es_16_home_8": "🧻", // toalla — towel
  "es_16_home_9": "🧼", // jabón — soap
  "es_16_home_10": "🌅", // mañana — morning / tomorrow
  "es_16_home_11": "🌙", // noche — night
  "es_17_town_1": "🎁", // para — for / in order to
  "es_17_town_2": "🛤️", // por — for / through / because of
  "es_17_town_3": "🎁", // regalo — gift
  "es_17_town_4": "🚶", // pasear — to stroll
  "es_17_town_5": "📚", // aprender — to learn
  "es_17_town_6": "💡", // motivo — reason
  "es_17_town_7": "💼", // trabajo — work
  "es_17_town_8": "🏖️", // vacaciones — holiday
  "es_17_town_9": "💭", // porque — because
  "es_17_town_10": "🙏", // gracias por — thanks for
  "es_17_town_11": "🎁", // para ti — for you (tú)
  "es_18_self_1": "🧑", // sobrino — nephew
  "es_18_self_2": "👨‍👩‍👧", // familia — family
  "es_18_self_3": "👩", // madre — mother
  "es_18_self_4": "👨", // padre — father
  "es_18_self_5": "🕌", // Sevilla — Seville
  "es_18_self_6": "🍽️", // comer — to eat lunch
  "es_18_self_7": "🏠", // visitar — to visit
  "es_18_self_8": "👥", // pariente — relative
  "es_18_self_9": "🖤", // viuda — widow
  "es_18_self_10": "👦", // hijo — son
  "es_18_self_11": "👧", // hija — daughter
  "es_19_restaurant_1": "☝️", // lo — it (m)
  "es_19_restaurant_2": "👇", // la — it (f)
  "es_19_restaurant_3": "🙌", // los — them (m)
  "es_19_restaurant_4": "👐", // las — them (f)
  "es_19_restaurant_5": "🙇", // lo siento — I'm sorry
  "es_19_restaurant_6": "🎫", // entrada — ticket
  "es_19_restaurant_7": "🗣️", // pedir — to order
  "es_19_restaurant_8": "🚚", // traer — to bring
  "es_19_restaurant_9": "👋", // dejar — to leave / let
  "es_19_restaurant_10": "✋", // coger — to take
  "es_19_restaurant_11": "💶", // pagar — to pay
  "es_20_leisure_1": "🙋", // quieres — you want (tú)
  "es_20_leisure_2": "😋", // apetece — appeals
  "es_20_leisure_3": "👌", // vale — ok
  "es_20_leisure_4": "💯", // claro — of course
  "es_20_leisure_5": "⚽", // fútbol — football
  "es_20_leisure_6": "🎬", // cine — cinema
  "es_20_leisure_7": "📨", // invitar — to invite
  "es_20_leisure_8": "📅", // quedar — to meet up
  "es_20_leisure_9": "🔁", // otra vez — another time
  "es_20_leisure_10": "🌃", // esta noche — tonight
  "es_20_leisure_11": "⚽", // partido — match
  "es_21_self_1": "🧠", // recuerdo — I remember
  "es_21_self_2": "🙈", // olvidé — I forgot
  "es_21_self_3": "📖", // cuento — I tell
  "es_21_self_4": "❓", // pregunta — question
  "es_21_self_5": "💬", // respuesta — answer
  "es_21_self_6": "✅", // verdad — truth
  "es_21_self_7": "❌", // mentira — lie
  "es_21_self_8": "♾️", // siempre — always
  "es_21_self_9": "🚫", // nunca — never
  "es_21_self_10": "🌗", // a veces — sometimes
  "es_21_self_11": "⏳", // aún — still
  "es_22_health_1": "💊", // farmacia — pharmacy
  "es_22_health_2": "🤕", // duele — it hurts
  "es_22_health_3": "🤧", // tos — cough
  "es_22_health_4": "🤒", // fiebre — fever
  "es_22_health_5": "👄", // garganta — throat
  "es_22_health_6": "🧴", // jarabe — syrup
  "es_22_health_7": "📄", // receta — prescription
  "es_22_health_8": "💊", // pastilla — tablet
  "es_22_health_9": "🍵", // tila — linden tea
  "es_22_health_10": "🤒", // enfermo — ill
  "es_22_health_11": "👨‍⚕️", // médico — doctor
  "es_23_leisure_1": "🤔", // parecer — to seem
  "es_23_leisure_2": "💭", // creo — I believe
  "es_23_leisure_3": "🤝", // acuerdo — agreement
  "es_23_leisure_4": "🎬", // película — film
  "es_23_leisure_5": "💬", // opinión — opinion
  "es_23_leisure_6": "🌀", // raro — odd
  "es_23_leisure_7": "🤩", // interesante — interesting
  "es_23_leisure_8": "😑", // aburrido — boring
  "es_23_leisure_9": "👍", // mejor — better
  "es_23_leisure_10": "👎", // peor — worse
  "es_23_leisure_11": "🟰", // igual — the same
  "es_24_self_1": "🔙", // volver — to return
  "es_24_self_2": "🏠", // quedarse — to stay
  "es_24_self_3": "📅", // mañana — tomorrow
  "es_24_self_4": "📆", // semana — week
  "es_24_self_5": "✍️", // escribir — to write
  "es_24_self_6": "🤞", // promesa — promise
  "es_24_self_7": "✈️", // viaje — trip
  "es_24_self_8": "🚉", // estación — station
  "es_24_self_9": "🧳", // maleta — suitcase
  "es_24_self_10": "🎫", // billete — ticket
  "es_24_self_11": "⏭️", // pronto — soon
  "es_25_health_1": "🤝", // ayudar — to help
  "es_25_health_2": "🚚", // traer — to bring
  "es_25_health_3": "💧", // agua — water
  "es_25_health_4": "🛏️", // cama — bed
  "es_25_health_5": "🥛", // vaso — glass
  "es_25_health_6": "⚡", // en seguida — right away
  "es_25_health_7": "😌", // tranquilo — calm
  "es_25_health_8": "😌", // descanso — rest
  "es_25_health_9": "🧻", // toalla — towel
  "es_25_health_10": "🛌", // manta — blanket
  "es_25_health_11": "🤫", // silencio — silence
  "es_26_food_1": "🍳", // sartén — frying pan
  "es_26_food_2": "🪵", // tabla — board
  "es_26_food_3": "🍽️", // plato — plate
  "es_26_food_4": "🔪", // cortar — to cut
  "es_26_food_5": "➕", // añadir — to add
  "es_26_food_6": "💧", // chorrito — splash
  "es_26_food_7": "🔥", // fuego — flame / heat
  "es_26_food_8": "🍳", // tortilla — omelette
  "es_26_food_9": "🍅", // gazpacho — cold tomato soup
  "es_26_food_10": "🍲", // potaje — stew
  "es_26_food_11": "🥚", // cuajada — set (omelette)
  "es_27_greetings_1": "👋", // hasta pronto — see you soon
  "es_27_greetings_2": "🙇", // con permiso — excuse me (leaving)
  "es_27_greetings_3": "🤗", // abrazo — hug
  "es_27_greetings_4": "💋", // beso — kiss
  "es_27_greetings_5": "✈️", // viaje — trip
  "es_27_greetings_6": "🍀", // suerte — luck
  "es_27_greetings_7": "🫶", // cuidarse — to take care
  "es_27_greetings_8": "✉️", // escribirse — to write to each other
  "es_27_greetings_9": "🎀", // recuerdo — keepsake / I remember
  "es_27_greetings_10": "🚪", // puerta — door
  "es_27_greetings_11": "🧳", // maleta — suitcase
  "es_28_greetings_1": "🌐", // todo — everything
  "es_28_greetings_2": "♾️", // siempre — always
  "es_28_greetings_3": "🚫", // nunca — never
  "es_28_greetings_4": "🔁", // otra — another (f)
  "es_28_greetings_5": "🟰", // mismo — same
  "es_28_greetings_6": "🏁", // último — last
  "es_28_greetings_7": "🥇", // primero — first
  "es_28_greetings_8": "📆", // mes — month
  "es_28_greetings_9": "🏡", // estancia — stay
  "es_28_greetings_10": "🏘️", // pueblo — town
  "es_28_greetings_11": "🤝", // amigo — friend
  "de_1_greetings_1": "👋", // hallo — hello
  "de_1_greetings_2": "🌅", // guten Morgen — good morning
  "de_1_greetings_3": "🙏", // danke — thank you
  "de_1_greetings_4": "🙏", // bitte — please
  "de_1_greetings_5": "🎩", // Sie — you (formal)
  "de_1_greetings_6": "🪪", // heißen — to be called
  "de_1_greetings_7": "🤝", // Freut mich — nice to meet you
  "de_1_greetings_8": "🧳", // Gast — guest
  "de_1_greetings_9": "🛒", // Markt — market
  "de_1_greetings_10": "🥖", // Bäckerei — bakery
  "de_2_town_1": "📍", // wo — where
  "de_2_town_2": "🛣️", // Straße — street
  "de_2_town_3": "🏠", // Haus — house
  "de_2_town_4": "🏰", // Burg — castle
  "de_2_town_5": "⬅️", // links — left
  "de_2_town_6": "➡️", // rechts — right
  "de_2_town_7": "👇", // hier — here
  "de_2_town_8": "👉", // dort — there
  "de_2_town_9": "🏘️", // Dorf — village
  "de_2_town_10": "🗺️", // Karte — map
  "de_2_town_11": "🏛️", // Platz — square / place
  "de_3_bakery_1": "🥖", // Brötchen — roll
  "de_3_bakery_2": "🥨", // Laugenstange — pretzel stick
  "de_3_bakery_3": "🥛", // Milchkaffee — milky coffee
  "de_3_bakery_4": "🍰", // Kuchen — cake
  "de_3_bakery_5": "💶", // kosten — to cost
  "de_3_bakery_6": "💶", // Euro — euro
  "de_3_bakery_7": "🛍️", // Tüte — bag
  "de_3_bakery_8": "🪵", // Theke — counter
  "de_3_bakery_9": "🌿", // frisch — fresh
  "de_3_bakery_10": "🌡️", // warm — warm
  "de_3_bakery_11": "🧩", // Stück — piece
  "de_4_restaurant_1": "🍺", // Pils — pilsner
  "de_4_restaurant_2": "🧃", // Apfelschorle — apple spritzer
  "de_4_restaurant_3": "🥩", // Schnitzel — schnitzel
  "de_4_restaurant_4": "📋", // Speisekarte — menu
  "de_4_restaurant_5": "🥤", // trinken — to drink
  "de_4_restaurant_6": "🍽️", // essen — to eat
  "de_4_restaurant_7": "🧑‍🍳", // Kellner — waiter
  "de_4_restaurant_8": "🪑", // Tisch — table
  "de_4_restaurant_9": "🧾", // Rechnung — bill
  "de_4_restaurant_10": "🗣️", // bestellen — to order
  "de_4_restaurant_11": "🍜", // Spätzle — egg noodles
  "de_5_food_1": "🧈", // Butter — butter
  "de_5_food_2": "🌭", // Wurst — sausage
  "de_5_food_3": "🧀", // Käse — cheese
  "de_5_food_4": "🍞", // Brot — bread
  "de_5_food_5": "🥛", // Milch — milk
  "de_5_food_6": "🥚", // Ei — egg
  "de_5_food_7": "📝", // Liste — list
  "de_5_food_8": "🏪", // Laden — shop
  "de_5_food_9": "🛍️", // Tüte — bag
  "de_5_food_10": "🥛", // Sahne — cream
  "de_5_food_11": "🌾", // Mehl — flour
  "de_6_leisure_1": "🌳", // Park — park
  "de_6_leisure_2": "🚶", // Spaziergang — walk
  "de_6_leisure_3": "🚶", // gehen — to go
  "de_6_leisure_4": "🪑", // Bank — bench
  "de_6_leisure_5": "🌳", // Schatten — shade
  "de_6_leisure_6": "🌊", // Rhein — Rhine
  "de_6_leisure_7": "🛤️", // Weg — path
  "de_6_leisure_8": "🪜", // Treppe — steps
  "de_6_leisure_9": "🔭", // Aussicht — view
  "de_6_leisure_10": "🌉", // Brücke — bridge
  "de_6_leisure_11": "⛵", // Schiff — boat
  "de_7_self_1": "🙂", // du — you (familiar)
  "de_7_self_2": "🗣️", // sprechen — to speak
  "de_7_self_3": "🇩🇪", // Deutsch — German
  "de_7_self_4": "🤏", // bisschen — a little
  "de_7_self_5": "🔁", // auch — also
  "de_7_self_6": "🙇", // Entschuldigung — excuse me
  "de_7_self_7": "🌤️", // Guten Tag — good day
  "de_7_self_8": "👋", // Auf Wiedersehen — goodbye
  "de_7_self_9": "🪪", // Name — name
  "de_7_self_10": "📍", // aus — from
  "de_7_self_11": "✌️", // Tschüss — bye
  "de_8_food_1": "🧀", // Käse — cheese
  "de_8_food_2": "🪵", // Theke — counter
  "de_8_food_3": "🪑", // Platz — seat
  "de_8_food_4": "💡", // verstehen — to understand
  "de_8_food_5": "📥", // legen — to put
  "de_8_food_6": "🛍️", // Tüte — bag
  "de_8_food_7": "🧩", // Stück — piece
  "de_8_food_8": "⚖️", // Gramm — gram
  "de_8_food_9": "🔪", // schneiden — to cut
  "de_8_food_10": "📦", // einpacken — to wrap
  "de_8_food_11": "💶", // zahlen — to pay
  "de_9_town_1": "🛒", // einkaufen — to shop
  "de_9_town_2": "🚶", // mitkommen — to come along
  "de_9_town_3": "🌅", // aufstehen — to get up
  "de_9_town_4": "🔒", // zumachen — to close
  "de_9_town_5": "🚉", // ankommen — to arrive
  "de_9_town_6": "🚆", // Zug — train
  "de_9_town_7": "🚉", // Bahnhof — station
  "de_9_town_8": "🛍️", // Tüte — bag
  "de_9_town_9": "🪑", // Stammtisch — regulars' table
  "de_9_town_10": "🤝", // mit — along / with
  "de_9_town_11": "📥", // ein — in (prefix of einkaufen)
  "de_10_food_1": "💛", // mögen — to like
  "de_10_food_2": "😊", // gern — gladly
  "de_10_food_3": "🍷", // Riesling — Riesling
  "de_10_food_4": "⚽", // Fußball — football
  "de_10_food_5": "🍰", // Kuchen — cake
  "de_10_food_6": "🐟", // Fisch — fish
  "de_10_food_7": "🍷", // Schoppen — glass of wine
  "de_10_food_8": "😊", // gerne — gladly
  "de_10_food_9": "👎", // nicht so gern — not so much
  "de_10_food_10": "😋", // lecker — tasty
  "de_10_food_11": "🍬", // süß — sweet
  "de_11_leisure_1": "🕐", // Uhr — clock / o'clock
  "de_11_leisure_2": "🕧", // halb — half (to the next hour)
  "de_11_leisure_3": "🕒", // Viertel — quarter
  "de_11_leisure_4": "🍽️", // Mittagessen — lunch
  "de_11_leisure_5": "🌙", // Abendbrot — supper
  "de_11_leisure_6": "🎬", // Kino — cinema
  "de_11_leisure_7": "▶️", // Anfang — start
  "de_11_leisure_8": "🌇", // spät — late
  "de_11_leisure_9": "🌅", // früh — early
  "de_11_leisure_10": "🕐", // um — at (time)
  "de_11_leisure_11": "⏱️", // Minute — minute
  "de_12_town_1": "💪", // können — can
  "de_12_town_2": "📌", // müssen — must
  "de_12_town_3": "🙋", // wollen — want
  "de_12_town_4": "📄", // Rezept — prescription / recipe
  "de_12_town_5": "🧍", // anstehen — to queue
  "de_12_town_6": "🪟", // Fenster — window
  "de_12_town_7": "🚪", // öffnen — to open
  "de_12_town_8": "🇩🇪", // Deutsch — German
  "de_12_town_9": "🤏", // bisschen — a little
  "de_12_town_10": "📅", // heute — today
  "de_12_town_11": "🚫", // kein — no / not a
  "de_13_home_1": "🌙", // Abendbrot — supper
  "de_13_home_2": "🏪", // Dorfladen — village shop
  "de_13_home_3": "🍷", // Weinstube — wine room
  "de_13_home_4": "🧃", // Apfelsaft — apple juice
  "de_13_home_5": "🧃", // Apfelschorle — apple spritzer
  "de_13_home_6": "🍲", // Kartoffelsuppe — potato soup
  "de_13_home_7": "🧀", // Handkäs — sour milk cheese
  "de_13_home_8": "🔒", // schließen — to close
  "de_13_home_9": "📅", // Sonntag — Sunday
  "de_13_home_10": "🥶", // kalt — cold
  "de_13_home_11": "🌡️", // warm — hot / warm
  "de_14_restaurant_1": "🧾", // Rechnung — bill
  "de_14_restaurant_2": "💸", // Trinkgeld — tip
  "de_14_restaurant_3": "🪑", // Tisch — table
  "de_14_restaurant_4": "📓", // reservieren — to book
  "de_14_restaurant_5": "🈵", // voll — full
  "de_14_restaurant_6": "⏳", // warten — to wait
  "de_14_restaurant_7": "🏃", // schnell — fast
  "de_14_restaurant_8": "🐢", // langsam — slow
  "de_14_restaurant_9": "➕", // noch etwas — anything else
  "de_14_restaurant_10": "🍽️", // Guten Appetit — enjoy your meal
  "de_14_restaurant_11": "😋", // schmeckt — it tastes
  "de_15_leisure_1": "📅", // gestern — yesterday
  "de_15_leisure_2": "🚶", // gegangen — gone
  "de_15_leisure_3": "🍽️", // gegessen — eaten
  "de_15_leisure_4": "🥤", // getrunken — drunk
  "de_15_leisure_5": "✅", // gemacht — done
  "de_15_leisure_6": "🎬", // Film — film
  "de_15_leisure_7": "⚽", // Spiel — match / game
  "de_15_leisure_8": "🏆", // gewonnen — won
  "de_15_leisure_9": "⏩", // danach — afterwards
  "de_15_leisure_10": "⏪", // vorher — beforehand
  "de_15_leisure_11": "➡️", // dann — then
  "de_16_home_1": "🎁", // geben — to give
  "de_16_home_2": "🏠", // gehören — to belong
  "de_16_home_3": "🤝", // helfen — to help
  "de_16_home_4": "🪑", // sitzen — to sit
  "de_16_home_5": "🪑", // Stammtisch — regulars' table
  "de_16_home_6": "💶", // Geld — money
  "de_16_home_7": "🧴", // Hustensaft — cough syrup
  "de_16_home_8": "👍", // recht — fine / right
  "de_16_home_9": "🤝", // mit — with
  "de_16_home_10": "📍", // bei — at / with
  "de_16_home_11": "🎩", // Ihnen — to you (Sie)
  "de_17_town_1": "💭", // weil — because
  "de_17_town_2": "💭", // denn — because
  "de_17_town_3": "🤷", // obwohl — although
  "de_17_town_4": "👉", // deshalb — that's why
  "de_17_town_5": "📅", // Sonntag — Sunday
  "de_17_town_6": "🔒", // zu — shut / to
  "de_17_town_7": "🏡", // wohnen — to live
  "de_17_town_8": "🍳", // kochen — to cook
  "de_17_town_9": "👋", // kommen — to come
  "de_17_town_10": "🏠", // bleiben — to stay
  "de_17_town_11": "🔓", // offen — open
  "de_18_self_1": "🧑", // Neffe — nephew
  "de_18_self_2": "👨‍👩‍👧", // Familie — family
  "de_18_self_3": "👩", // Mutter — mother
  "de_18_self_4": "👨", // Vater — father
  "de_18_self_5": "🏰", // Mainz — Mainz
  "de_18_self_6": "🍽️", // Mittagessen — lunch
  "de_18_self_7": "🏠", // besuchen — to visit
  "de_18_self_8": "👥", // Verwandte — relatives
  "de_18_self_9": "🖤", // Witwe — widow
  "de_18_self_10": "👦", // Sohn — son
  "de_18_self_11": "👧", // Tochter — daughter
  "de_19_leisure_1": "📅", // gestern — yesterday
  "de_19_leisure_2": "📅", // heute — today
  "de_19_leisure_3": "🚫", // nicht — not
  "de_19_leisure_4": "☝️", // doch — yes (contradiction)
  "de_19_leisure_5": "➡️", // also — so
  "de_19_leisure_6": "🎬", // Kino — cinema
  "de_19_leisure_7": "⚽", // Fußball — football
  "de_19_leisure_8": "🍷", // Weinstube — wine room
  "de_19_leisure_9": "🌳", // Park — park
  "de_19_leisure_10": "➡️", // dann — then
  "de_19_leisure_11": "⏳", // jetzt — now
  "de_20_leisure_1": "😋", // Lust — inclination
  "de_20_leisure_2": "🚶", // mitkommen — to come along
  "de_20_leisure_3": "😊", // gerne — gladly
  "de_20_leisure_4": "🤔", // vielleicht — maybe
  "de_20_leisure_5": "📅", // morgen — tomorrow
  "de_20_leisure_6": "📨", // einladen — to invite
  "de_20_leisure_7": "🤝", // treffen — to meet
  "de_20_leisure_8": "🎬", // Kino — cinema
  "de_20_leisure_9": "⚽", // Fußball — football
  "de_20_leisure_10": "📅", // heute — today
  "de_20_leisure_11": "🌙", // Abend — evening
  "de_21_self_1": "🧠", // erinnern — to remember
  "de_21_self_2": "🙈", // vergessen — to forget
  "de_21_self_3": "📖", // erzählen — to tell
  "de_21_self_4": "❓", // Frage — question
  "de_21_self_5": "💬", // Antwort — answer
  "de_21_self_6": "✅", // Wahrheit — truth
  "de_21_self_7": "♾️", // immer — always
  "de_21_self_8": "🚫", // nie — never
  "de_21_self_9": "🌗", // manchmal — sometimes
  "de_21_self_10": "⏳", // noch — still
  "de_21_self_11": "✅", // schon — already
  "de_22_health_1": "💊", // Apotheke — pharmacy
  "de_22_health_2": "🤕", // weh — ache
  "de_22_health_3": "🤧", // Husten — cough
  "de_22_health_4": "🤒", // Fieber — fever
  "de_22_health_5": "👄", // Hals — throat
  "de_22_health_6": "🧴", // Hustensaft — cough syrup
  "de_22_health_7": "📄", // Rezept — prescription
  "de_22_health_8": "💊", // Tablette — tablet
  "de_22_health_9": "🌼", // Kamillentee — chamomile tea
  "de_22_health_10": "🤒", // krank — ill
  "de_22_health_11": "👨‍⚕️", // Arzt — doctor
  "de_23_leisure_1": "💭", // finden — to find / think
  "de_23_leisure_2": "💭", // glauben — to believe
  "de_23_leisure_3": "🎬", // Film — film
  "de_23_leisure_4": "💬", // Meinung — opinion
  "de_23_leisure_5": "✅", // stimmt — that's right
  "de_23_leisure_6": "✨", // schön — beautiful
  "de_23_leisure_7": "📏", // lang — long
  "de_23_leisure_8": "🤩", // interessant — interesting
  "de_23_leisure_9": "😑", // langweilig — boring
  "de_23_leisure_10": "👍", // besser — better
  "de_23_leisure_11": "😋", // schmecken — to taste
  "de_24_restaurant_1": "🙋", // hätte gern — would like
  "de_24_restaurant_2": "🍷", // Schoppen — glass of wine
  "de_24_restaurant_3": "💪", // könnte — could
  "de_24_restaurant_4": "🪄", // wäre — would be
  "de_24_restaurant_5": "😊", // freundlich — kind
  "de_24_restaurant_6": "🪟", // Fenster — window
  "de_24_restaurant_7": "🚪", // öffnen — to open
  "de_24_restaurant_8": "😊", // nett — nice
  "de_24_restaurant_9": "🤞", // möglich — possible
  "de_24_restaurant_10": "🚫", // ohne — without
  "de_24_restaurant_11": "📄", // Rezept — prescription
  "de_25_health_1": "🤝", // helfen — to help
  "de_25_health_2": "🚚", // bringen — to bring
  "de_25_health_3": "💧", // Wasser — water
  "de_25_health_4": "🛏️", // Bett — bed
  "de_25_health_5": "🥛", // Glas — glass
  "de_25_health_6": "⚡", // sofort — at once
  "de_25_health_7": "😌", // ruhig — calm
  "de_25_health_8": "🤫", // Ruhe — quiet / rest
  "de_25_health_9": "🛌", // Decke — blanket
  "de_25_health_10": "🧻", // Handtuch — towel
  "de_25_health_11": "🏠", // bleiben — to stay
  "de_26_food_1": "🍳", // Pfanne — pan
  "de_26_food_2": "🪵", // Brett — board
  "de_26_food_3": "🍽️", // Teller — plate
  "de_26_food_4": "🍲", // Topf — pot
  "de_26_food_5": "🔪", // schneiden — to cut
  "de_26_food_6": "🥔", // Kartoffeln — potatoes
  "de_26_food_7": "🥛", // Sahne — cream
  "de_26_food_8": "🍎", // Apfel — apple
  "de_26_food_9": "🍲", // Suppe — soup
  "de_26_food_10": "✅", // fertig — ready
  "de_26_food_11": "😋", // schmecken — to taste
  "de_27_greetings_1": "👋", // Auf Wiedersehen — goodbye
  "de_27_greetings_2": "✌️", // Tschüss — bye
  "de_27_greetings_3": "🌐", // alles — everything
  "de_27_greetings_4": "✈️", // Reise — trip
  "de_27_greetings_5": "⏭️", // bald — soon
  "de_27_greetings_6": "☀️", // Tag — day
  "de_27_greetings_7": "🍀", // Glück — luck
  "de_27_greetings_8": "🧳", // Koffer — suitcase
  "de_27_greetings_9": "🚪", // Tür — door
  "de_27_greetings_10": "✍️", // schreiben — to write
  "de_27_greetings_11": "🔁", // wieder — again
  "de_28_greetings_1": "🌐", // alles — everything
  "de_28_greetings_2": "♾️", // immer — always
  "de_28_greetings_3": "🚫", // nie — never
  "de_28_greetings_4": "🏁", // letzte — last
  "de_28_greetings_5": "🥇", // erste — first
  "de_28_greetings_6": "📆", // Monat — month
  "de_28_greetings_7": "🏡", // Aufenthalt — stay
  "de_28_greetings_8": "🏘️", // Dorf — village
  "de_28_greetings_9": "🤝", // Freund — friend
  "de_28_greetings_10": "🤝", // Freundin — friend (f)
  "de_28_greetings_11": "🔁", // noch — still / another
};

export function vocabEmoji(item: StayVocabItem): string {
  const picture = VOCAB_EMOJI_BY_ID[item.id];
  if (!picture) {
    throw new Error(`Missing hand-picked vocab picture for ${item.id} (${item.native})`);
  }
  return picture;
}
