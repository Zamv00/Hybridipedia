import { compareHtml, estimateHtml, estimatePercent } from './compare.js';
import { sterility } from './fertility.js';
import { drawTree, splitAge } from './tree.js';

const load = async name => (await fetch(`data/${name}.json`)).json();
const [species, tree, hybrids, sources, credits] = await Promise.all(['species', 'tree', 'hybrids', 'sources', 'credits'].map(load));
const $ = id => document.getElementById(id);
const capital = text => text[0].toUpperCase() + text.slice(1);
const title = id => capital(species[id].name);

const ANSWERS = {
  documented: 'Documented',
  doubtful: 'Claimed, never confirmed',
  plausible: 'Never documented, but plausible',
  improbable: 'Improbable',
};
const COMPARISON_SOURCES = ['anage', 'wiki-leopardus', 'karyotypes'];

let father = 'lion';
let mother = 'tiger';

function findHybrid() {
  return hybrids.find(h => (h.father === father && h.mother === mother)
    || (h.bothWays && h.father === mother && h.mother === father));
}

function findOpposite() {
  return hybrids.find(h => h.answer === 'documented' && h.father === mother && h.mother === father);
}

function unrecorded(opposite, plausible) {
  if (opposite) return {
    text: `The opposite cross is documented: it is the ${opposite.name}. With the parents this way round we have found no record.`,
    sources: opposite.sources,
  };
  return {
    text: plausible
      ? 'We have found no record of this cross, but the two species have enough in common to make it possible.'
      : 'We have found no record of this cross, and the two species are very different. A few distant felids have still managed it.',
    sources: ['wiki-felid'],
  };
}

function findResult(age) {
  const known = findHybrid();
  const parents = [species[father], species[mother], age];
  if (known?.answer === 'documented') {
    const why = sterility(known);
    return { ...known, why, comparison: compareHtml(...parents), sources: [...known.sources, ...(why?.sources ?? []), ...COMPARISON_SOURCES] };
  }
  const opposite = findOpposite();
  const { label, plausible } = estimatePercent(...parents, { oppositeBorn: Boolean(opposite), attemptsFailed: known?.attemptsFailed });
  const result = { answer: plausible ? 'plausible' : 'improbable', ...(known ?? unrecorded(opposite, plausible)) };
  return { ...result, comparison: estimateHtml(...parents, label), sources: [...result.sources, ...COMPARISON_SOURCES] };
}

function resultHtml(result) {
  const photo = result.photo && credits[result.photo];
  const facts = result.answer === 'documented' ? `
    <dl>
      <dt>Male offspring</dt><dd>${result.males}</dd>
      <dt>Female offspring</dt><dd>${result.females}</dd>
      <dt>Record</dt><dd>${result.record}</dd>
    </dl>
    ${result.why ? `<h3>${result.why.title}</h3><p>${result.why.text}</p>` : ''}` : '';
  return `
    ${photo ? `<figure><img src="img/${result.photo}.jpg" alt="${result.name}"><small>Photo: ${photo.by || 'unknown author'}, ${photo.lic}</small></figure>` : ''}
    <div>
      <span class="answer">${ANSWERS[result.answer]}</span>
      <h2>${result.name ?? (result.answer === 'doubtful' ? 'No confirmed hybrid' : 'No known hybrid')}</h2>
      <p>${result.text}</p>
      ${facts}
      ${result.answer === 'documented' && !photo ? '<p><small>No free photo found yet.</small></p>' : ''}
    </div>
    ${result.comparison}`;
}

const link = (url, text) => `<a href="${url}">${text}</a>`;

function photoCredit(id, result) {
  const { by, lic, url } = credits[id];
  return `<li>${link(url, species[id] ? title(id) : result.name)}: ${by || 'unknown author'}, ${lic}</li>`;
}

function showSources(result) {
  $('sources').innerHTML = result.sources.map(id =>
    `<li>${link(sources[id].url, sources[id].title)}. ${sources[id].where}</li>`).join('');
  $('photos').innerHTML = [father, mother, result.photo].filter(Boolean)
    .map(id => photoCredit(id, result)).join('');
}

function showParent(role, id, other) {
  $(role).value = id;
  $(`${role}-photo`).src = `img/${id}.jpg`;
  $(`${role}-photo`).alt = title(id);
  $(`${role}-latin`).textContent = species[id].latin;
  for (const option of $(role).options) option.disabled = option.value === other;
}

function render() {
  const age = splitAge(tree, father, mother);
  const result = findResult(age);
  showParent('father', father, mother);
  showParent('mother', mother, father);
  $('result').innerHTML = resultHtml(result);
  showSources(result);
  $('distance').textContent = `The ${species[father].name} and the ${species[mother].name} split about ${age} million years ago.`;
  drawTree($('tree'), tree, species, father, mother);
}

function readHash() {
  const [f, m] = location.hash.slice(1).split('-');
  if (species[f] && species[m] && f !== m) [father, mother] = [f, m];
  render();
}

const options = Object.entries(species).map(([id]) => `<option value="${id}">${title(id)}</option>`).join('');
$('father').innerHTML = options;
$('mother').innerHTML = options;
$('father').onchange = $('mother').onchange = () => { location.hash = `${$('father').value}-${$('mother').value}`; };
$('swap').onclick = () => { location.hash = `${mother}-${father}`; };

$('known').innerHTML = hybrids.filter(h => h.answer === 'documented').map(h =>
  `<a href="#${h.father}-${h.mother}"><b>${h.name}</b><span>${title(h.father)} × ${species[h.mother].name}</span></a>`).join('');

addEventListener('hashchange', readHash);
addEventListener('resize', () => drawTree($('tree'), tree, species, father, mother));
readHash();
