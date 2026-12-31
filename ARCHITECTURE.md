# Architecture

A static page, with no framework and no build step: GitHub Pages serves the files as they are.

| File | What it contains |
| --- | --- |
| `index.html` | structure of the page |
| `credits.html`, `js/credits.js` | list of all the photos, by family |
| `js/licenses.js` | author and license of a photo, with a link to the license text |
| `fonts/` | the typeface, kept here so that visitors do not go through Google |
| `og.jpg` | preview shown when the link is shared. Its address in `index.html` is absolute, because social networks do not accept relative ones |
| `docs/` | screenshot for the README |
| `style.css` | all the styles, colors at the top |
| `logo.svg`, `icon.svg` | header logo, with no background, and the same figure with a background for the browser tab |
| `js/app.js` | choice of the species, answer, list, sources and photos |
| `js/picker.js` | panel to choose a species: groups taken from the tree, and search |
| `js/fertility.js` | why the males, or both sexes, are sterile |
| `js/estimate.js` | formula of the estimate in percent |
| `js/compare.js` | comparison table and, when there is no documented hybrid, the estimate with its bar |
| `js/sections.js` | tree and documented hybrids of the chosen family |
| `js/tree.js` | evolutionary tree: drawing, distance between two species, and groups. Groups without the two chosen species become a single row |
| `data/families.json` | name, texts and sources specific to each family |
| `data/<family>/species.json` | common and scientific name, chromosomes, weight and pregnancy (from AnAge, or from the sources in `source`), by id. A value we did not find is left out: the estimate skips weight and pregnancy, and for the chromosomes it assumes a difference that grows with the time since the split; the page says "Not known", or drops the row if both are missing for pregnancy |
| `data/<family>/tree.json` | evolutionary tree: each node has its age in million years and, if there is one, the name of the group that descends from it |
| `data/<family>/hybrids.json` | documented or doubtful crosses, with father, mother and source ids |
| `data/<family>/sources.json` | title, origin and link of each source |
| `data/<family>/credits.json` | author, license and link of each photo |
| `img/` | photos, named after the id of the species or hybrid: ids are unique across all families and have no hyphen, because the address uses it between father and mother |

## How it works

- The chosen pair is in the address: `#father-mother`, for example `#lion-tiger`. The family follows from the two species.
- GoatCounter counts the visits, and each change of pair as an event such as `lion-tiger`. It is the only outside service, allowed in the Content Security Policy of the two pages.
- If the pair is in `hybrids.json`, that entry is shown. `bothWays` covers both directions.
- The comparison between the species is always shown, the estimate only if the hybrid is not documented. From 40% up it is plausible, from 20% unlikely, below that very unlikely.
- The estimate starts from 90 and goes down for each difference: time since the split, chromosomes (more if the numbers are far apart), weight, pregnancy. A failed attempt (`attemptsFailed`), or a source that believes the cross impossible (`believedImpossible`), halves it; in the second case the answer is always very unlikely. A documented hybrid with the parents swapped adds 20 points. `chromosomeWeight` in `families.json` changes how much the chromosomes count in a family: less among equids, where hybrids are born even between 64 and 32 chromosomes. The weights are our choice: documented hybrids get a higher value in 88% of the comparisons among felids and 93% among canids, but only 54% among equids, where almost all the pairs have had hybrids. Ocelot and puma stay at 15%, dog and pampas fox at 20%.
- `pairNotes` in `families.json` gives a text and its sources to pairs with no known hybrid about which something is known. Here too `attemptsFailed` halves the estimate.
- `aka` in `species.json` and `hybrids.json` lists other common names, used only by the search. The search in the panel covers the species of the family and the documented hybrids of all of them.
- `evidence` in `hybrids.json` is the strongest evidence found in the sources: `genetics` (DNA or chromosomes), `photo` (photo or preserved specimen), `reports` (texts only). It is about the hybrid, not necessarily the animal in the photo on the page.
- `whySterile` in `hybrids.json` explains a sterility with a cause of its own, in place of the common text. In `families.json` it applies to the whole family, with its sources.
- The felid tree follows Li et al. 2016, and the ages are rounded TimeTree averages. The domestic cat splits from the African wildcat 10,000 years ago. Where TimeTree gives the same age to several splits, the branches start from the same node. TimeTree contradicts itself on the wolf-like canids: their ages come from the Coyote article on Wikipedia, the others from TimeTree. The bat-eared fox starts together with the other foxes, because TimeTree contradicts itself on it too. Bears have no pregnancy in `species.json`: the embryo waits for months before it starts to grow, so the length says little. Their ages come from a genome study of 2025, two of them from TimeTree. The ages of the equids come from Jónsson et al. 2014, in the middle of the ranges; the one of the two horses comes from Wikipedia.

## Adding things

- A family: an entry in `families.json` and a folder with the same five files. The weights of the estimate work on felids and canids, not much on equids: check them again with a new family.
- A hybrid: an entry in `hybrids.json` with its sources in `sources.json`; if there is a photo, also `img/` and `credits.json`.
- A species: `species.json`, `tree.json`, the photo and its credits.

## Running it locally

`python -m http.server`, then `http://localhost:8000`. Opening the file directly is not enough: the browser blocks reading the JSON files.
