# Phase 10 Calculator

**[Spielzettel öffnen](https://jwehber.github.io/Phase10Calculator/)**

Ein Handy reicht für 2–6 Personen. Ihr spielt mit euren eigenen Karten. Die App merkt sich die Phasen und zählt die Punkte nach der klassischen [Mattel-Anleitung, deutscher Abschnitt](https://service.mattel.com/instruction-sheets/files/FFY05%20Phase%2010%20%5BEnglish_French_German_Italian_Dutch%5D%20%5B5LD%5D.PDF). Die Varianten mit verkürzter Spieldauer sind nicht enthalten.

## Am Tisch

1. Tragt euch in Sitzreihenfolge ein. Die erste Person gibt, danach wechselt der Geber reihum.
2. Tippt am Rundenende bei einer Person auf „Alle Karten abgelegt“. Sie bekommt null Punkte und kommt eine Phase weiter.
3. Markiert bei allen anderen „Phase ausgelegt“, falls sie ihre Kombination geschafft haben. Zählt mit + und − die übrigen Handkarten. Zahlen bis 9 zählen je 5 Punkte, höhere Zahlen 10, Aussetzen 15 und Joker 25.
4. Übernehmt jede Eingabe und schließt die Runde ab. „Rückgängig“ öffnet die letzte Runde zur Korrektur. Der Verlauf zeigt Phasen und Punkte.
5. Sobald jemand Phase 10 ausgelegt hat, entscheidet am Rundenende bei mehreren erfolgreichen Personen deren niedrigste Gesamtpunktzahl. Bei Gleichstand wiederholen nur die Gleichbesten Phase 10. Wählt dann aus, wer sie zuerst beendet hat.

Die App speichert eine Partie und übernommene Eingaben lokal im Browser. Keine Anmeldung oder Synchronisierung. Einmal online laden, dann ist die App auch offline verfügbar. Für die Installation auf iOS in Safari „Teilen“ und „Zum Home-Bildschirm“ verwenden, auf Android im Chrome-Menü „Zum Startbildschirm hinzufügen“. Startet eure Partie direkt in der installierten App.

## Entwicklung

Mit Node.js 24 im Projektordner ausführen.

```sh
npm ci
npm test
npm run build
npm run preview -- --port 4176
```

Der mobile Test verwendet eine frische Playwright-Sitzung mit der gebauten Vorschau.

```sh
npx --yes @playwright/cli -s=phase10 open http://localhost:4176/
npx --yes @playwright/cli -s=phase10 resize 390 844
npx --yes @playwright/cli -s=phase10 run-code --filename=tests/mobile.js
npx --yes @playwright/cli -s=phase10 close
```

Zum Veröffentlichen nach dem Push auf main den Workflow „GitHub Pages“ manuell starten. Der Workflow testet, baut und veröffentlicht dist/.

Unabhängiger Spielzettel im Stil des [Tutto Calculators](https://jwehber.github.io/TuttoCalculator/). Eigene Kartenillustration, Lucide-Symbole, Lilita One und Nunito via Fontsource. Lizenzen in public/licenses.
