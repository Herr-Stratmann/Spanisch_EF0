// Probeklausur: ein Eintrag mit drei Teilen (Hören, Wortschatz und Grammatik, Schreiben), eigene Situationen.
// Bewusst weit weg von den Vorschlägen zur Leistungsmessung (Briefing 3.2): keine Selbstvorstellung mit Leitpunktkatalog,
// kein Gespräch über Alter, Geschwister und Wohnviertel, keine Wochenendpläne mit querer/poder/tener que/ir,
// kein Städteblog zu hay/ser/estar, kein Surfschul-Text zu Possessiven, kein Geburtstagsdialog.
// Die Aufgaben kommen in den Übungen nicht vor (neue Texte, neue Formate). Der Hörteil nutzt die vorhandenen MP3s und ihre Fragen.

export const PROBE_MINUTES = 90;

// ---------- Teil 1: zusätzliche Aufgabe je Hörtext (Detailverstehen: ankreuzen, was zutrifft) ----------
export const PROBE_HEAR_CHECK = {
  polideportivo: { q: 'Was gibt es im Sportzentrum? Kreuze an, was zutrifft.', options: [['einen Tanzkurs', true], ['ein Schwimmbad', true], ['ein neues Fitnessstudio', true], ['ein Konzert', false], ['ein Turnier', false], ['ein Café', false]] },
  valencia: { q: 'Was kommt in der Führung vor? Kreuze an, was zutrifft.', options: [['ein Museum', true], ['ein botanischer Garten', true], ['die Strandpromenade', true], ['ein Einkaufszentrum', false], ['ein Stadion', false], ['ein Kino', false]] },
  fotos: { q: 'Wer oder was ist auf den Fotos zu sehen? Kreuze an, was zutrifft.', options: [['Ainhoas Cousine', true], ['der Freund der Cousine', true], ['ein Hund', true], ['Ainhoas Tante', true], ['Ainhoas Großmutter', false], ['Ainhoas Schwester', false], ['eine Katze', false]] },
  bar: { q: 'Was bestellen Lucía und Diego? Kreuze an, was zutrifft.', options: [['eine Zitronenlimonade', true], ['einen Kaffee', true], ['ein Käsebrötchen', true], ['Tintenfischringe', true], ['Wasser', false], ['Eis', false], ['Pizza', false]] },
  encuesta: { q: 'Was machen die drei in ihrer Freizeit? Kreuze an, was zutrifft.', options: [['Basketball spielen', true], ['lesen', true], ['Gedichte schreiben', true], ['in einer Band singen', true], ['tanzen', false], ['Fußball spielen', false], ['ins Kino gehen', false]] },
};

