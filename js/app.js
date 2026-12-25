import { drawTree, splitAge } from './tree.js';

const load = async name => (await fetch(`data/${name}.json`)).json();
const [species, tree, hybrids, credits] = await Promise.all(['species', 'tree', 'hybrids', 'credits'].map(load));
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
const PLAUSIBLE_UNDER = 5;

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
    text: `The opposite cross is documented: it is the ${reverse.name.toLowerCase()}. With the parents this way round we have no record.`,
  };
  if (age < PLAUSIBLE_UNDER) return {
    answer: 'plausible',
    text: 'We have no record of this cross, but the two species are close relatives. This is an estimate based on how recently they split.',
  };
  return {
    answer: 'improbable',
    text: 'We have no record of this cross. After such a long time apart, an embryo is unlikely to develop. This is an estimate, not a proof.',
  };
}

function resultHtml(result) {
  const photo = result.photo && credits[result.photo];
  const facts = result.answer === 'documented' ? `
    <dl>
      <dt>Male offspring</dt><dd>${result.males}</dd>
      <dt>Female offspring</dt><dd>${result.females}</dd>
      <dt>Record</dt><dd>${result.record}</dd>
      <dt>Source</dt><dd>To be added</dd>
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
$('credits').innerHTML = Object.entries(credits).map(([id, c]) =>
  `<li><a href="${c.url}">${species[id] ? title(id) : hybrids.find(h => h.photo === id).name}</a>: ${c.by || 'unknown author'}, ${c.lic}</li>`).join('');

addEventListener('hashchange', readHash);
addEventListener('resize', () => drawTree($('tree'), tree, species, father, mother));
readHash();
