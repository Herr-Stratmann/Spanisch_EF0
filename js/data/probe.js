// Probeklausur: ein Eintrag mit drei Teilen (Hören, Wortschatz und Grammatik, Schreiben), eigene Situationen.
// Bewusst weit weg von den Vorschlägen zur Leistungsmessung (Briefing 3.2): keine Selbstvorstellung mit Leitpunktkatalog,
// kein Gespräch über Alter, Geschwister und Wohnviertel, keine Wochenendpläne mit querer/poder/tener que/ir,
// kein Städteblog zu hay/ser/estar, kein Surfschul-Text zu Possessiven, kein Geburtstagsdialog.
// Die Aufgaben kommen in den Übungen nicht vor (neue Texte, neue Formate). Der Hörteil nutzt die vorhandenen MP3s und ihre Fragen.

export const PROBE_MINUTES = 75;

// ---------- Teil 2: Wortschatz und Grammatik ----------
// Typen: sel (Auswahl aus Liste), gap (tippen), cloze (Text mit {Lösung|Hinweis}, optional bank), fix (Satz verbessern),
//        forma (Satz aus Bausteinen), tr (umformen)
// topic = Grammatik-Station (Verweis in der Auswertung), 'voc' = Wortschatz
export const PROBE_WG = [
  // --- Wortschatz (kurz) ---
  {
    id: 'ort', kind: 'sel', topic: 'voc',
    es: 'Relaciona.', de: 'Wohin gehst du? Wähle für jeden Satz den passenden Ort.',
    bank: ['la biblioteca', 'la piscina', 'la cafetería', 'el centro comercial', 'el estadio', 'el puerto'],
    items: [
      ['Aquí lees y haces los deberes.', 'la biblioteca'],
      ['Aquí nadas con tus amigos.', 'la piscina'],
      ['Aquí tomas un café o un refresco.', 'la cafetería'],
      ['Aquí hay muchas tiendas.', 'el centro comercial'],
      ['Aquí ves un partido con mucha gente.', 'el estadio'],
    ],
  },
  {
    id: 'contrario', kind: 'gap', topic: 'voc',
    es: 'Escribe lo contrario.', de: 'Schreibe das Gegenteil.',
    items: [
      ['cerca de ≠ ___', ['lejos de', 'lejos']],
      ['antiguo ≠ ___', ['moderno']],
      ['aburrido ≠ ___', ['divertido']],
    ],
  },
  {
    id: 'traduce', kind: 'gap', topic: 'voc', article: true,
    es: 'Traduce.', de: 'Übersetze ins Spanische (Nomen mit Artikel).',
    items: [
      ['das Konzert', ['el concierto']],
      ['die Eintrittskarte', ['la entrada']],
      ['kostenlos', ['gratis']],
    ],
  },
  // --- Grammatik: größere Aufgaben ---
  {
    id: 'bar', kind: 'cloze',
    es: 'Completa el texto.', de: 'Ergänze den Text. In Klammern steht das Verb oder das Wort, das du anpassen musst.',
    title: 'El bar de mi tía',
    text: 'Mi tía Rosa {tiene|tener} un bar pequeño cerca {del|de + el} puerto. {Su|su} bar es muy {famoso|famoso, famosa} por los bocadillos. Cada día {hace|hacer} muchos bocadillos de queso y de jamón. Los bocadillos {cuestan|costar} solo cuatro euros. Mi tía {prefiere|preferir} trabajar por la mañana, porque por la tarde hay {mucho|mucho, mucha} tráfico y {poca|poco, poca} gente. Los turistas son siempre muy simpáticos, y {sus|su} hijos {vienen|venir} a trabajar los sábados.',
    topics: ['e-ie', 'del-al', 'posesivos', 'adjetivos', 'hacer', 'o-ue', 'e-ie', 'mucho-poco', 'mucho-poco', 'posesivos', 'e-ie'],
  },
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
    id: 'fix', kind: 'fix',
    es: 'Corrige el error.', de: 'In jedem Satz steckt ein Fehler. Schreibe den Satz richtig auf.',
    items: [
      ['Las plazas de mi barrio son muy bonitos.', ['Las plazas de mi barrio son muy bonitas.'], 'adjetivos'],
      ['Nosotros estamos de Colombia.', ['Nosotros somos de Colombia.'], 'ser-estar-hay'],
      ['Yo prefero un bocadillo de queso.', ['Yo prefiero un bocadillo de queso.'], 'e-ie'],
      ['En la piscina hay muchas gente.', ['En la piscina hay mucha gente.'], 'mucho-poco'],
      ['Mi madre hacen una tarta de queso.', ['Mi madre hace una tarta de queso.'], 'hacer'],
      ['Quiero ir al cine con mi amigos.', ['Quiero ir al cine con mis amigos.'], 'posesivos'],
    ],
  },
  {
    id: 'forma', kind: 'forma',
    es: 'Formula frases.', de: 'Bilde aus den Bausteinen einen Satz im Präsens. Passe Verben, Artikel und Adjektive an.',
    items: [
      ['nosotros / ir / a + el / parque / por la tarde', ['Nosotros vamos al parque por la tarde.', 'Vamos al parque por la tarde.'], 'ir'],
      ['mi tía / tener / dos / gato / muy simpático', ['Mi tía tiene dos gatos muy simpáticos.'], 'adjetivos'],
      ['los jóvenes / poder / entrar / gratis / el domingo', ['Los jóvenes pueden entrar gratis el domingo.', 'Los jóvenes pueden entrar gratis los domingos.'], 'o-ue'],
      ['yo / probar / los calamares / porque / tener hambre', ['Pruebo los calamares porque tengo hambre.', 'Yo pruebo los calamares porque tengo hambre.', 'Yo pruebo calamares porque tengo hambre.', 'Pruebo calamares porque tengo hambre.'], 'o-ue'],
    ],
  },
  {
    id: 'tr', kind: 'tr',
    es: 'Transforma las frases.', de: 'Schreibe den ganzen Satz neu, wie angegeben.',
    items: [
      ['Mi hermano es simpático y tiene un perro grande.', 'Beginne mit „Mis hermanos …“ (Plural).', ['Mis hermanos son simpáticos y tienen un perro grande.', 'Mis hermanos son simpáticos y tienen unos perros grandes.'], 'ser-estar-hay'],
      ['Yo pongo la mesa y hago los deberes.', 'Schreibe mit „nosotros“.', ['Nosotros ponemos la mesa y hacemos los deberes.', 'Ponemos la mesa y hacemos los deberes.'], 'hacer'],
      ['El parque está lejos del centro.', 'Beginne mit „Los parques …“ (Plural).', ['Los parques están lejos del centro.'], 'estar'],
    ],
  },
  {
    id: 'qa', kind: 'sel',
    es: 'Relaciona.', de: 'Welche Antwort passt zu welcher Frage?',
    bank: ['Cuesta solo cuatro euros.', 'Es muy estricta, pero simpática.', 'Sí, hay uno al lado del museo.', 'Prefiero un refresco.', 'Vamos a la piscina.', 'Mis abuelos viven en Bilbao.'],
    items: [
      ['¿Cuánto cuesta la entrada?', 'Cuesta solo cuatro euros.', 'o-ue'],
      ['¿Cómo es tu profesora?', 'Es muy estricta, pero simpática.', 'adjetivos'],
      ['¿Hay un cine cerca de aquí?', 'Sí, hay uno al lado del museo.', 'ser-estar-hay'],
      ['¿Qué prefieres, un refresco o un café?', 'Prefiero un refresco.', 'e-ie'],
      ['¿Adónde vais después de clase?', 'Vamos a la piscina.', 'ir'],
    ],
  },
  {
    id: 'numeros', kind: 'gap', topic: 'numeros',
    es: 'Escribe con letras.', de: 'Schreibe die Zahl als Wort.',
    items: [
      ['16', ['dieciséis']],
      ['72', ['setenta y dos']],
      ['500', ['quinientos']],
    ],
  },
];

// ---------- Teil 3: Schreiben ----------
export const PROBE_WRITE = {
  es: 'Escribe un mensaje a Lucas.', min: 100,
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
