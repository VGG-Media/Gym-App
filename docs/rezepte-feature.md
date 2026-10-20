# Feature: Rezepte & Snacks (IRONPULSE)

Stand: 20.10.2026 · Branch `claude/gym-sport-app-complete-8lrz2d`

## Ziel

Gute, funktionierende Rezepte direkt in der App, passend zur Person:

- **Frühstück** und **Abendessen**, gemischt von *einfach* (3–10 Min.) bis *aufwendiger* (45–60 Min.)
- **Tipps für zwischendurch**, wenn der Hunger kommt
- Bewährte Klassiker plus virale Rezepte aus Social Media (TikTok/Instagram)

## Plan → Umsetzung

| Baustein | Entscheidung | Datei |
|---|---|---|
| Platzierung | Kein neuer Tab (Tabbar ist voll), sondern Umschalter **Tagebuch / Rezepte & Snacks** im Ernährungs-Tab | `src/screens/Nutrition.tsx` |
| Rezeptdaten | 36 Rezepte (14 Frühstück, 16 Abendessen, 6 Snacks), Aufwand 1–3, Zeit, Portionen, Tags, Herkunft, Schritte, Profi-Tipp | `src/data/recipes.ts` |
| Nährwerte | **Nicht von Hand gepflegt**: Jede Zutat verweist auf ein Lebensmittel aus `FOODS` + Gramm, kcal/Makros pro Portion werden berechnet. Dafür 24 neue Lebensmittel ergänzt (Rinderhack 5 %, Feta, Gnocchi, Tortilla, Passata, Kokosmilch light …) | `src/utils/recipes.ts`, `src/data/foods.ts` |
| „Passend zu einem“ | Ziel-Abgleich je Mahlzeit: *Muskelaufbau* = Protein + genug kcal; *Kraft* = extra Protein; *Abnehmen* = kcal-Obergrenze + ≥ 25 % kcal aus Protein; *Fit* = moderat + ≥ 20 % Protein. „Für dich“-Leiste sortiert nach Ziel, Tageszeit und Restbudget | `src/utils/recipes.ts` |
| Restbudget | Hinweis „passt in dein Restbudget“ bzw. Warnung „eine halbe Portion?“ – erst sobald heute etwas eingetragen ist | `src/screens/Recipes.tsx` |
| Detailansicht | Portionen-Rechner (skaliert Zutaten, ½/¾-Brüche), Schritte abhaken, Favorit, „Auf die Einkaufsliste“, „Gegessen? Eintragen“ (Mahlzeit + 0,5–2 Portionen) | `src/screens/Recipes.tsx` |
| Snacks | **Snack-Finder** nach Lust (Süß, Herzhaft, Unterwegs, Spät abends, Training) mit 17 Snacks zum 1-Tipp-Eintragen + **10 Heißhunger-Tipps** | `src/data/recipes.ts` |
| Einkaufsliste | Persistiert, gleiche Zutat + Einheit wird zusammengerechnet, abhaken, Abgehakte entfernen | `src/store/store.ts` |
| Home-Screen | **Rezept-Tipp des Tages** (deterministisch pro Tag, passend zu Ziel + Tageszeit) öffnet direkt das Rezept | `src/screens/Dashboard.tsx` |
| Gamification | Erfolge „Ab an den Herd“ (1. Rezept) und „Küchenchef“ (10 verschiedene) | `src/data/achievements.ts` |
| Rest | App-Tour um Schritt 12 ergänzt, Backup-Export/-Import und Reset um Favoriten/Gekocht/Einkaufsliste erweitert | `AppTour.tsx`, `More.tsx` |

## Rezeptübersicht (pro Portion, berechnet)

**Frühstück:** Protein Overnight Oats (434 kcal / 29 g P) · Hüttenkäse-Pancakes 🔥 (350/25) · Protein Baked Oats 🔥 (449/30) · Skyr-Bowl (372/32) · Rührei-Toast mit Spinat (564/33) · Egg Muffins (261/23) · Lachs-Avocado-Toast (484/28) · Schoko-Bananen-Porridge (600/37) · Herzhafte Quarkbrote (346/27) · Breakfast Burrito (538/39) · Mango-Kokos-Chia-Pudding (364/23) · Protein French Toast (558/41) · Shakshuka (491/26) · Süßkartoffel-Hash (586/25)

**Abendessen:** Hähnchen-Reis-Pfanne (538/45) · Smash Burger Tacos 🔥 (545/51) · Cottage-Cheese-Flatbread-Wrap 🔥 (270/34) · One-Pan-Gnocchi (654/47) · Wrap-Pizza (373/30) · Butter Chicken (603/59) · Teriyaki-Lachs-Bowl (632/39) · Chili sin Carne (347/19) · Ofen-Lachs Sheet Pan (626/38) · Zucchini-Hack-Pfanne (426/50) · Thai-Curry Garnelen (453/38) · Protein-Bolognese (657/45) · Gyros-Bowl (578/54) · Tofu-Erdnuss-Stir-Fry (578/29) · Protein-Burger + Wedges (710/52) · Gefüllte Paprika (420/33)

