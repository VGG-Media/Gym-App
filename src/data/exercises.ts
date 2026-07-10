import type { Exercise, MuscleGroup, Equipment, Difficulty, ExerciseKind } from '../types'

function ex(
  id: string,
  name: string,
  muscle: MuscleGroup,
  equipment: Equipment,
  difficulty: Difficulty,
  instructions: string[],
  opts: { secondary?: MuscleGroup[]; tip?: string; kind?: ExerciseKind } = {},
): Exercise {
  return {
    id,
    name,
    muscle,
    equipment,
    difficulty,
    kind: opts.kind ?? 'strength',
    instructions,
    secondary: opts.secondary,
    tip: opts.tip,
  }
}

export const EXERCISES: Exercise[] = [
  // ─── BRUST ────────────────────────────────────────────────────────────────
  ex('bench-press', 'Bankdrücken (Langhantel)', 'chest', 'barbell', 2, [
    'Lege dich flach auf die Bank, Füße fest am Boden, Schulterblätter zusammengezogen.',
    'Greife die Stange etwas breiter als schulterbreit und senke sie kontrolliert zur Brustmitte.',
    'Drücke die Stange explosiv nach oben, ohne die Ellenbogen komplett durchzustrecken.',
  ], { secondary: ['triceps', 'shoulders'], tip: 'Halte leichte Spannung im unteren Rücken und drücke die Füße in den Boden (Leg Drive).' }),
  ex('incline-bench', 'Schrägbankdrücken (Langhantel)', 'chest', 'barbell', 2, [
    'Stelle die Bank auf ca. 30–45° Neigung.',
    'Senke die Stange kontrolliert zur oberen Brust.',
    'Drücke sie zurück nach oben, Ellenbogen leicht unter 90°.',
  ], { secondary: ['shoulders', 'triceps'], tip: 'Je steiler die Bank, desto mehr arbeitet die vordere Schulter.' }),
  ex('db-bench', 'Kurzhantel-Bankdrücken', 'chest', 'dumbbell', 1, [
    'Halte je eine Kurzhantel über der Brust, Handflächen zeigen nach vorne.',
    'Senke die Hanteln tief und kontrolliert neben die Brust.',
    'Drücke sie in einem leichten Bogen wieder zusammen nach oben.',
  ], { secondary: ['triceps', 'shoulders'], tip: 'Größere Bewegungsamplitude als mit der Langhantel – nutze sie für maximale Dehnung.' }),
  ex('incline-db-bench', 'Schrägbank Kurzhanteldrücken', 'chest', 'dumbbell', 1, [
    'Bank auf 30° stellen, Kurzhanteln auf Brusthöhe halten.',
    'Nach oben drücken, bis sich die Hanteln fast berühren.',
    'Langsam und kontrolliert absenken.',
  ], { secondary: ['shoulders', 'triceps'] }),
  ex('chest-fly', 'Fliegende (Kurzhantel)', 'chest', 'dumbbell', 1, [
    'Rücklings auf der Bank, Hanteln über der Brust, Ellenbogen leicht gebeugt.',
    'Öffne die Arme weit zur Seite, bis du eine Dehnung in der Brust spürst.',
    'Führe die Hanteln in einer Bogenbewegung wieder zusammen.',
  ], { tip: 'Stell dir vor, du umarmst einen großen Baum – die Ellenbogen bleiben starr.' }),
  ex('cable-fly', 'Cable Fly (Kabelzug)', 'chest', 'cable', 1, [
    'Stelle beide Rollen auf Brusthöhe und mache einen Schritt nach vorne.',
    'Führe die Griffe mit leicht gebeugten Ellenbogen vor der Brust zusammen.',
    'Lasse sie kontrolliert zurück, ohne die Spannung zu verlieren.',
  ], { tip: 'Konstante Spannung – das ist der große Vorteil gegenüber Kurzhanteln.' }),
  ex('pec-deck', 'Butterfly (Maschine)', 'chest', 'machine', 1, [
    'Sitzhöhe so einstellen, dass die Griffe auf Brusthöhe sind.',
    'Führe die Arme nach vorne zusammen und drücke die Brust bewusst an.',
    'Langsam öffnen, ohne dass die Gewichte aufliegen.',
  ]),
  ex('pushup', 'Liegestütze', 'chest', 'bodyweight', 1, [
    'Hände etwas breiter als schulterbreit, Körper bildet eine gerade Linie.',
    'Senke die Brust bis kurz über den Boden.',
    'Drücke dich kraftvoll wieder nach oben.',
  ], { secondary: ['triceps', 'core'], tip: 'Spanne Bauch und Po an, um ein Durchhängen der Hüfte zu vermeiden.' }),
  ex('dips-chest', 'Dips (Brustversion)', 'chest', 'bodyweight', 3, [
    'Stütze dich auf die Barren, Oberkörper leicht nach vorne gelehnt.',
    'Senke dich ab, bis die Oberarme parallel zum Boden sind.',
    'Drücke dich zurück nach oben, Brust bleibt vorgeneigt.',
  ], { secondary: ['triceps', 'shoulders'] }),
  ex('machine-press', 'Brustpresse (Maschine)', 'chest', 'machine', 1, [
    'Griffe auf Brusthöhe einstellen, Rücken fest ans Polster.',
    'Drücke die Griffe nach vorne, ohne die Ellenbogen zu überstrecken.',
    'Kontrolliert zurückführen.',
  ]),

  // ─── RÜCKEN ───────────────────────────────────────────────────────────────
  ex('deadlift', 'Kreuzheben (Langhantel)', 'back', 'barbell', 3, [
    'Stange über der Fußmitte, hüftbreiter Stand, Griff außerhalb der Beine.',
    'Rücken gerade, Brust raus – hebe die Stange durch Streckung von Hüfte und Knien.',
    'Oben Hüfte ganz strecken, dann kontrolliert absenken.',
  ], { secondary: ['legs', 'glutes', 'core'], tip: 'Die Stange bleibt während der gesamten Bewegung nah am Körper.' }),
  ex('pullup', 'Klimmzüge', 'back', 'bodyweight', 3, [
    'Greife die Stange etwas breiter als schulterbreit im Obergriff.',
    'Ziehe dich hoch, bis das Kinn über der Stange ist.',
    'Lasse dich langsam und vollständig wieder ab.',
  ], { secondary: ['biceps'], tip: 'Denke daran, die Ellenbogen zur Hüfte zu ziehen statt dich hochzuziehen.' }),
  ex('lat-pulldown', 'Latzug', 'back', 'cable', 1, [
    'Breiter Obergriff, Oberkörper minimal zurückgelehnt.',
    'Ziehe die Stange zur oberen Brust und führe die Ellenbogen nach unten.',
    'Langsam zurücklassen, Schultern am Ende lang werden lassen.',
  ], { secondary: ['biceps'] }),
  ex('barbell-row', 'Langhantelrudern', 'back', 'barbell', 2, [
    'Hüfte nach hinten schieben, Oberkörper ca. 45° vorgebeugt, Rücken gerade.',
    'Ziehe die Stange zum unteren Bauch.',
    'Kontrolliert absenken, ohne den Rücken einzurunden.',
  ], { secondary: ['biceps', 'core'] }),
  ex('db-row', 'Einarmiges Kurzhantelrudern', 'back', 'dumbbell', 1, [
    'Ein Knie und eine Hand auf der Bank abstützen, Rücken gerade.',
    'Ziehe die Hantel zur Hüfte, Ellenbogen nah am Körper.',
    'Langsam absenken und die Schulter am Ende hängen lassen.',
  ], { secondary: ['biceps'] }),
  ex('seated-row', 'Rudern am Kabel (sitzend)', 'back', 'cable', 1, [
    'Aufrecht sitzen, Knie leicht gebeugt, enger Griff.',
    'Ziehe den Griff zum Bauch, Schulterblätter zusammen.',
    'Arme wieder strecken, Oberkörper bleibt stabil.',
  ], { secondary: ['biceps'] }),
  ex('tbar-row', 'T-Bar Rudern', 'back', 'barbell', 2, [
    'Über der Stange stehen, Griff unter der Brust fassen.',
    'Oberkörper vorgebeugt halten und die Stange zur Brust ziehen.',
    'Kontrolliert absenken.',
  ], { secondary: ['biceps'] }),
  ex('face-pull', 'Face Pulls', 'back', 'cable', 1, [
    'Seil auf Augenhöhe einstellen, beidhändig greifen.',
    'Ziehe das Seil zum Gesicht und rotiere die Hände nach außen.',
    'Langsam zurück – Fokus auf hintere Schulter und oberen Rücken.',
  ], { secondary: ['shoulders'], tip: 'Perfekt für gesunde Schultern – lieber leicht und sauber ausführen.' }),
  ex('hyperextension', 'Rückenstrecker (Hyperextension)', 'back', 'bodyweight', 1, [
    'Hüfte auf dem Polster, Füße fixiert, Arme vor der Brust.',
    'Senke den Oberkörper kontrolliert ab.',
    'Richte dich auf, bis der Körper eine Linie bildet – nicht überstrecken.',
  ], { secondary: ['glutes', 'core'] }),
  ex('rack-pull', 'Rack Pulls', 'back', 'barbell', 2, [
    'Stange im Rack auf Kniehöhe ablegen.',
    'Wie beim Kreuzheben greifen und die Hüfte strecken.',
    'Kontrolliert auf die Ablage zurückführen.',
  ], { secondary: ['glutes', 'core'] }),

  // ─── BEINE ────────────────────────────────────────────────────────────────
  ex('squat', 'Kniebeugen (Langhantel)', 'legs', 'barbell', 3, [
    'Stange auf dem oberen Trapez ablegen, schulterbreiter Stand.',
    'Beuge Hüfte und Knie gleichzeitig, bis die Oberschenkel mindestens parallel sind.',
    'Drücke dich über die ganze Fußfläche kraftvoll nach oben.',
  ], { secondary: ['glutes', 'core'], tip: 'Knie folgen der Fußspitzenrichtung – Blick nach vorne, Brust stolz.' }),
  ex('front-squat', 'Frontkniebeugen', 'legs', 'barbell', 3, [
    'Stange vorne auf den Schultern ablegen, Ellenbogen hoch.',
    'Tief beugen, Oberkörper bleibt aufrechter als bei der Backsquat.',
    'Kraftvoll aufstehen.',
  ], { secondary: ['core', 'glutes'] }),
  ex('leg-press', 'Beinpresse', 'legs', 'machine', 1, [
    'Füße schulterbreit auf der Plattform, unterer Rücken bleibt am Polster.',
    'Senke das Gewicht, bis die Knie ca. 90° erreichen.',
    'Drücke es zurück, ohne die Knie durchzustrecken.',
  ], { secondary: ['glutes'] }),
  ex('romanian-dl', 'Rumänisches Kreuzheben', 'legs', 'barbell', 2, [
    'Stange vor der Hüfte, Knie leicht gebeugt.',
    'Schiebe die Hüfte nach hinten und senke die Stange am Bein entlang.',
    'Bei Dehnung im Beinbizeps Hüfte wieder nach vorne strecken.',
  ], { secondary: ['glutes', 'back'], tip: 'Das ist eine Hüftbewegung, keine Kniebeuge – die Schienbeine bleiben senkrecht.' }),
  ex('lunges', 'Ausfallschritte', 'legs', 'dumbbell', 1, [
    'Aufrecht stehen, Kurzhanteln in den Händen.',
    'Großer Schritt nach vorne, hinteres Knie Richtung Boden senken.',
    'Kraftvoll zurückdrücken und Seite wechseln.',
  ], { secondary: ['glutes', 'core'] }),
  ex('bulgarian-split', 'Bulgarian Split Squats', 'legs', 'dumbbell', 2, [
    'Hinteren Fuß auf einer Bank ablegen.',
    'Vorderes Bein tief beugen, Oberkörper leicht vorgeneigt.',
    'Über die Ferse wieder nach oben drücken.',
  ], { secondary: ['glutes'], tip: 'Brutal effektiv – Balance zählt, starte ohne Zusatzgewicht.' }),
  ex('leg-extension', 'Beinstrecker', 'legs', 'machine', 1, [
    'Schienbeinpolster auf Höhe der Knöchel einstellen.',
    'Strecke die Beine vollständig und halte kurz.',
    'Langsam absenken, ohne das Gewicht abzulegen.',
  ]),
  ex('leg-curl', 'Beinbeuger (liegend)', 'legs', 'machine', 1, [
    'Bäuchlings auf die Maschine, Polster über den Fersen.',
    'Ziehe die Fersen Richtung Po.',
    'Kontrolliert zurückführen.',
  ]),
  ex('calf-raise', 'Wadenheben (stehend)', 'legs', 'machine', 1, [
    'Fußballen auf der Kante, Fersen hängen frei.',
    'Drücke dich so hoch wie möglich auf die Zehenspitzen.',
    'Fersen tief absenken für volle Dehnung.',
  ], { tip: 'Ganz oben 1–2 Sekunden halten – Waden brauchen Zeit unter Spannung.' }),
  ex('goblet-squat', 'Goblet Squat', 'legs', 'kettlebell', 1, [
    'Kettlebell oder Kurzhantel vor der Brust halten.',
    'Tief in die Hocke gehen, Ellenbogen innen an den Knien.',
    'Aufrecht wieder hochdrücken.',
  ], { secondary: ['glutes', 'core'] }),
  ex('hack-squat', 'Hackenschmidt-Maschine', 'legs', 'machine', 2, [
    'Schultern unter die Polster, Füße mittig auf der Plattform.',
    'Tief beugen, Rücken bleibt an der Lehne.',
    'Kraftvoll nach oben drücken.',
  ], { secondary: ['glutes'] }),

  // ─── PO / GLUTES ──────────────────────────────────────────────────────────
  ex('hip-thrust', 'Hip Thrusts (Langhantel)', 'glutes', 'barbell', 2, [
    'Oberer Rücken auf der Bank, Stange auf der Hüfte (Polster nutzen).',
    'Drücke die Hüfte nach oben, bis der Körper eine Linie bildet.',
    'Po oben maximal anspannen, dann langsam absenken.',
  ], { secondary: ['legs'], tip: 'Kinn zur Brust und Rippen unten halten – kein Hohlkreuz.' }),
  ex('glute-bridge', 'Glute Bridge', 'glutes', 'bodyweight', 1, [
    'Rücklings auf den Boden, Füße aufgestellt.',
    'Hüfte nach oben drücken und Po anspannen.',
    'Langsam absenken, ohne ganz abzulegen.',
  ]),
  ex('cable-kickback', 'Cable Kickbacks', 'glutes', 'cable', 1, [
    'Fußschlaufe am tiefen Kabelzug befestigen.',
    'Bein gestreckt nach hinten führen, Po anspannen.',
    'Kontrolliert zurück, ohne Schwung.',
  ]),
  ex('abduction', 'Abduktion (Maschine)', 'glutes', 'machine', 1, [
    'Aufrecht sitzen, Beine gegen die Polster drücken.',
    'Öffne die Beine so weit wie möglich.',
    'Langsam schließen, Spannung halten.',
  ]),

  // ─── SCHULTERN ────────────────────────────────────────────────────────────
  ex('ohp', 'Schulterdrücken (Langhantel)', 'shoulders', 'barbell', 2, [
    'Stange auf Schlüsselbeinhöhe, Griff etwas breiter als schulterbreit.',
    'Drücke die Stange senkrecht über den Kopf.',
    'Kopf am Ende leicht durch die Arme schieben, dann kontrolliert absenken.',
  ], { secondary: ['triceps', 'core'], tip: 'Po und Bauch fest anspannen, um ein Hohlkreuz zu vermeiden.' }),
  ex('db-shoulder-press', 'Schulterdrücken (Kurzhantel)', 'shoulders', 'dumbbell', 1, [
    'Aufrecht sitzen, Hanteln auf Schulterhöhe.',
    'Drücke beide Hanteln über den Kopf zusammen.',
    'Langsam auf Ohrhöhe absenken.',
  ], { secondary: ['triceps'] }),
  ex('lateral-raise', 'Seitheben', 'shoulders', 'dumbbell', 1, [
    'Hanteln seitlich am Körper, Ellenbogen minimal gebeugt.',
    'Hebe die Arme seitlich bis auf Schulterhöhe.',
    'Betont langsam wieder absenken.',
  ], { tip: 'Leichtes Gewicht, perfekte Technik – führe die Bewegung mit den Ellenbogen an.' }),
  ex('rear-delt-fly', 'Reverse Flys (vorgebeugt)', 'shoulders', 'dumbbell', 1, [
    'Oberkörper vorgebeugt, Rücken gerade, Hanteln unter der Brust.',
    'Öffne die Arme seitlich nach oben.',
    'Langsam zurückführen.',
  ], { secondary: ['back'] }),
  ex('front-raise', 'Frontheben', 'shoulders', 'dumbbell', 1, [
    'Hanteln vor den Oberschenkeln halten.',
    'Hebe die Arme gestreckt nach vorne auf Schulterhöhe.',
    'Kontrolliert absenken.',
  ]),
  ex('arnold-press', 'Arnold Press', 'shoulders', 'dumbbell', 2, [
    'Hanteln vor der Brust, Handflächen zeigen zu dir.',
    'Beim Hochdrücken die Handgelenke nach außen rotieren.',
    'Umgekehrt wieder absenken.',
  ], { secondary: ['triceps'] }),
  ex('upright-row', 'Aufrechtes Rudern', 'shoulders', 'barbell', 2, [
    'Stange schulterbreit vor der Hüfte greifen.',
    'Ziehe sie eng am Körper bis auf Brusthöhe, Ellenbogen führen.',
    'Langsam absenken.',
  ], { secondary: ['back'] }),
  ex('shrugs', 'Shrugs (Nackenziehen)', 'shoulders', 'dumbbell', 1, [
    'Schwere Hanteln seitlich halten.',
    'Ziehe die Schultern gerade nach oben Richtung Ohren.',
    'Oben kurz halten, dann absenken.',
  ], { secondary: ['back'] }),

  // ─── BIZEPS ───────────────────────────────────────────────────────────────
  ex('bb-curl', 'Langhantel-Curls', 'biceps', 'barbell', 1, [
    'Schulterbreiter Untergriff, Ellenbogen am Körper.',
    'Curle die Stange zur Brust, ohne Schwung zu holen.',
    'Langsam und vollständig absenken.',
  ], { tip: 'Die Ellenbogen bleiben wie festgenagelt an der Seite.' }),
  ex('db-curl', 'Kurzhantel-Curls', 'biceps', 'dumbbell', 1, [
    'Hanteln seitlich, Handflächen nach vorne.',
    'Curle beide (oder wechselseitig) nach oben.',
    'Kontrolliert absenken, Arm ganz strecken.',
  ]),
  ex('hammer-curl', 'Hammer Curls', 'biceps', 'dumbbell', 1, [
    'Neutraler Griff (Daumen nach oben).',
    'Curle die Hanteln nach oben, Handgelenke bleiben neutral.',
    'Langsam absenken.',
  ], { tip: 'Trainiert auch den Brachialis – gut für dickere Oberarme.' }),
  ex('preacher-curl', 'Scott Curls (Preacher)', 'biceps', 'machine', 1, [
    'Oberarme fest auf das Schrägpolster legen.',
    'Curle das Gewicht nach oben.',
    'Betont langsam absenken – nicht ganz strecken unter Last.',
  ]),
  ex('cable-curl', 'Kabel-Curls', 'biceps', 'cable', 1, [
    'Gerade Stange am tiefen Kabelzug greifen.',
    'Curlen mit konstanter Spannung.',
    'Langsam zurücklassen.',
  ]),
  ex('incline-curl', 'Schrägbank-Curls', 'biceps', 'dumbbell', 2, [
    'Rücklings auf der Schrägbank, Arme hängen lang.',
    'Curle die Hanteln ohne die Ellenbogen nach vorne zu bewegen.',
    'Volle Streckung unten – maximale Dehnung.',
  ]),

  // ─── TRIZEPS ──────────────────────────────────────────────────────────────
  ex('pushdown', 'Trizepsdrücken am Kabel', 'triceps', 'cable', 1, [
    'Stange oder Seil am hohen Kabelzug, Ellenbogen am Körper.',
    'Drücke das Gewicht nach unten bis zur vollen Streckung.',
    'Kontrolliert nach oben zurücklassen.',
  ]),
  ex('skull-crusher', 'French Press (Skull Crusher)', 'triceps', 'barbell', 2, [
    'Rücklings auf der Bank, SZ-Stange über der Stirn.',
    'Beuge nur die Ellenbogen und senke die Stange zur Stirn.',
    'Kraftvoll wieder strecken.',
  ], { tip: 'Ellenbogen zeigen konstant zur Decke – nicht nach außen wandern lassen.' }),
  ex('overhead-ext', 'Überkopf-Trizepsstrecken', 'triceps', 'dumbbell', 1, [
    'Eine Hantel mit beiden Händen über dem Kopf halten.',
    'Senke sie hinter den Kopf ab.',
    'Strecke die Arme wieder vollständig.',
  ]),
  ex('dips-triceps', 'Dips (Trizepsversion)', 'triceps', 'bodyweight', 2, [
    'Aufrechter Oberkörper an den Barren.',
    'Ellenbogen eng am Körper beugen.',
    'Kraftvoll hochdrücken bis zur Streckung.',
  ], { secondary: ['chest', 'shoulders'] }),
  ex('close-grip-bench', 'Enges Bankdrücken', 'triceps', 'barbell', 2, [
    'Schulterbreiter Griff auf der Flachbank.',
    'Stange zur unteren Brust senken, Ellenbogen eng.',
    'Explosiv hochdrücken.',
  ], { secondary: ['chest', 'shoulders'] }),
  ex('kickback', 'Trizeps-Kickbacks', 'triceps', 'dumbbell', 1, [
    'Vorgebeugt, Oberarm parallel zum Boden fixiert.',
    'Strecke den Unterarm nach hinten.',
    'Langsam zurückbeugen.',
  ]),

  // ─── CORE / BAUCH ─────────────────────────────────────────────────────────
  ex('plank', 'Plank (Unterarmstütz)', 'core', 'bodyweight', 1, [
    'Unterarme auf den Boden, Körper bildet eine gerade Linie.',
    'Bauch und Po fest anspannen.',
    'Position halten, ruhig weiteratmen.',
  ], { kind: 'time', tip: 'Qualität vor Dauer – lieber 30 s perfekt als 2 min durchgehangen.' }),
  ex('crunch', 'Crunches', 'core', 'bodyweight', 1, [
    'Rücklings, Füße aufgestellt, Hände an den Schläfen.',
    'Rolle Kopf und Schultern Richtung Knie.',
    'Langsam abrollen, Spannung halten.',
  ]),
  ex('leg-raise', 'Beinheben (hängend)', 'core', 'bodyweight', 2, [
    'An die Klimmzugstange hängen.',
    'Hebe die gestreckten Beine bis zur Waagerechten oder höher.',
    'Ohne Schwung kontrolliert absenken.',
  ]),
  ex('russian-twist', 'Russian Twists', 'core', 'bodyweight', 1, [
    'Sitzend, Oberkörper zurückgelehnt, Füße optional angehoben.',
    'Rotiere den Oberkörper mit Gewicht abwechselnd zu beiden Seiten.',
    'Kontrollierte Rotation aus der Körpermitte.',
  ]),
  ex('ab-wheel', 'Ab-Roller', 'core', 'other', 3, [
    'Kniend, Roller unter den Schultern.',
    'Rolle so weit nach vorne wie kontrollierbar.',
    'Aus der Bauchspannung zurückziehen.',
  ], { tip: 'Kein Hohlkreuz! Nur so weit rollen, wie du die Spannung halten kannst.' }),
  ex('cable-crunch', 'Kabel-Crunches', 'core', 'cable', 1, [
    'Kniend vor dem hohen Kabelzug, Seil neben dem Kopf.',
    'Rolle den Oberkörper Richtung Knie ein.',
    'Langsam aufrichten.',
  ]),
  ex('side-plank', 'Seitstütz', 'core', 'bodyweight', 1, [
    'Seitlich auf den Unterarm stützen, Füße gestapelt.',
    'Hüfte anheben, Körper bildet eine Linie.',
    'Halten, dann Seite wechseln.',
  ], { kind: 'time' }),
  ex('mountain-climber', 'Mountain Climbers', 'core', 'bodyweight', 1, [
    'Liegestützposition einnehmen.',
    'Ziehe die Knie abwechselnd schnell zur Brust.',
    'Hüfte bleibt tief und stabil.',
  ], { kind: 'time', secondary: ['cardio'] }),

  // ─── CARDIO ───────────────────────────────────────────────────────────────
  ex('treadmill', 'Laufband', 'cardio', 'cardio', 1, [
    'Wähle Tempo und Steigung nach deinem Ziel.',
    'Aufrechte Haltung, Blick nach vorne.',
    'Zum Abschluss 2–3 Minuten locker auslaufen.',
  ], { kind: 'cardio' }),
  ex('cycling', 'Fahrrad / Spinning', 'cardio', 'cardio', 1, [
    'Sattelhöhe: Bein fast gestreckt am tiefsten Punkt.',
    'Halte eine gleichmäßige Trittfrequenz (80–100 U/min).',
    'Intervalle für extra Intensität.',
  ], { kind: 'cardio' }),
  ex('rowing', 'Rudergerät', 'cardio', 'cardio', 2, [
    'Reihenfolge: Beine – Rücken – Arme, zurück umgekehrt.',
    'Kraft kommt primär aus den Beinen.',
    'Rücken bleibt lang und stabil.',
  ], { kind: 'cardio', secondary: ['back', 'legs'] }),
  ex('elliptical', 'Crosstrainer', 'cardio', 'cardio', 1, [
    'Ganzkörperbewegung mit Armen und Beinen.',
    'Gleichmäßiges, flüssiges Tempo halten.',
    'Widerstand nach Trainingsziel wählen.',
  ], { kind: 'cardio' }),
  ex('stairmaster', 'Stepper / Stairmaster', 'cardio', 'cardio', 2, [
    'Aufrecht bleiben, nicht aufstützen.',
    'Ganze Fußfläche aufsetzen.',
    'Tempo so wählen, dass du es durchhältst.',
  ], { kind: 'cardio', secondary: ['legs', 'glutes'] }),
  ex('jump-rope', 'Seilspringen', 'cardio', 'other', 2, [
    'Auf den Fußballen federn, Ellenbogen nah am Körper.',
    'Das Seil aus den Handgelenken drehen.',
    'Klein und schnell springen.',
  ], { kind: 'cardio' }),
  ex('burpees', 'Burpees', 'cardio', 'bodyweight', 2, [
    'Aus dem Stand in die Liegestützposition springen.',
    'Liegestütz, dann Füße zur Brust ziehen.',
    'Explosiv nach oben springen.',
  ], { kind: 'time', secondary: ['fullbody'] }),
  ex('hiit-sprints', 'HIIT Sprints', 'cardio', 'cardio', 3, [
    'Gründlich aufwärmen!',
    '20–30 s Vollgas, dann 60–90 s locker.',
    '6–10 Runden wiederholen.',
  ], { kind: 'cardio' }),

  // ─── GANZKÖRPER / FUNKTIONELL ─────────────────────────────────────────────
  ex('kb-swing', 'Kettlebell Swings', 'fullbody', 'kettlebell', 2, [
    'Kettlebell beidhändig, Hüfte nach hinten schieben.',
    'Explosiv die Hüfte strecken – die Kettlebell schwingt auf Brusthöhe.',
    'Die Kraft kommt aus der Hüfte, nicht aus den Armen.',
  ], { secondary: ['glutes', 'core'], tip: 'Der König der Hüftexplosivität – Po am obersten Punkt maximal anspannen.' }),
  ex('thruster', 'Thrusters', 'fullbody', 'barbell', 3, [
    'Frontkniebeuge mit der Stange auf den Schultern.',
    'Aus der Aufwärtsbewegung die Stange direkt über den Kopf drücken.',
    'Absenken und flüssig wiederholen.',
  ], { secondary: ['legs', 'shoulders'] }),
  ex('clean-press', 'Clean & Press', 'fullbody', 'barbell', 3, [
    'Stange explosiv vom Boden auf die Schultern ziehen (Clean).',
    'Kurz stabilisieren.',
    'Über den Kopf drücken und kontrolliert ablassen.',
  ], { secondary: ['legs', 'shoulders', 'back'] }),
  ex('farmers-walk', 'Farmers Walk', 'fullbody', 'dumbbell', 1, [
    'Schwere Hanteln oder Kettlebells seitlich greifen.',
    'Aufrecht und mit stolzer Brust gehen.',
    'Strecke oder Zeit absolvieren.',
  ], { kind: 'time', secondary: ['core', 'back'], tip: 'Simpel, aber einer der besten Griffkraft- und Core-Builder überhaupt.' }),
  ex('sled-push', 'Schlittenschieben', 'fullbody', 'other', 2, [
    'Arme gestreckt oder gebeugt am Schlitten.',
    'Tiefe Position, kleine explosive Schritte.',
    'Vorgegebene Strecke schieben.',
  ], { kind: 'time', secondary: ['legs', 'cardio'] }),
  ex('wall-ball', 'Wall Balls', 'fullbody', 'other', 2, [
    'Medizinball vor der Brust, tiefe Kniebeuge.',
    'Explosiv aufstehen und den Ball an die Zielmarkierung werfen.',
    'Auffangen und direkt in die nächste Wiederholung.',
  ], { secondary: ['legs', 'shoulders'] }),
]

export const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  chest: 'Brust',
  back: 'Rücken',
  legs: 'Beine',
  shoulders: 'Schultern',
  biceps: 'Bizeps',
  triceps: 'Trizeps',
  core: 'Core',
  glutes: 'Po',
  cardio: 'Cardio',
  fullbody: 'Ganzkörper',
}

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  barbell: 'Langhantel',
  dumbbell: 'Kurzhantel',
  machine: 'Maschine',
  cable: 'Kabelzug',
  bodyweight: 'Eigengewicht',
  kettlebell: 'Kettlebell',
  band: 'Band',
  cardio: 'Cardio-Gerät',
  other: 'Sonstiges',
}

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  1: 'Einsteiger',
  2: 'Fortgeschritten',
  3: 'Profi',
}

export function getExercise(id: string, custom: Exercise[] = []): Exercise | undefined {
  return EXERCISES.find((e) => e.id === id) ?? custom.find((e) => e.id === id)
}
