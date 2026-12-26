# Architettura

Pagina statica, senza framework né compilazione: GitHub Pages pubblica i file così come sono.

| File | Cosa contiene |
| --- | --- |
| `index.html` | struttura della pagina |
| `style.css` | tutti gli stili, colori in cima |
| `js/app.js` | scelta delle specie, risposta, elenco, fonti e foto |
| `js/fertility.js` | perché i maschi, o tutti e due i sessi, sono sterili |
| `js/estimate.js` | formula della stima in percentuale |
| `js/compare.js` | tabella di confronto e, senza un ibrido documentato, la stima |
| `js/tree.js` | albero evolutivo: disegno e distanza tra due specie |
| `data/species.json` | nome comune e scientifico, cromosomi, peso e gravidanza (da AnAge), per id |
| `data/tree.json` | albero evolutivo: ogni nodo ha l'età in milioni di anni |
| `data/hybrids.json` | incroci documentati o dubbi, con padre, madre e id delle fonti |
| `data/sources.json` | titolo, provenienza e link di ogni fonte |
| `data/credits.json` | autore, licenza e link di ogni foto |
| `img/` | foto, chiamate con l'id della specie o dell'ibrido |

## Come funziona

- La coppia scelta sta nell'indirizzo: `#padre-madre`, per esempio `#lion-tiger`.
- Se la coppia è in `hybrids.json` si mostra quella voce. `bothWays` vale per tutti e due i versi.
- Il confronto tra le specie si mostra sempre, la stima in percentuale solo se l'ibrido non è documentato. Da 20% in su è plausibile, sotto è improbabile.
- La stima parte da 90 e scende per ogni differenza: tempo dalla separazione, cromosomi, peso, gravidanza. Un tentativo fallito (`attemptsFailed`) la dimezza, l'incrocio inverso documentato aggiunge 20 punti. I pesi sono scelti da noi: sugli ibridi documentati dà valori più alti nell'88% dei confronti, ma ocelot e puma restano al 15%.
- L'albero segue Li et al. 2016, le età sono le medie di TimeTree arrotondate. Dove TimeTree dà la stessa età a più separazioni, i rami partono dallo stesso nodo.

## Aggiungere

- Un ibrido: una voce in `hybrids.json` con le sue fonti in `sources.json`; se c'è la foto, anche `img/` e `credits.json`.
- Una specie: `species.json`, `tree.json`, la foto e i crediti.

## Provarla in locale

`python -m http.server`, poi `http://localhost:8000`. Aprire il file direttamente non basta: il browser blocca la lettura dei JSON.
