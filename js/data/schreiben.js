// Schreibanlässe: je ein Teilaspekt, bewusst andere Situationen als in den Vorschlägen zur Leistungsmessung.
// Kein Mustertext, sondern Leitpunkte, Redemittel und Selbstcheck.

export const TASKS = [
  {
    id: 'perfil', can: 's1', title: 'Mi perfil', de: 'Ein Profil für einen Online-Sprachclub', min: 35,
    situation: 'Du meldest dich in einem Online-Club an, in dem sich Jugendliche aus verschiedenen Ländern auf Spanisch schreiben. Schreib einen kurzen Profiltext über dich.',
    points: ['wie du heißt und wie alt du bist', 'woher du kommst und wo du wohnst', 'welche Sprachen du sprichst und welche du lernst'],
    phrases: [
      ['Me llamo … / Soy …', 'Ich heiße … / Ich bin …'],
      ['Tengo … años.', 'Ich bin … Jahre alt.'],
      ['Soy de … , pero vivo en …', 'Ich komme aus …, aber ich wohne in …'],
      ['Hablo alemán y un poco de …', 'Ich spreche Deutsch und ein bisschen …'],
      ['Estudio español en el instituto.', 'Ich lerne Spanisch in der Schule.'],
      ['Mi cumpleaños es el … de …', 'Mein Geburtstag ist am …'],
    ],
    check: ['Ich habe alle drei Leitpunkte bearbeitet.', 'Ich habe die Verben richtig konjugiert (me llamo, tengo, soy, vivo, hablo …).', 'Ich habe die Zahlen richtig ausgeschrieben.', 'Ich habe Sätze mit y, pero oder también verbunden.'],
  },
  {
    id: 'familia', can: 's2', title: 'Mi familia', de: 'Eine Nachricht an deine Austauschpartnerin oder deinen Austauschpartner', min: 45,
    situation: 'Deine Austauschpartnerin Lucía aus Valencia kommt bald zu dir. Sie möchte wissen, wer in deiner Familie lebt. Schreib ihr eine Nachricht nur über deine Familie.',
    points: ['wer zu deiner Familie gehört', 'zwei Personen genauer: Name, Alter, wie sie sind', 'ein Haustier oder eine Person, die nicht bei euch wohnt'],
    phrases: [
      ['Hola, Lucía: ¿Qué tal?', 'Hallo Lucía, wie geht\'s?'],
      ['En mi familia somos cuatro: …', 'In meiner Familie sind wir zu viert: …'],
      ['Mi hermano mayor / menor se llama …', 'Mein älterer / jüngerer Bruder heißt …'],
      ['Mi madre es muy simpática, pero un poco estricta.', 'Meine Mutter ist sehr nett, aber ein bisschen streng.'],
      ['Mis abuelos viven en …', 'Meine Großeltern wohnen in …'],
      ['También tenemos un perro / una gata.', 'Wir haben auch einen Hund / eine Katze.'],
      ['¡Hasta pronto! Un beso, …', 'Bis bald! Liebe Grüße, …'],
    ],
    check: ['Ich habe eine Anrede und einen Gruß am Ende.', 'Die Adjektive passen zu den Personen (simpático/simpática, serios …).', 'Ich habe die Possessivbegleiter richtig benutzt (mi/mis, su/sus).', 'Ich habe tener richtig konjugiert (tengo, tiene, tenemos …).'],
  },
  {
    id: 'ficha', can: 's2', title: 'Una persona inventada', de: 'Steckbrief einer erfundenen Person', min: 40,
    situation: 'Für ein Spiel im Spanischkurs erfindet jede und jeder eine Person. Beschreib deine erfundene Person in ganzen Sätzen, damit die anderen sie erraten können.',
    points: ['Name, Alter und wo die Person wohnt', 'wie die Person ist (mindestens drei Adjektive)', 'was sie gern macht oder was sie hat'],
    phrases: [
      ['Mi persona se llama … y tiene … años.', 'Meine Person heißt … und ist … Jahre alt.'],
      ['Vive en un pueblo pequeño cerca de …', 'Sie wohnt in einem kleinen Dorf in der Nähe von …'],
      ['Es muy inteligente y un poco tímido/-a.', 'Er/Sie ist sehr intelligent und ein bisschen schüchtern.'],
      ['Tiene dos hermanas y un gato.', 'Er/Sie hat zwei Schwestern und eine Katze.'],
      ['En su tiempo libre, hace deporte / va al cine.', 'In der Freizeit macht er/sie Sport / geht ins Kino.'],
    ],
    check: ['Ich habe mindestens drei verschiedene Adjektive benutzt.', 'Alle Adjektive sind an die Person angeglichen.', 'Ich habe die 3. Person Singular benutzt (es, tiene, vive, hace, va).', 'Ich habe mindestens einmal además oder también benutzt.'],
  },
  {
    id: 'barrio', can: 's3', title: 'Mi barrio', de: 'Dein Viertel für ein Schulprojekt', min: 50,
    situation: 'Dein Kurs macht eine Ausstellung „Nuestros barrios“ für eine Partnerschule in Spanien. Beschreib dein Viertel oder deinen Ort.',
    points: ['wo dein Viertel oder Ort liegt', 'wie es ist (mindestens zwei Adjektive)', 'was es dort gibt und was nicht'],
    phrases: [
      ['Vivo en …, un barrio de … / un pueblo cerca de …', 'Ich wohne in …, einem Viertel von … / einem Dorf in der Nähe von …'],
      ['Mi barrio está en el norte / sur / centro de …', 'Mein Viertel liegt im Norden / Süden / Zentrum von …'],
      ['Mi barrio es tranquilo / ruidoso / moderno …', 'Mein Viertel ist ruhig / laut / modern …'],
      ['En mi barrio hay un parque, muchas tiendas y …', 'In meinem Viertel gibt es einen Park, viele Geschäfte und …'],
      ['No hay cine, pero el centro está cerca.', 'Es gibt kein Kino, aber das Zentrum ist nah.'],
      ['El instituto está lejos de mi casa.', 'Die Schule ist weit von meinem Haus entfernt.'],
    ],
    check: ['Ich habe ser, estar und hay richtig unterschieden.', 'Nach hay steht kein el/la/los/las.', 'mucho/poco passen zum Substantiv (muchas tiendas, poco tráfico).', 'Ich habe del und al richtig benutzt.'],
  },
  {
    id: 'invitacion', can: 's4', title: 'Una invitación', de: 'Antwort auf eine Einladung mit Gegenvorschlag', min: 45,
    situation: 'Dein Freund Diego schreibt dir: „¿Vienes conmigo al concierto el sábado por la noche?“ Du kannst am Samstag nicht. Antworte ihm und schlag etwas anderes vor.',
    points: ['bedanke dich und sag, dass du nicht kannst', 'erkläre, warum (was musst du machen?)', 'schlag eine andere Aktivität und einen anderen Tag vor'],
    phrases: [
      ['¡Gracias por la invitación!', 'Danke für die Einladung!'],
      ['Lo siento, pero el sábado no puedo.', 'Tut mir leid, aber am Samstag kann ich nicht.'],
      ['Tengo que … (visitar a mi tía / hacer los deberes)', 'Ich muss … (meine Tante besuchen / Hausaufgaben machen)'],
      ['¿Quieres ir al cine / a la piscina el domingo?', 'Willst du am Sonntag ins Kino / ins Schwimmbad gehen?'],
      ['Si quieres, podemos …', 'Wenn du willst, können wir …'],
      ['¿Qué prefieres?', 'Was ist dir lieber?'],
    ],
    check: ['Ich habe poder, querer und tener que + Infinitiv richtig benutzt.', 'Ich habe ir a / al / a la richtig benutzt.', 'Meine Nachricht hat eine Frage am Ende (mit ¿ … ?).', 'Ich habe alle drei Leitpunkte bearbeitet.'],
  },
  {
    id: 'lugar', can: 's4', title: 'Mi lugar favorito', de: 'Ein Post über deinen Lieblingsort', min: 45,
    situation: 'Du machst bei einer Fotoaktion der Partnerschule mit: „Mi lugar favorito“. Schreib einen kurzen Text zu einem Foto von deinem Lieblingsort.',
    points: ['welcher Ort es ist und wo er liegt', 'mit wem du dort bist', 'was ihr dort macht und wie oft'],
    phrases: [
      ['Mi lugar favorito es … porque …', 'Mein Lieblingsort ist …, weil …'],
      ['Está cerca de mi casa / en el centro.', 'Er liegt in der Nähe meines Hauses / im Zentrum.'],
      ['Siempre voy con mis amigos / con mi prima.', 'Ich gehe immer mit meinen Freunden / mit meiner Cousine hin.'],
      ['Normalmente hacemos deporte / hablamos mucho.', 'Normalerweise machen wir Sport / reden viel.'],
      ['A veces / Nunca …', 'Manchmal / Nie …'],
      ['¡Me mola mucho!', 'Das finde ich richtig cool!'],
    ],
    check: ['Ich habe Häufigkeitswörter benutzt (siempre, normalmente, a veces, nunca).', 'Ich habe hacer und ir richtig konjugiert (hago, hacemos, voy, vamos …).', 'Ich habe meine Sätze verbunden (y, pero, porque, además).', 'Ich habe alle drei Leitpunkte bearbeitet.'],
  },
];

