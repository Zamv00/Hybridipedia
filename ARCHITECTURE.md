# Architettura

Pagina statica, senza framework né compilazione: GitHub Pages pubblica i file così come sono.

| File | Cosa contiene |
| --- | --- |
| `index.html` | struttura della pagina |
| `style.css` | tutti gli stili, colori in cima |
| `js/app.js` | scelta delle specie, risposta, elenco e crediti |
| `js/tree.js` | albero evolutivo: disegno e distanza tra due specie |
| `data/species.json` | nome comune e scientifico, per id |
| `data/tree.json` | albero evolutivo: ogni nodo ha l'età in milioni di anni |
| `data/hybrids.json` | incroci documentati o dubbi, con padre e madre |
| `data/credits.json` | autore, licenza e link di ogni foto |
| `img/` | foto, chiamate con l'id della specie o dell'ibrido |

## Come funziona

- La coppia scelta sta nell'indirizzo: `#padre-madre`, per esempio `#lion-tiger`.
- Se la coppia è in `hybrids.json` si mostra quella voce. `bothWays` vale per tutti e due i versi.
- Altrimenti la risposta è una stima: plausibile se è documentato l'incrocio inverso o se le specie si sono separate da meno di 5 milioni di anni, improbabile negli altri casi. La soglia è provvisoria.

## Aggiungere

- Un ibrido: una voce in `hybrids.json`; se c'è la foto, anche `img/` e `credits.json`.
- Una specie: `species.json`, `tree.json`, la foto e i crediti.

## Provarla in locale

`python -m http.server`, poi `http://localhost:8000`. Aprire il file direttamente non basta: il browser blocca la lettura dei JSON.
