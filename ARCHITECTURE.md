# Architettura

Pagina statica, senza framework né compilazione: GitHub Pages pubblica i file così come sono.

| File | Cosa contiene |
| --- | --- |
| `index.html` | struttura della pagina |
| `credits.html`, `js/credits.js` | elenco di tutte le foto, per famiglia |
| `js/licenses.js` | autore e licenza di una foto, con il link al testo della licenza |
| `fonts/` | il carattere, salvato qui per non passare da Google |
| `og.jpg` | anteprima quando si condivide il link. Il suo indirizzo in `index.html` è completo, perché i social non accettano quelli relativi |
| `docs/` | schermata per il README |
| `style.css` | tutti gli stili, colori in cima |
| `logo.svg`, `icon.svg` | logo della testata, senza sfondo, e la stessa figura con lo sfondo per la scheda del browser |
| `js/app.js` | scelta delle specie, risposta, elenco, fonti e foto |
| `js/picker.js` | pannello per scegliere una specie: gruppi presi dall'albero e ricerca |
| `js/fertility.js` | perché i maschi, o tutti e due i sessi, sono sterili |
| `js/estimate.js` | formula della stima in percentuale |
| `js/compare.js` | tabella di confronto e, senza un ibrido documentato, la stima con la sua barra |
| `js/sections.js` | albero e ibridi documentati della famiglia scelta |
| `js/tree.js` | albero evolutivo: disegno, distanza tra due specie e gruppi. I gruppi senza le due specie scelte diventano una riga sola |
| `data/families.json` | nome, testi e fonti propri di ogni famiglia |
| `data/<famiglia>/species.json` | nome comune e scientifico, cromosomi, peso e gravidanza (da AnAge, o dalle fonti in `source`), per id. Un dato non trovato manca: la stima salta peso e gravidanza, e per i cromosomi suppone una differenza che cresce con il tempo dalla separazione; la pagina scrive "Not known" |
| `data/<famiglia>/tree.json` | albero evolutivo: ogni nodo ha l'età in milioni di anni e, se esiste, il nome del gruppo che ne discende |
| `data/<famiglia>/hybrids.json` | incroci documentati o dubbi, con padre, madre e id delle fonti |
| `data/<famiglia>/sources.json` | titolo, provenienza e link di ogni fonte |
| `data/<famiglia>/credits.json` | autore, licenza e link di ogni foto |
| `img/` | foto, chiamate con l'id della specie o dell'ibrido: gli id sono unici tra tutte le famiglie |

## Come funziona

- La coppia scelta sta nell'indirizzo: `#padre-madre`, per esempio `#lion-tiger`. La famiglia si ricava dalle due specie.
- Se la coppia è in `hybrids.json` si mostra quella voce. `bothWays` vale per tutti e due i versi.
- Il confronto tra le specie si mostra sempre, la stima in percentuale solo se l'ibrido non è documentato. Da 20% in su è plausibile, sotto è improbabile.
- La stima parte da 90 e scende per ogni differenza: tempo dalla separazione, cromosomi (di più se i numeri sono lontani), peso, gravidanza. Un tentativo fallito (`attemptsFailed`), o una fonte che ritiene l'incrocio impossibile (`believedImpossible`), la dimezza; nel secondo caso la risposta è sempre improbabile. In più, l'incrocio inverso documentato aggiunge 20 punti. `chromosomeWeight` in `families.json` cambia il peso dei cromosomi per una famiglia: tra gli equini è più leggero, perché nascono ibridi anche tra 64 e 32 cromosomi. I pesi sono scelti da noi: sugli ibridi documentati dà valori più alti nell'88% dei confronti tra i felidi e nel 94% tra i canidi, ma ocelot e puma restano al 15%, cane e volpe delle pampas al 20%.
- `pairNotes` in `families.json` dà un testo e le sue fonti alle coppie senza ibridi noti di cui però si sa qualcosa. Anche qui `attemptsFailed` dimezza la stima.
- `evidence` in `hybrids.json` dice la prova più forte trovata nelle fonti: `genetics` (DNA o cromosomi), `photo` (foto o esemplare conservato), `reports` (solo testi). Riguarda l'ibrido, non per forza l'animale nella foto della pagina.
- `whySterile` in `hybrids.json` spiega una sterilità con una causa propria, al posto del testo comune. In `families.json` vale per tutta la famiglia, con le sue fonti.
- L'albero dei felidi segue Li et al. 2016, le età sono le medie di TimeTree arrotondate. Il gatto domestico parte dal gatto selvatico africano 10.000 anni fa. Dove TimeTree dà la stessa età a più separazioni, i rami partono dallo stesso nodo. Per i canidi simili al lupo TimeTree si contraddice: le età vengono dalla voce Coyote di Wikipedia, le altre da TimeTree. L'otocione parte insieme alle altre volpi, perché su di lui TimeTree si contraddice. Per gli equini le età vengono da Jónsson et al. 2014, a metà degli intervalli; quella dei due cavalli da Wikipedia.

## Aggiungere

- Una famiglia: una voce in `families.json` e la cartella con gli stessi cinque file. I pesi della stima sono controllati su felidi e canidi: con una famiglia nuova vanno ricontrollati.
- Un ibrido: una voce in `hybrids.json` con le sue fonti in `sources.json`; se c'è la foto, anche `img/` e `credits.json`.
- Una specie: `species.json`, `tree.json`, la foto e i crediti.

## Provarla in locale

`python -m http.server`, poi `http://localhost:8000`. Aprire il file direttamente non basta: il browser blocca la lettura dei JSON.