export const taskById = (id) => TASKS.find((t) => t.id === id);

// Kleine „Textlupe“: typische Fehler, die sich automatisch finden lassen.
export const LUPE = [
  { re: /\bhay\s+(el|la|los|las)\b/i, msg: 'Nach hay steht kein bestimmter Artikel.', ref: 'Gramática, S. 218/12' },
  { re: /\ba\s+el\b/i, msg: 'a + el wird zu al.', ref: 'Gramática, S. 220/19' },
  { re: /\bde\s+el\b/i, msg: 'de + el wird zu del.', ref: 'Gramática, S. 218/13' },
  { re: /\b(es|son)\s+(en|cerca|lejos)\b/i, msg: 'Wo sich etwas befindet: estar (está/están), nicht ser.', ref: 'Gramática, S. 218/11' },
  { re: /\b(tengo|tiene|tienes|tenemos|tenéis|tienen)\s+de\s+\w+r\b/i, msg: '„müssen“ heißt tener que + Infinitiv.', ref: 'Gramática, S. 219/17' },
  { re: /\b(quieremos|quieréis|tienemos|tienéis|puedemos|puedéis|vienemos|prefieremos)\b/i, msg: 'Bei nosotros und vosotros gibt es keinen Stammwechsel (queremos, tenemos, podemos …).', ref: 'Gramática, S. 217/9 und 219/16' },
  { re: /\b(soy|es|eres)\s+\d+\s+años\b/i, msg: 'Alter wird mit tener angegeben: Tengo 16 años.', ref: 'Lehrbuch, Unidad 2' },
  { re: /\bváis\b/i, msg: 'vais schreibt man ohne Akzent.', ref: 'Gramática, S. 220/18' },
  { re: /\byo\s+(hace|haco)\b/i, msg: 'yo hago (nicht hace).', ref: 'Gramática, S. 220/20' },
];
export const CONNECTORS = ['y', 'pero', 'también', 'además', 'porque', 'normalmente', 'a veces', 'siempre', 'nunca'];
