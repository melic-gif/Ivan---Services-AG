# Ivan macht das schon

Ein Zeitmanagement-Spiel im Browser, schräg von oben gesehen (man sieht die
Gesichter der Figuren). Ivan Knezevic führt einen kleinen Laden und macht einfach
alles: Pizza backen, Autos reparieren, Türen einbauen und Sachen online verkaufen.
Mit dem verdienten Geld kauft er in der Luxus-Boutique Uhren und Luxusautos.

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
- **Abgeben-Knopf** oben in der Leiste: Hat Ivan eine Pizza in der Hand, steht dort
  «In den Ofen» oder «Abgeben». Antippen – Ivan läuft hin und erledigt es.
  Ein gelber Pfeil zeigt, wohin er läuft.
- **Ofen voll?** Ist eine Pizza im Ofen fertig (oder verbrannt), wird sie beim Reinschieben
  automatisch gegen die neue getauscht. Backen noch beide, kann Ivan die rohe Pizza am
  Arbeitstisch ablegen (Knopf zeigt dann «Ablegen») und später dort wieder aufnehmen.
- Ab und zu kommen **Franzosen** vorbei – mit Baskenmütze, Baguette und Fähnchen.
  Bonjour!
- Die Zeit läuft immer weiter – auch während der Minispiele.
- Ein Tag dauert 4 Minuten (08:00–18:00). Danach gibt es eine Abrechnung.
- **Luxus-Boutique:** das schwarz-goldene Gebäude gegenüber. Ivan läuft hin und kauft
  Uhren (trägt er dann am Handgelenk) und Luxusautos (parken danach auf Ivans Parkplatz).
  In der Boutique steht die Zeit still. Sie ist auch über das Menü und nach Feierabend erreichbar.

**Steuerung:** Antippen/Klicken = hinlaufen und benutzen.
Am PC zusätzlich WASD/Pfeiltasten, E/Leertaste = benutzen, ESC = Pause.

## Aufbau des Codes

```
index.html                  Startseite, lädt alles
lib/phaser.min.js           Spiel-Engine Phaser 3 (MIT-Lizenz)
assets/fonts/               Schrift «Fredoka» (SIL Open Font License)
src/data.js                 Einstellungen & Daten (Zeiten, Löhne, Uhren, Autos, Gegenstände)
src/save.js                 Spielstand speichern (im Browser)
src/sound.js                Töne
src/art.js                  Zeichnungen: Ivan, Kunden (mit Gesichtern), Autos, Symbole
src/world.js                Aufteilung der Welt und Zeichnungen von Häusern, Laden, Werkstatt
src/ui.js                   Knöpfe, Balken, Texte
src/scenes/BootScene.js     Erstellt alle Grafiken beim Start
src/scenes/GameScene.js     Die Spielwelt: Kunden, Wegfindung, Ofen, Autos, Häuser, Boutique
src/scenes/MiniGames.js     Minispiele: Pizza, Auto, Tür, Laptop
src/scenes/MenuScenes.js    Menü, Anleitung, Tagesabrechnung, Luxus-Boutique, Pause
```

### Spiel anpassen

Fast alles lässt sich in `src/data.js` ändern, z.B.:
- `CFG.daySeconds` – Länge eines Tages
- `CFG.bakeDone / bakeWarn / bakeBurn` – wann die Pizza fertig ist und verbrennt
- `CFG.pay` – wie viel ein Auftrag bringt
- `CFG.queuePatience`, `pizzaPatience`, `carPatience`, `doorPatience` – Geduld der Kunden
- `CFG.spawnStart` / `spawnMin` – wie oft neue Kunden kommen
- `CFG.frenchChance` – Anteil französischer Kunden (0.25 = jeder vierte)
- `WATCHES` und `CARS` – Uhren und Autos im Luxus-Shop

### Aussehen der Figuren ändern

Ivan und die Kunden werden in `src/art.js` gezeichnet. Ganz unten stehen
`IVAN_SPEC` (Haut, Haare, Bart, Hemd, Weste, Hose) und `CUSTOMER_SPECS`
(10 verschiedene Kunden mit Frisur, Brille, Kleidung). Dort kann man einfach
Farben und Frisuren ändern.

### Eigene Bilder einsetzen

Alle Grafiken werden beim Start in `BootScene.js` gezeichnet (in doppelter
Auflösung). Um eine durch ein eigenes Bild zu ersetzen, das Bild in `assets/`
legen und in `BootScene.preload()` mit dem **gleichen Namen** laden, z.B.:

```js
this.load.image('ivan_front_0', 'assets/ivan.png');
```

Wichtige Namen: `ivan_front_0/1/2` und `ivan_back_0/1/2` (Ivan stehend / laufend,
von vorne / hinten), `p0_happy_0` … (Kunden), `ccar0`–`ccar6` (Kundenautos),
`lux_cabrio`, `lux_limo` … (Luxusautos), `world_bg` (Hintergrund),
`st_oven`, `st_counter`, `st_prep`, `st_laptop` (Möbel). Bilder sollten doppelt so
gross sein wie im Spiel angezeigt.
