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
- **Ofen voll?** Ist eine Pizza im Ofen fertig, wird sie beim Reinschieben automatisch
  gegen die neue getauscht – Ivan hat dann die fertige in der Hand. Backen noch beide,
  stellt Ivan die rohe Pizza aufs **Warteblech** neben dem Ofen (Platz für 2); sie rutscht
  von selbst rein, sobald ein Platz frei wird. Erst wenn auch das Blech voll ist, legt er
  sie am Arbeitstisch ab.
- **Verbrannt?** Eine verbrannte Pizza verschwindet nach 2 Sekunden aus dem Ofen – und mit
  ihr der Auftrag: Der Kunde geht wütend nach Hause.
- **Tagesaufgaben:** Jeden Morgen gibt es 3 zufällige Aufgaben. Je schwerer, desto mehr Geld:
  **Leicht** 2'000–3'000 Fr. (z.B. 2 Autos reparieren), **Mittel** 3'500–5'000 Fr. (z.B. keine
  Pizza anbrennen), **Schwer** 6'000–8'000 Fr. (kein wütender Kunde, Kunden-Serie). Oben rechts bei «Aufgaben» siehst du den Fortschritt (antippen = Liste).
  Mögliche Aufgaben: keine Pizza anbrennen lassen, kein Kunde geht wütend, X Pizzas
  ausliefern, X Pizzas perfekt aus dem Ofen holen (bevor es piepst), X Autos reparieren,
  X Türen einbauen, X Sachen online verkaufen, X zufriedene Kunden hintereinander,
  Alleskönner (jede Arbeit mind. 1×), einen Tagesumsatz erreichen, Stammkunden
  glücklich machen, Franzosen bedienen, alle dreckigen Parkplätze putzen.
  Zähl-Aufgaben zahlen sofort aus, «keine …»-Aufgaben am Feierabend.
- Ab und zu kommen **Franzosen** vorbei – mit Baskenmütze, Baguette und Fähnchen.
  Bonjour!
- **Stammkunden** (mit ★ und Namensschild):
  - **Axel der Franzose** kommt zweimal am Tag, begrüsst Ivan auf Französisch,
    hat mehr Geduld und gibt 50 % Trinkgeld obendrauf.
  - **Daniele der Immobilienhai** kommt einmal am Tag, bringt meist Tür-Aufträge für seine
    Mietwohnungen (oder sein Auto), zahlt **doppelt** – aber Zeit ist Geld: wenig Geduld!
  - **Bösch** kommt zweimal am Tag, redet Schweizerdeutsch («Hoi Ivan!»), bringt meist
    Sachen zum Online-Verkaufen oder bestellt Pizza und rundet grosszügig auf (+50 %).
  - **Barbara, die legendäre Eidgenossin** (mit Edelweiss) kommt zweimal am Tag, fragt immer
    «Wo ist Simon?» und findet, «Es gaht nöd uf!» – vor allem, wenn ihre Tür klemmt.
    Bringt meist Tür- und Online-Aufträge, zahlt +40 %.
  - Neue Stammkunden: in `src/data.js` bei `REGULARS` eintragen und das Aussehen in
    `src/art.js` bei `CUSTOMER_SPECS` mit `special: '<name>'` hinzufügen.
- Die Zeit läuft immer weiter – auch während der Minispiele.
- Ein Tag dauert 4 Minuten (08:00–18:00). Danach gibt es eine Abrechnung.
- **Luxus-Boutique** (schwarz-gold, gegenüber): 6 Uhren von der Plastikuhr (200 Fr.) bis zum
  Platin Meisterwerk (250'000 Fr.). Ivan trägt die Uhr sichtbar am Handgelenk – je teurer,
  desto grösser, die teuersten glitzern. Ausserdem Luxusautos, die danach auf Ivans Parkplatz stehen.
- **Kleider-Shop** (rosa, gegenüber): Trainer, Hawaiihemd, Lederjacke, Massanzug, Pelzmantel
  und Goldanzug. Ivan trägt danach wirklich, was du kaufst – und die Kunden reden darüber.
- **Mietparkplätze** am oberen Strassenrand: Freie Plätze haben ein «Zu verkaufen»-Schild.
  Antippen → für 1'000 Fr. kaufen → sofort parkt ein Mieter. Jeder saubere Platz bringt am
  Feierabend 150 Fr. Miete. Alle 2–4 Tage wird ein Platz dreckig (Besen-Symbol): Dann gibt es
  keine Miete, bis Ivan hingeht und putzt (Abfall wegtippen, Ölflecken schrubben).
- Beim Einkaufen steht die Zeit still. Über das Menü und nach Feierabend kann man auch einkaufen.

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
- `CFG.parkPrice`, `parkRent`, `parkCleanEvery` – Parkplatz-Preis, Miete pro Tag, wie oft putzen
- `DAILY_TASKS` – Liste aller Tagesaufgaben: `reward` (Belohnung in Fr.), `level` (1 leicht,
  2 mittel, 3 schwer), Text, Ziel `n(tag)` und Zähler `prog(stats)`
- `WATCHES`, `CLOTHES` und `CARS` – Uhren, Kleider und Autos in den Shops

### Aussehen der Figuren ändern

Ivan und die Kunden werden in `src/art.js` gezeichnet. Ganz unten stehen
`IVAN_SPEC` (Haut, Haare, Bart), `IVAN_OUTFITS` (Ivans Kleider) und `CUSTOMER_SPECS`
(13 verschiedene Kunden mit Frisur, Brille, Kleidung). Dort kann man einfach
Farben und Frisuren ändern.

### Eigene Bilder einsetzen

Alle Grafiken werden beim Start in `BootScene.js` gezeichnet (in doppelter
Auflösung). Um eine durch ein eigenes Bild zu ersetzen, das Bild in `assets/`
legen und in `BootScene.preload()` mit dem **gleichen Namen** laden, z.B.:

```js
this.load.image('ivan_front_0', 'assets/ivan.png');
```

Wichtige Namen: `p0_happy_0` … (Kunden), `ccar0`–`ccar6` (Kundenautos),
`lux_cabrio`, `lux_limo` … (Luxusautos), `world_bg` (Hintergrund),
`st_oven`, `st_counter`, `st_prep`, `st_laptop` (Möbel). Bilder sollten doppelt so
gross sein wie im Spiel angezeigt.
