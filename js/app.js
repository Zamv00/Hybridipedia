import { drawTree, splitAge } from './tree.js';

const load = async name => (await fetch(`data/${name}.json`)).json();
const [species, tree, hybrids, sources, credits] = await Promise.all(['species', 'tree', 'hybrids', 'sources', 'credits'].map(load));
const $ = id => document.getElementById(id);
const capital = text => text[0].toUpperCase() + text.slice(1);
const title = id => capital(species[id].name);

const ANSWERS = {
  documented: 'Documented',
  doubtful: 'Doubtful',
  plausible: 'Never documented, but plausible',
  improbable: 'Improbable',
};
// Soglia provvisoria, in milioni di anni dalla separazione.
const PLAUSIBLE_UNDER = 7;

let father = 'lion';
let mother = 'tiger';

function findHybrid() {
  return hybrids.find(h => (h.father === father && h.mother === mother)
    || (h.bothWays && h.father === mother && h.mother === father));
}

function estimate(age) {
  const reverse = hybrids.find(h => h.answer === 'documented' && h.father === mother && h.mother === father);
  if (reverse) return {
    answer: 'plausible',
    text: `The opposite cross is documented: it is the ${reverse.name}. With the parents this way round we have found no record.`,
    sources: reverse.sources,
  };
  if (age < PLAUSIBLE_UNDER) return {
    answer: 'plausible',
    text: 'We have found no record of this cross, but the two species are fairly close relatives. This is an estimate based on how recently they split.',
    sources: ['wiki-felid'],
  };
  return {
    answer: 'improbable',
    text: 'We have found no record of this cross. The longer two species have been apart, the less likely it is that an embryo develops. A few distant cats have still managed it, so this is an estimate, not a proof.',
    sources: ['wiki-felid'],
  };
}

function resultHtml(result) {
  const photo = result.photo && credits[result.photo];
  const facts = result.answer === 'documented' ? `
    <dl>
      <dt>Male offspring</dt><dd>${result.males}</dd>
      <dt>Female offspring</dt><dd>${result.females}</dd>
      <dt>Record</dt><dd>${result.record}</dd>
    </dl>` : '';
  return `
    ${photo ? `<figure><img src="img/${result.photo}.jpg" alt="${result.name}"><small>Photo: ${photo.by || 'unknown author'}, ${photo.lic}</small></figure>` : ''}
    <div>
      <span class="answer">${ANSWERS[result.answer]}</span>
      <h2>${result.name ?? 'No known hybrid'}</h2>
      <p>${result.text}</p>
      ${facts}
      ${result.answer === 'documented' && !photo ? '<p><small>No free photo found yet.</small></p>' : ''}
    </div>`;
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
  const result = findHybrid() ?? estimate(age);
  showParent('father', father, mother);
  showParent('mother', mother, father);
  $('result').className = result.photo ? 'result photo' : 'result';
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