// ---------- Teil 2: Wortschatz und Grammatik ----------
// Typen: sel (Auswahl aus Liste), gap (tippen), cloze (Text mit {Lösung|Hinweis}, optional bank), fix (Satz verbessern),
//        forma (Satz aus Bausteinen), tr (umformen)
// topic = Grammatik-Station (Verweis in der Auswertung), 'voc' = Wortschatz
export const PROBE_WG = [
  // --- Zahlen ---
  {
    id: 'numtext', kind: 'cloze',
    es: 'Escribe los números con letras.', de: 'Schreibe die Zahlen aus. In Klammern steht die Ziffer.',
    title: 'Un día en la plaza',
    text: 'Las entradas para el concierto cuestan {quince|15} euros, pero los jóvenes pagan solo {doce|12}. En la plaza hay {cuarenta y siete|47} tiendas y más de {quinientas|500} personas. El hotel tiene {setenta y seis|76} habitaciones y el aeropuerto está a {veintiún/veintiuno|21} kilómetros del centro.',
    topics: ['numeros', 'numeros', 'numeros', 'numeros', 'numeros', 'numeros'],
  },
  {
    id: 'ziffern', kind: 'sel', topic: 'numeros',
    es: 'Números 1–100.', de: 'Wähle die passende Ziffer. Zwei Ziffern bleiben übrig.',
    bank: ['38', '91', '56', '19', '84', '73', '48', '62'],
    items: [['treinta y ocho', '38'], ['noventa y uno', '91'], ['cincuenta y seis', '56'], ['diecinueve', '19'], ['ochenta y cuatro', '84'], ['setenta y tres', '73']],
  },
  // --- ser oder tener ---
  {
    id: 'sertener', kind: 'cloze',
    es: '¿Ser o tener?', de: 'Ergänze das Gespräch mit der passenden Form von ser oder tener.',
    title: 'En la exposición',
    text: 'Marta: ¿Quién {es|ser o tener} el chico de la foto?\nIván: {Es|ser o tener} mi primo Hugo. {Es|ser o tener} muy simpático y {tiene|ser o tener} un perro muy grande.\nMarta: ¡Qué guay! ¿{Tenéis|ser o tener} más fotos del perro?\nIván: Sí, mis padres {tienen|ser o tener} muchas. Y tú, ¿{tienes|ser o tener} hambre? La exposición {es|ser o tener} larga.\nMarta: Sí, {tengo|ser o tener} mucha hambre. Mis amigos {son|ser o tener} de la clase de al lado y {tienen|ser o tener} entradas gratis para el concierto de hoy.\nIván: ¡Genial! Entonces {somos|ser o tener} cuatro para el concierto.',
    topics: ['ser-estar-hay', 'ser-estar-hay', 'ser-estar-hay', 'e-ie', 'e-ie', 'e-ie', 'e-ie', 'ser-estar-hay', 'e-ie', 'ser-estar-hay', 'e-ie', 'ser-estar-hay'],
  },
  // --- ir + a ---
  {
    id: 'ir', kind: 'forma',
    es: 'El verbo ir.', de: 'Schreibe zu jeder Zeile einen Satz mit ir + a + Artikel.',
    items: [
      ['yo / el estadio', ['Yo voy al estadio.', 'Voy al estadio.'], 'ir'],
      ['tú / la biblioteca', ['Tú vas a la biblioteca.', 'Vas a la biblioteca.'], 'ir'],
      ['mis primos / el aeropuerto', ['Mis primos van al aeropuerto.'], 'ir'],
      ['nuestra profesora / el teatro', ['Nuestra profesora va al teatro.'], 'ir'],
      ['vosotras / el puerto', ['Vosotras vais al puerto.', 'Vais al puerto.'], 'ir'],
      ['Ana y Pedro / los conciertos', ['Ana y Pedro van a los conciertos.'], 'ir'],
    ],
  },
  // --- Dialoge und Texte mit Verben ---
  {
    id: 'oficina', kind: 'cloze',
    es: 'Completa el diálogo.', de: 'Ergänze das Gespräch. In Klammern steht das Verb, das du anpassen musst, oder was du brauchst.',
    title: 'En la oficina de turismo',
    text: 'Turista: Buenos días. {Queremos|querer} visitar la catedral. ¿{Está|estar} lejos de aquí?\nEmpleada: No, {está|estar} muy cerca. Está {al|a + el} lado {del|de + el} museo de arte.\nTurista: ¿Y {hay|ser, estar oder hay} un bar bueno por aquí?\nEmpleada: Sí, {hay|ser, estar oder hay} dos. El bar “La Plaza” {es|ser, estar oder hay} muy bonito y los bocadillos {cuestan|costar} solo cuatro euros.\nTurista: ¡Qué bien! ¿{Podemos|poder} comer allí con mis hijos?\nEmpleada: ¡Claro! Los chicos {prefieren|preferir} siempre los bocadillos de queso, ¿verdad? Y {tienen|tener} refrescos fríos.\nTurista: Perfecto, gracias. ¿Cuántos kilómetros son hasta el puerto?\nEmpleada: Son {quince|15} kilómetros.',
    topics: ['e-ie', 'estar', 'estar', 'del-al', 'del-al', 'ser-estar-hay', 'ser-estar-hay', 'ser-estar-hay', 'o-ue', 'o-ue', 'e-ie', 'e-ie', 'numeros'],
  },
  {
    id: 'festival', kind: 'cloze', bank: true,
    es: 'Completa el texto con las palabras del cuadro.', de: 'Ergänze den Text mit den Wörtern aus dem Kasten. Jedes Wort passt genau einmal.',
    title: 'Un día en el festival',
    text: 'Hoy estoy en el festival de música de mi ciudad con mi familia. Hay {mucha} gente en la plaza. Mis primos son muy {divertidos}, pero mi tío Pedro es un poco {serio}. Mi madre {prefiere/quiere} la música regional, y mi padre {quiere/prefiere} bailar. {Nuestra} casa {está} lejos de aquí, por eso hoy {venimos} en coche. Las entradas {cuestan} solo tres euros.',
    topics: ['mucho-poco', 'adjetivos', 'adjetivos', 'e-ie', 'e-ie', 'posesivos', 'estar', 'e-ie', 'o-ue'],
  },
  {
    id: 'hse', kind: 'cloze',
    es: 'Completa el texto.', de: 'Ergänze den Text mit hay oder der passenden Form von ser oder estar.',
    title: 'Mi instituto',
    text: 'Mi instituto {es|hay, ser oder estar} bastante grande y moderno. {Está|hay, ser oder estar} en el centro de la ciudad, cerca {del|de + el} parque. En el instituto {hay|hay, ser oder estar} una biblioteca y un gimnasio. La biblioteca {es|hay, ser oder estar} muy tranquila y {está|hay, ser oder estar} al lado de la cafetería. En la cafetería {hay|hay, ser oder estar} bocadillos y refrescos. Los profesores {son|hay, ser oder estar} simpáticos, pero la profesora de Matemáticas {es|hay, ser oder estar} un poco estricta.',
    topics: ['ser-estar-hay', 'ser-estar-hay', 'del-al', 'ser-estar-hay', 'ser-estar-hay', 'ser-estar-hay', 'ser-estar-hay', 'ser-estar-hay', 'ser-estar-hay'],
  },
  {
    id: 'poses', kind: 'cloze',
    es: 'Completa la carta.', de: 'Ergänze die Possessivbegleiter. In Klammern steht, wem etwas gehört.',
    title: 'Una carta a Marta',
    text: 'Hola, Marta: Te escribo desde la casa de {mi|yo} tía. {Su|ella} casa es grande y {sus|ella} gatos son muy simpáticos. {Nuestros|nosotros} primos viven cerca de aquí. ¿Cómo está {tu|tú} familia? ¿Y {tus|tú} amigos? Mañana vemos a {nuestra|nosotros} profesora de Español en el museo.',
    topics: ['posesivos', 'posesivos', 'posesivos', 'posesivos', 'posesivos', 'posesivos', 'posesivos'],
  },
  {
    id: 'deart', kind: 'gap', topic: 'del-al',
    es: 'La preposición de + artículo.', de: 'Ergänze de oder a mit dem passenden Artikel (del, de la, al, a la …).',
    items: [
      ['El cine está cerca ___ estadio.', ['del']],
      ['La profesora ___ clase de Arte es muy simpática.', ['de la']],
      ['La entrada ___ concierto cuesta quince euros.', ['del']],
      ['Los hijos ___ tío Rafa viven en Sevilla.', ['del']],
      ['Mis amigos y yo vamos ___ teatro.', ['al']],
      ['Los jardines ___ catedral son muy bonitos.', ['de la']],
    ],
  },
  // --- Wortschatz ---
  {
    id: 'familia', kind: 'gap', topic: 'voc', article: true,
    es: 'La familia.', de: 'Welche Verwandtschaftsbeziehung ist gemeint? Schreibe das Wort mit Artikel.',
    items: [
      ['El hermano de mi padre es mi ___.', ['el tío', 'tío']],
      ['La madre de mi madre es mi ___.', ['la abuela', 'abuela']],
      ['El hijo de mi tío es mi ___.', ['el primo', 'primo']],
      ['La hermana de mi madre es mi ___.', ['la tía', 'tía']],
      ['Mis padres tienen dos hijas: yo y mi ___.', ['la hermana', 'hermana']],
      ['La hija de mi tía es mi ___.', ['la prima', 'prima']],
    ],
  },
  {
    id: 'pares', kind: 'sel', topic: 'voc',
    es: 'Relaciona palabras.', de: 'Welches Wort aus der Liste gehört zu welchem Wort? Ein Wort bleibt übrig.',
    bank: ['la exposición', 'la música', 'el bar', 'el libro', 'pasear', 'el jamón'],
    items: [['el museo', 'la exposición'], ['el concierto', 'la música'], ['la tapa', 'el bar'], ['la biblioteca', 'el libro'], ['el parque', 'pasear']],
  },
];

