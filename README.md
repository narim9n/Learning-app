# ✈ Lernflug

**Lerntimer als Weltreise:** Du wählst ein Flugzeug und ein Ziel, und die echte Flugzeit ist deine Lernzeit. Während du lernst, fliegt dein Flugzeug live über einen 3D-Globus. Für Ausdauernde gibt es die **Mondmission mit der Saturn V**, mit den echten Zeiten von Apollo 11.

**▶ App öffnen: https://narim9n.github.io/Learning-app/**

![Lernflug](docs/screenshot.png)

## Funktionen

**Lernflug**
- **Ziel:** Würfle ein Zufallsziel, wähle es aus der Liste oder tippe ein Land auf dem Globus an. Es gibt etwa 140 echte Flughäfen weltweit.
- **Flugzeuge:** Acht echte Typen mit echtem Reisetempo und echter Reichweite, von der Cessna 172 über A320, 787 und A380 bis zur Concorde. Mit der Concorde kommst du schneller an, lernst also kürzer.
- **Tankstopps:** Ist ein Ziel zu weit für das Flugzeug, plant die App die Route automatisch mit Zwischenlandungen.
- **Start und Landung:** Beides siehst du als Animation in der Seitenansicht.
- **Kudos und Ränge:** Für jede 10 Minuten Lernzeit gibt es 1 Kudo. Die Ränge reichen vom Passagier bis zur Fluglegende.

**Mondmission 🚀**
- **Rakete:** Die Saturn V mit echten Maßen startet von der echten Startrampe LC-39A im Kennedy Space Center.
- **Echte Zeiten:** Die fünf Phasen folgen dem Ablauf von Apollo 11, insgesamt **102 Std. 45 Min.** vom Start bis zur Landung von „Eagle“.
- **In Etappen:** Die Missionsuhr läuft nur, während du lernst. Du kannst jederzeit pausieren, und der Stand bleibt gespeichert.
- **Animationen:** Startszene, 3D-Flug von der Erde zum Mond mit Stufentrennungen und die Mondlandung.

**Weltall zur echten Uhrzeit 🌌**
- **Himmel:** Im Hintergrund siehst du den echten Sternenhimmel mit Sternbildern und Milchstraße.
- **Sonne, Mond und Planeten** stehen dort, wo sie gerade wirklich sind. Der Mond zeigt dazu seine aktuelle Phase.

**Ansichten**
- **🌍 Globus:** NASA-Satellitenbild der Erde. Du kannst ihn drehen.
- **🎮 Verfolger:** 3D-Kamera hinter dem Flugzeug oder der Rakete.
- Die App läuft auf **iPhone, iPad und PC**. Auf iPad und PC steht die Erde links und die Bedienung rechts.

## Auf iPhone oder iPad installieren

1. Öffne die App in **Safari**.
2. Tippe auf **Teilen** und dann auf **„Zum Home-Bildschirm“**.
3. Lernflug startet dann im Vollbild wie eine App, mit eigenem Symbol.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | App: Globus, Flüge, Bedienung, 3D-Ansichten |
| `himmel.js` | Himmelsberechnung: Sterne, Sonne, Mond, Planeten |
| `mond.js` | Mondmission: Phasen, Missionsuhr, Start- und Landeszene |
| `icon.png` | Symbol für den Home-Bildschirm |
| `models/` | Platz für echte 3D-Flugzeugmodelle (siehe `models/README.txt`) |

Der Lernstand (Lernzeit, Kudos, Missionsstand) wird nur im Browser deines Geräts gespeichert.

## Datenquellen

- **Ländergrenzen:** [Natural Earth](https://www.naturalearthdata.com/) über [world-atlas](https://github.com/topojson/world-atlas)
- **Erdbild:** NASA Blue Marble, mit Relief und Wasserkarte aus [three-globe](https://github.com/vasturiano/three-globe)
- **Mondtextur:** aus den Beispielen von [three.js](https://threejs.org/)
- **Planetenbahnen:** Näherungs-Bahnelemente des NASA JPL
- **Mondposition:** vereinfachte Formel nach Jean Meeus
- **Missionszeiten:** NASA-Missionsbericht zu Apollo 11
- **Bibliotheken:** [three.js](https://threejs.org/), [d3](https://d3js.org/), [topojson-client](https://github.com/topojson/topojson-client)

Flugzeug- und Raketenmaße sowie Reisetempo sind gerundet. Die 3D-Ansicht der Mondmission ist nicht maßstabsgetreu, damit Erde und Mond zusammen ins Bild passen.
