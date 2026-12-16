# Ivan macht das schon

Ein 2D-Zeitmanagement-Spiel im Browser. Ivan Knezevic führt einen kleinen Laden
und macht einfach alles: Pizza backen, Autos reparieren, Türen einbauen und
Sachen online verkaufen. Mit dem verdienten Geld kauft er Uhren und Luxusautos.

Läuft auf PC und iPhone (Handy quer halten).

## Spielen

**Auf dem PC:** Den Ordner herunterladen und `index.html` öffnen.
Falls der Browser beim direkten Öffnen streikt, im Ordner einen kleinen Server
starten, z.B. mit `python -m http.server` und dann `http://localhost:8000` öffnen.

**Auf dem iPhone (über GitHub Pages):**
1. Auf GitHub im Repository: *Settings → Pages*
2. Bei *Branch* `main` und `/ (root)` wählen, speichern
3. Nach 1–2 Minuten ist das Spiel unter `https://<dein-name>.github.io/<repo-name>/` erreichbar
4. Auf dem iPhone in Safari öffnen → Teilen → *Zum Home-Bildschirm* – dann startet es wie eine App

Hinweis: GitHub Pages funktioniert bei privaten Repositories nur mit einem
bezahlten GitHub-Konto. Sonst das Repository auf *public* stellen.

## So geht's

- Kunden kommen an die **Theke**. Theke oder Kunde antippen = Auftrag annehmen.
- **Pizza:** am Arbeitstisch belegen → in den Ofen → rechtzeitig rausnehmen (grün!) → an der Theke abgeben.
  Die Pizza backt weiter, während Ivan andere Jobs macht. Ofenstatus ist oben immer sichtbar.
- **Auto:** Das Auto rollt in die Werkstatt. Hinlaufen, Fehler finden, Werkzeug wählen, Schrauben anziehen.
- **Tür:** Über die Strasse zum blinkenden Haus laufen, Tür gerade halten, Scharniere festschrauben.
- **Online:** Am Laptop Foto machen, Titel wählen, Preis festlegen. Später schreiben Käufer – verhandeln!
- Ivan hat nur zwei Hände: Mit einer Pizza in der Hand kann er nichts anderes erledigen.
- Die Zeit läuft immer weiter – auch während der Minispiele.
- Ein Tag dauert 4 Minuten (08:00–18:00). Danach gibt es eine Abrechnung und den **Luxus-Shop**.

**Steuerung:** Antippen/Klicken = hinlaufen und benutzen.
Am PC zusätzlich WASD/Pfeiltasten, E/Leertaste = benutzen, ESC = Pause.

## Aufbau des Codes

```
index.html                  Startseite, lädt alles
lib/phaser.min.js           Spiel-Engine Phaser 3 (MIT-Lizenz)
src/data.js                 Einstellungen & Daten (Zeiten, Löhne, Uhren, Autos, Gegenstände)
src/save.js                 Spielstand speichern (im Browser)
src/sound.js                Töne
src/ui.js                   Knöpfe, Balken, Texte
src/scenes/BootScene.js     Erstellt alle Grafiken (Platzhalter)
src/scenes/GameScene.js     Die Spielwelt: Laden, Werkstatt, Strasse, Häuser, Kunden
src/scenes/MiniGames.js     Minispiele: Pizza, Auto, Tür, Laptop
src/scenes/MenuScenes.js    Menü, Anleitung, Tagesabrechnung, Luxus-Shop, Pause
```

### Spiel anpassen

Fast alles lässt sich in `src/data.js` ändern, z.B.:
- `CFG.daySeconds` – Länge eines Tages
- `CFG.bakeDone / bakeWarn / bakeBurn` – wann die Pizza fertig ist und verbrennt
- `CFG.pay` – wie viel ein Auftrag bringt
- `WATCHES` und `CARS` – Uhren und Autos im Luxus-Shop

### Eigene Grafiken einsetzen

Alle Grafiken sind im Moment Platzhalter, die in `BootScene.js` gezeichnet werden.
Um eine zu ersetzen, ein Bild in einen Ordner `assets/` legen und in
`BootScene.preload()` mit dem **gleichen Namen** laden, z.B.:

```js
this.load.image('ivan', 'assets/ivan.png');
```

Wichtige Namen: `ivan`, `person0`–`person7`, `ccar0`–`ccar6` (Kundenautos),
`lux_cabrio`, `lux_limo` … (Luxusautos), `ic_pizza`, `ic_raw`, `ic_burnt`, `ic_car`,
`ic_door`, `ic_box`, `ic_watch`, `ic_coin`, `ic_laptop`.
Figuren und Autos schauen nach **rechts** (von oben gesehen).