// ---------- Teil 3: Schreiben ----------
export const PROBE_WRITE = {
  es: 'Escribe un mensaje a Lucas.', min: 100,
  situacion: 'Lucas, un amigo de Sevilla, pasa un día en tu ciudad. Tú preparas el día y le escribes un mensaje.',
  temas: 'encuentro – restaurante y lugar – comida y bebida – precios – después – preguntas',
  de: 'Dein Freund Lucas aus Sevilla verbringt einen Tag in deiner Stadt. Schreib ihm eine ausführliche Nachricht, in der du den Tag vorbereitest und ihm vorschlägst, wohin ihr zum Essen geht.',
  points: [
    { de: 'wann und wo ihr euch trefft', ok: (t) => /\ba las?\b|\ba la una\b|por la (ma[ñn]ana|tarde)|nos vemos|quedamos/i.test(t) },
    { de: 'wohin ihr zum Essen geht und wo das liegt', ok: (t) => /est[aá] (en|cerca|lejos|al lado)|cerca de|lejos de|al lado de/i.test(t) },
    { de: 'was es dort gibt und was etwas kostet', ok: (t) => /cuest(a|an)|euros?/i.test(t) && /\bhay\b|tiene|tienen|bocadillo|tapas?|queso|jam[oó]n|calamares|refresco|caf[eé]/i.test(t) },
    { de: 'was du dort am liebsten isst oder trinkst und warum', ok: (t) => /prefiero|quiero|pido|tomo|me mola/i.test(t) && /porque|es que/i.test(t) },
    { de: 'was ihr nach dem Essen macht', ok: (t) => /despu[eé]s|luego|por la tarde|m[aá]s tarde/i.test(t) && /vamos|podemos|hacemos|paseamos|visitamos|jugamos|voy/i.test(t) },
    { de: 'mindestens zwei Fragen an Lucas', ok: (t) => (t.match(/¿[^?¿]{3,}\?/g) || []).length >= 2 },
  ],
  selfcheck: [
    'Ich spreche Lucas mit „tú“ an (nicht „vosotros“).',
    'Verben passen zur Person (yo prefiero, el bar tiene, los bocadillos cuestan).',
    'Adjektive und Begleiter passen zum Nomen (la tapa buena, los bocadillos pequeños).',
    'Ich habe Anrede und Gruß am Ende (Hola, Lucas … ¡Hasta luego!).',
    'Ich habe Verbindungswörter benutzt (y, pero, porque, también, después).',
    'Akzente, ¿ … ? und ¡ … ! stimmen.',
  ],
  topics: ['ser-estar-hay', 'e-ie', 'mucho-poco', 'adjetivos'],
};
