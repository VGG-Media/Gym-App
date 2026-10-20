# IRONPULSE ⚡ – Gym & Fitness App

**🌐 Live ausprobieren: [vgg-media.github.io/Gym-App](https://vgg-media.github.io/Gym-App/)** – auf dem Handy öffnen und über „Zum Home-Bildschirm hinzufügen" wie eine echte App installieren.

Eine komplette, professionelle Gym- und Fitness-App im dunklen Premium-Design.
Workout-Tracking, Trainingspläne, Ernährung, Fortschritt, Gamification und Tools – alles in einer App, komplett auf Deutsch, alle Daten bleiben lokal auf dem Gerät.

![Tech](https://img.shields.io/badge/React%2018-TypeScript-blue) ![Build](https://img.shields.io/badge/Vite-6-purple) ![PWA](https://img.shields.io/badge/PWA-ready-brightgreen)

---

## ✨ Features

### 🏋️ Training
- **Live-Workout-Modus**: Sätze mit Gewicht × Wiederholungen loggen, abhaken, Workout-Timer läuft mit
- **Automatischer Rest-Timer** nach jedem Satz (±15 s, Skip, Ton + Vibration), überlebt sogar App-Reloads
- **PR-Erkennung in Echtzeit**: neuer Bestwert (geschätztes 1RM nach Epley) wird sofort mit Toast gefeiert 🏆
- **Vorbelegung** mit den Werten des letzten Trainings pro Übung
- **6 professionelle Trainingspläne**: Push/Pull/Legs, Ganzkörper, Oberkörper/Unterkörper, Kraft 5×5, Home-Workout, HIIT/Fettverbrennung, Booty Builder
- **Eigener Plan-Builder** mit Sätzen, Wiederholungsbereichen und Pausenzeiten
- **Workout-Verlauf** mit 4-Wochen-Heatmap, Detailansicht, Wiederholen & Löschen

### 📚 Übungsbibliothek
- **70+ Übungen** mit deutschen Schritt-für-Schritt-Anleitungen, Profi-Tipps, Muskelgruppen, Equipment und Schwierigkeitsgrad
- Suche + Filter nach Muskelgruppe
- **1RM-Verlaufs-Chart** und persönliche Bestwerte pro Übung
- Eigene Übungen anlegbar

### 📈 Fortschritt
- Statistiken: Workouts, Trainingszeit, Gesamtvolumen, Sätze
- **Wochenvolumen-Chart** (8 Wochen) und Rekordliste
- **Körperdaten-Tracking**: Gewicht, Körperfett, Umfänge (Brust, Taille, Hüfte, Bizeps, Oberschenkel) mit Verlaufs-Chart und BMI
- **Gamification**: XP, 10 Level (Rookie → Eisen-Legende), 32 Achievements, Streak-System 🔥

### 🎁 Belohnungssystem (Retention-Loop)
- **3 Tages-Quests** täglich neu (1× Training + 2× Lifestyle) – automatisch getrackt, je +10 🪙
- **Iron-Coins** verdienen durch Workouts (+25), Quests, Truhen, Wochen-Challenges (+75) und Erfolge
- **Belohnungs-Truhe** bei 3/3 Quests mit Zufalls-Belohnung (bis Jackpot 💎)
- **Faire Streak**: Ein Tag zählt mit Workout *oder* 2 erledigten Quests – gesunde Ruhetage brechen die Streak nicht
- **Streak-Schutz** 🛡️ im Shop kaufbar (max. 2) – rettet die Streak automatisch bei einem verpassten Tag (Duolingo-Prinzip)
- **Belohnungs-Shop**: 6 freischaltbare App-Themes (Volt, Ocean, Inferno, Royal, Rosé, Gold) färben die komplette App um
- **Wochen-Challenge** (Wochenziel erreichen) und **Saison-Abzeichen** pro Monat als Sammel-Kollektion 🗓️

### 🍎 Ernährung
- Kalorien-Tagesbilanz mit Fortschrittsring
- **Makro-Tracking** (Protein/Kohlenhydrate/Fett) mit Donut-Chart und Zielen
- **100+ Lebensmittel-Datenbank** (deutsche Lebensmittel inkl. Döner 🌯) + eigene Einträge
- **📸 KI-Foto-Erkennung**: Essen fotografieren → Claude Vision erkennt die Lebensmittel, schätzt Portionen und trägt Kalorien + Makros automatisch ein. Ergebnisse vor dem Übernehmen editierbar (Mengen skalieren die Nährwerte mit). BYOK: eigener Claude API-Schlüssel, bleibt lokal auf dem Gerät (Modell wählbar: Opus 4.8 / Sonnet 5 / Haiku 4.5)
- 4 Mahlzeiten-Kategorien, Tagesnavigation
- **Wasser-Tracker** mit Tagesziel

### 👨‍🍳 Rezepte & Snacks
- **36 erprobte Rezepte** – 14× Frühstück, 16× Abendessen, 6× Snacks – von „3 Minuten“ bis „Wochenend-Projekt“ (Aufwand: Einfach / Mittel / Aufwendiger)
- Mix aus Fitness-Klassikern und **viralen Social-Media-Trends** (Hüttenkäse-Pancakes, Baked Oats, Cottage-Cheese-Flatbread, Smash Burger Tacos, Gurkensalat, Protein Cookie Dough …)
- **Persönlich**: „Für dich“-Empfehlungen nach Ziel (Muskelaufbau, Kraft, Abnehmen, Fit bleiben), Tageszeit und restlichem Kalorienbudget; „🎯 Dein Ziel“-Markierung und Warnung, wenn ein Rezept das Restbudget sprengt
- **Nährwerte automatisch berechnet** aus der Lebensmittel-Datenbank (pro Portion), Portionen-Rechner skaliert alle Zutaten
- **Koch-Modus**: Schritte zum Abhaken, Profi-Tipps, Favoriten ❤️
- **Mit einem Tipp eintragen** – Mahlzeit + Portionen wählen, landet im Ernährungstagebuch
- **Einkaufsliste** 🛒: Zutaten aus Rezepten übernehmen, gleiche Zutaten werden zusammengerechnet, abhaken
- **Hunger zwischendurch?** Snack-Finder nach Lust (Süßhunger, Herzhaft, Unterwegs, Spät abends, Rund ums Training) mit 17 Snack-Ideen zum Direkt-Eintragen
- **10 Tipps gegen Heißhunger** (u. a. nach Empfehlungen des BZfE)
- **Rezept-Tipp des Tages** auf dem Home-Screen, passend zur Tageszeit
- 2 neue Erfolge: „Ab an den Herd“ und „Küchenchef“

### 🧰 Tools
- **BMI-Rechner** mit Einordnung
- **Kalorienbedarfs-Rechner** (Mifflin-St-Jeor + Aktivitätslevel + Ziel) mit Makro-Empfehlung, direkt als Ziel übernehmbar
- **1RM-Rechner** mit Trainingsgewichts-Tabelle (60–95 %)
- **Scheiben-Rechner** mit visueller Hantelbeladung
- **HIIT-Intervall-Timer** (u. a. Tabata-Presets) mit Ton-Signalen
- **Stoppuhr** mit Rundenzeiten

### 🎁 Extras
- **Interaktive App-Tour** 🧭: Spotlight-Erklärfunktion, die nach dem Onboarding automatisch alle Funktionen Schritt für Schritt direkt in der App zeigt (13 Schritte, jederzeit neu startbar unter Mehr → Hilfe)
- **Täglicher Motivationsspruch** (90+ deutsche Zitate, deterministisch pro Tag)
- Onboarding mit persönlichen Zielen und automatischer Kalorien-/Makro-Berechnung
- Konfetti + Zusammenfassung nach jedem Workout
- **Backup-Export/-Import** als JSON, kompletter Reset möglich
- PWA-Manifest – als App auf dem Homescreen installierbar
- Alle Daten bleiben **lokal** (localStorage), kein Account nötig 🔒

## 🎨 Design

- Dunkles Premium-Design: Near-Black-Basis (`#0B0B10`) mit Volt-Lime-Akzent (`#C6FF3E`)
- Inter Variable (lokal gebundelt), große Zahlen-Typografie für Statistiken
- Charts nach Datenvisualisierungs-Richtlinien: validierte, farbfehlsichtigkeits-sichere Palette, Hover-Tooltips, ruhige Gridlines
- Mobile-first (optimiert für Smartphones), auf dem Desktop als zentrierte App-Ansicht mit Ambient-Glow

## 🚀 Entwicklung

```bash
npm install       # Abhängigkeiten installieren
npm run dev       # Dev-Server (http://localhost:5173)
npm run build     # Produktions-Build nach dist/
npm run preview   # Produktions-Build lokal testen
```

**Tech-Stack:** React 18 · TypeScript (strict) · Vite 6 · Zustand (persistenter Store) · eigene SVG-Charts · kein Backend

## 📁 Struktur

```
src/
├── App.tsx              # Shell, Tab-Navigation, Modus-Umschaltung
├── types.ts             # Zentrale Typdefinitionen
├── data/                # Übungen, Pläne, Zitate, Achievements, Lebensmittel, Rezepte
├── store/store.ts       # Persistenter Zustand-Store (Workouts, PRs, XP, …)
├── utils/calc.ts        # Formeln (1RM, BMI, TDEE, Streaks) & Formatierung
├── utils/recipes.ts     # Rezept-Nährwerte, Ziel-Abgleich, Rezept des Tages
├── components/          # UI-Bausteine, Icons, Charts, Übungs-Picker
├── screens/             # Dashboard, Training, Live-Workout, Übungen,
│                        # Fortschritt, Ernährung, Rezepte, Mehr/Tools, Onboarding
└── styles/global.css    # Design-System (Dark Premium)
```
