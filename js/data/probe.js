// Probeklausur: ein Eintrag mit drei Teilen (Hören, Wortschatz und Grammatik, Schreiben), eigene Situationen.
// Bewusst weit weg von den Vorschlägen zur Leistungsmessung (Briefing 3.2): keine Selbstvorstellung mit Leitpunktkatalog,
// kein Gespräch über Alter, Geschwister und Wohnviertel, keine Wochenendpläne mit querer/poder/tener que/ir,
// kein Städteblog zu hay/ser/estar, kein Surfschul-Text zu Possessiven.
// Der Hörteil nutzt die vorhandenen MP3s und ihre Fragen (kein neues Audio nötig).

export const PROBE_MINUTES = 45;

// ---------- Teil 2: Wortschatz und Grammatik ----------
// Aufgabentypen: sel (Auswahl aus Liste), gap (tippen, mehrere Lösungen möglich), cloze (Text mit {Lösung|Hinweis}), fix (Satz verbessern)
// topic = Grammatik-Station (Verweis in der Auswertung), voc = Wortschatz
export const PROBE_WG = [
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
  {
    id: 'bar', kind: 'cloze', topic: null,
    es: 'Completa el texto.', de: 'Ergänze den Text. In Klammern steht das Verb oder das Wort, das du anpassen musst.',
    title: 'El bar de mi tía',
    text: 'Mi tía Rosa {tiene|tener} un bar pequeño cerca {del|de + el} puerto. {Su|su} bar es muy {famoso|famoso, famosa} por los bocadillos. Cada día {hace|hacer} muchos bocadillos de queso y de jamón. Los bocadillos {cuestan|costar} solo cuatro euros. Mi tía {prefiere|preferir} trabajar por la mañana, porque por la tarde hay {mucho|mucho, mucha} tráfico y {poca|poco, poca} gente. Los turistas son siempre muy simpáticos, y {sus|su} hijos {vienen|venir} a trabajar los sábados.',
    // Station je Lücke (gleiche Reihenfolge wie im Text)
    topics: ['e-ie', 'del-al', 'posesivos', 'adjetivos', 'hacer', 'o-ue', 'e-ie', 'mucho-poco', 'mucho-poco', 'posesivos', 'e-ie'],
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
  {
    id: 'fix', kind: 'fix', topic: null,
    es: 'Corrige el error.', de: 'In jedem Satz steckt ein Fehler. Schreibe den Satz richtig auf.',
    items: [
      ['Mi hermanos son muy simpáticos.', ['Mis hermanos son muy simpáticos.'], 'posesivos'],
      ['El museo es en la plaza.', ['El museo está en la plaza.'], 'ser-estar-hay'],
      ['Los sábados voy a el estadio.', ['Los sábados voy al estadio.'], 'del-al'],
    ],
  },
];

// ---------- Teil 3: Schreiben ----------
export const PROBE_WRITE = {
  es: 'Escribe un mensaje.', min: 45,
  de: 'Dein Freund Lucas aus Sevilla verbringt einen Tag in deiner Stadt. Schreib ihm eine Nachricht, wohin ihr zum Essen geht.',
  points: [
    { de: 'wohin ihr geht und wo das liegt', ok: (t) => /est[aá] (en|cerca|lejos|al lado)|cerca de|lejos de|al lado de/i.test(t) },
    { de: 'was es dort gibt und was etwas kostet', ok: (t) => /cuest(a|an)|euros?/i.test(t) && /\bhay\b|tiene|tienen|bocadillo|tapas?|queso|jam[oó]n|calamares|refresco|caf[eé]/i.test(t) },
    { de: 'was du dort am liebsten isst oder trinkst', ok: (t) => /prefiero|quiero|pido|tomo|como\b|me mola/i.test(t) },
  ],
  selfcheck: [
    'Ich spreche Lucas mit „tú“ an (nicht „vosotros“).',
    'Verben passen zur Person (yo quiero, el bar tiene, los bocadillos cuestan).',
    'Adjektive und Begleiter passen zum Nomen (la tapa buena, los bocadillos pequeños).',
    'Ich habe Verbindungswörter benutzt (y, pero, porque, también).',
    'Akzente, ¿ … ? und ¡ … ! stimmen.',
  ],
  topics: ['ser-estar-hay', 'e-ie', 'mucho-poco', 'adjetivos'],
};