**Snacks:** Protein Cookie Dough 🔥 (332/30) · Schoko-Protein-Mousse (281/44) · Viraler Gurkensalat 🔥 (216/15) · Frozen Joghurt Bark 🔥 (153/13) · Ofen-Kichererbsen (161/7) · Bananen-Protein-Muffins (224/17)

🔥 = Social-Media-Trend

## Qualitätssicherung

- `npm run build` (TypeScript strict + Vite) grün
- Datenprüfung per Skript: alle Zutaten-IDs existieren, keine doppelten IDs, kcal stimmen mit Makros überein (Abweichung < 12 %), im Rezepttext genannte Proteinangaben stimmen mit den berechneten Werten überein
- Browser-Test (Chromium, 390 × 844): Rezept-Tipp → Detail, Portionen, Favorit, Einkaufsliste, Eintragen, Snack-Finder, Tipps, Tour-Schritt – keine Konsolenfehler

## Ideen für später

- Wochen-Essensplan aus Favoriten generieren (Meal-Prep-Planer)
- Eigene Rezepte anlegen (Zutaten aus der Lebensmittel-DB)
- KI-Rezeptvorschlag aus „was ist im Kühlschrank“ (Claude, BYOK wie beim Foto-Scan)
- Quest „Koche ein Rezept aus der App“

## Quellen der Recherche

- Hüttenkäse-Pancakes / Hüttenkäse-Trend: [leinetal24.de](https://www.leinetal24.de/leben/genuss/huettenkaese-pancakes-cottage-cheese-lecker-fruehstueck-proteinreich-fitness-pfannkuchen-tiktok-zr-93137060.html), [web.de](https://web.de/magazine/ratgeber/essen-trinken/oma-wusste-lecker-huettenkaese-40174718)
- Protein Baked Oats: [feelgoodfoodie.net](https://feelgoodfoodie.net/recipe/protein-baked-oats/)
- Pancake Bowls (TikTok): [tastingtable.com](https://www.tastingtable.com/1853031/pancake-bowls-high-protein-tiktok)
- Cottage-Cheese-Flatbread: [countryandtownhouse.com](https://countryandtownhouse.com/food-and-drink/recipes/cottage-cheese-flatbread), [slenderkitchen.com](https://www.slenderkitchen.com/recipe/cottage-cheese-flatbread), [hellomagazine.com](https://hellomagazine.com/cuisine/821365/cottage-cheese-tiktok-recipe-must-try)
- Smash Burger Tacos: [puregym.com](https://www.puregym.com/blog/smash-burger-tacos-recipe/), [insanelygoodrecipes.com](https://insanelygoodrecipes.com/smash-burger-taco), [theday.com](https://www.theday.com/?p=425385)
- Burrito Bowls (Makros): [jenniferbanz.com](https://jenniferbanz.com/high-protein-chicken-burrito-bowl), [muscleandstrength.com](https://www.muscleandstrength.com/recipes/high-protein-chicken-burrito-bowl)
- High-Protein Butter Chicken: [joshuaweissman.com](https://www.joshuaweissman.com/recipes/easy-low-calorie-high-protein-butter-chicken-recipe), [oikos.ca](https://www.oikos.ca/en/recette/butter-chicken)
- Overnight Oats mit Skyr: [fuersie.de](https://www.fuersie.de/kochen-backen/skyr-overnight-oats-16890.html), [rewe.de](https://www.rewe.de/rezepte/overnight-oats-skyr/), [arlafoods.co.uk](https://arlafoods.co.uk/recipes/protein-overnight-oats-with-skyr-and-chia-seeds)
- Meal-Prep-Gerichte: [fuersie.de](https://www.fuersie.de/kochen-backen/meal-prep-rezepte-fitness-schnelle-und-leckere-ideen-14474.html), [berliner-kurier.de](https://www.berliner-kurier.de/rezepte/schnelles-abendbrot-fuenf-gesunde-rezept-mit-viel-eiweiss-li.2304742)
- Cottage Cheese Cookie Dough / Bark: [liveeatlearn.com](https://www.liveeatlearn.com/cottage-cheese-cookie-dough), [goodmorningamerica.com](https://ws.goodmorningamerica.com/food/story/cottage-cheese-cookie-dough-recipe-make-viral-tiktok-100710865), [wellnessbykay.com](https://wellnessbykay.com/viral-frozen-cottage-cheese-bark-easy-high-protein/print/15246/)
- Heißhunger-Strategien (u. a. BZfE): [pharmazeutische-zeitung.de](https://www.pharmazeutische-zeitung.de/diese-strategien-helfen-gegen-die-attacken-162171/), [oekotest.de](https://www.oekotest.de/essen-trinken/Schluss-mit-Heisshunger-Diese-Snack-Strategien-sollten-Sie-kennen_16072_1.html), [basic-fit.com](https://www.basic-fit.com/de-de/blog/10-healthy-snacks)

Hinweis: Mengen, Zeiten und Temperaturen wurden auf deutsche Supermarkt-Zutaten und Haushaltsöfen angepasst (z. B. 350 °F → 175 °C). Die Nährwerte sind Richtwerte aus der App-Datenbank.
