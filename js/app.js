import { animateBar, compareHtml, estimateHtml, estimatePercent } from './compare.js';
import { sterility } from './fertility.js';
import { authorAndLicense } from './licenses.js';
import { createPicker } from './picker.js';
import { createSections } from './sections.js';
import { splitAge, yearsText } from './tree.js';

const FILES = ['species', 'tree', 'hybrids', 'sources', 'credits'];
const load = async name => (await fetch(`data/${name}.json`)).json();

async function loadFamily([id, texts]) {
  const data = await Promise.all(FILES.map(file => load(`${id}/${file}`)));
  return { ...texts, ...Object.fromEntries(FILES.map((file, i) => [file, data[i]])) };
}

const $ = id => document.getElementById(id);
const families = await load('families').then(all => Promise.all(Object.entries(all).map(loadFamily))).catch(error => {
  $('result').textContent = 'The data could not be loaded. Check your connection and reload the page.';
  throw error;
});
const capital = text => text[0].toUpperCase() + text.slice(1);
const title = id => capital(species[id].name);

const ANSWERS = {
  documented: 'Documented',
  doubtful: 'Claimed, never confirmed',
  plausible: 'Never documented, but plausible',
  unlikely: 'Never documented, and unlikely',
  improbable: 'Never documented, and very unlikely',
};

const EVIDENCE = {
  genetics: 'Confirmed by genetic tests',
  photo: 'Photos or a preserved specimen',
  reports: 'Written reports only',
};

const showSections = createSections($('tree'), $('known'));

let family = families[0];
let { species, tree, hybrids, sources, credits } = family;
let [father, mother] = family.start;

function findHybrid() {
  return hybrids.find(h => (h.father === father && h.mother === mother)
    || (h.bothWays && h.father === mother && h.mother === father));
}

function findOpposite() {
  return hybrids.find(h => h.answer === 'documented' && h.father === mother && h.mother === father);
}

// Pairs with no known hybrid that a source still talks about.
function findNote() {
  return family.pairNotes?.find(({ groups }) => {
    const [a, b] = [father, mother].map(id => groups.findIndex(group => group.includes(id)));
    return a >= 0 && b >= 0 && a !== b;
  });
}

const NO_RECORD = {
  plausible: () => 'We have found no record of this cross, but the two species have enough in common to make it possible.',
  unlikely: () => 'We have found no record of this cross. The two species still have something in common, but the differences weigh more.',
  improbable: family => `We have found no record of this cross, and the two species are very different. ${family.distantPairs}`,
};

function unrecorded(opposite, note, answer) {
  if (opposite) return {
    text: `The opposite cross is documented: it is the ${opposite.name}. With the parents this way round we have found no record.`,
    sources: opposite.sources,
  };
  if (note) return note;
  return { text: NO_RECORD[answer](family), sources: family.noRecordSources };
}

function findResult(age) {
  const known = findHybrid();
  const parents = [species[father], species[mother], age];
  const comparisonSources = [...family.comparisonSources, species[father].source, species[mother].source].flat().filter(Boolean);
  if (known?.answer === 'documented') {
    const why = sterility(known, family);
    return { ...known, why, comparison: compareHtml(...parents), sources: [...known.sources, ...(why?.sources ?? [])], comparisonSources };
  }
  const opposite = findOpposite();
  const note = findNote();
  const guess = estimatePercent(...parents, { oppositeBorn: Boolean(opposite), attemptsFailed: known?.attemptsFailed || note?.attemptsFailed || note?.believedImpossible, chromosomeWeight: family.chromosomeWeight });
  const answer = note?.believedImpossible ? 'improbable' : guess.answer;
  const result = { answer, ...(known ?? unrecorded(opposite, note, answer)) };
  return { ...result, comparison: estimateHtml(...parents, guess, family), comparisonSources };
}

function resultHtml(result) {
  const photo = result.photo && credits[result.photo];
  const facts = result.answer === 'documented' ? `
    <dl>
      <dt>Male offspring</dt><dd>${result.males}</dd>
      <dt>Female offspring</dt><dd>${result.females}</dd>
      <dt>Record</dt><dd>${result.record}</dd>
      <dt>How we know</dt><dd>${EVIDENCE[result.evidence]}</dd>
    </dl>
    ${result.why ? `<h3>${result.why.title}</h3><p>${result.why.text}</p>` : ''}` : '';
  return `
    ${photo ? `<figure><img src="img/${result.photo}.jpg" alt="${result.name}"><small>Photo: ${authorAndLicense(photo)}</small></figure>` : ''}
    <div>
      <span class="answer">${ANSWERS[result.answer]}</span>
      <h2>${result.name ?? (result.answer === 'doubtful' ? 'No confirmed hybrid' : 'No known hybrid')}</h2>
      <p>${result.text}</p>
      ${facts}
      ${result.answer === 'documented' && !photo ? '<p><small>No photo found yet.</small></p>' : ''}
    </div>
    ${result.comparison}`;
}

const link = (url, text) => `<a href="${url}">${text}</a>`;

function photoCredit(id, result) {
  return `<li><img src="img/${id}.jpg" alt=""><div>${link(credits[id].url, species[id] ? title(id) : result.name)}<small>${authorAndLicense(credits[id])}</small></div></li>`;
}

const sourcesHtml = ids => [...ids].map(id =>
  `<li>${link(sources[id].url, sources[id].title)}<small>${sources[id].where}</small></li>`).join('');

function showSources(result) {
  const about = new Set(result.sources);
  const comparison = new Set(result.comparisonSources.filter(id => !about.has(id)));
  $('about').textContent = result.answer === 'documented' ? 'About this hybrid' : 'About this pair';
  $('sources').innerHTML = sourcesHtml(about);
  $('comparison-sources').innerHTML = sourcesHtml(comparison);
  $('photos').innerHTML = [father, mother, result.photo].filter(Boolean)
    .map(id => photoCredit(id, result)).join('');
}

function showParent(role, id) {
  $(role).textContent = title(id);
  $(`${role}-photo`).src = `img/${id}.jpg`;
  $(`${role}-photo`).alt = title(id);
  $(`${role}-latin`).textContent = species[id].latin;
}

function render() {
  const age = splitAge(tree, father, mother);
  const result = findResult(age);
  document.title = `${result.name ?? `${title(father)} and ${species[mother].name}`} - Hybridipedia`;
  showParent('father', father);
  showParent('mother', mother);
  $('result').innerHTML = resultHtml(result);
  animateBar($('result'));
  showSources(result);
  const distance = `<strong>About ${yearsText(age)}</strong> since the ${species[father].name} and the ${species[mother].name} split`;
  showSections({ family, father, mother, distance });
}

function showFamily(next) {
  family = next;
  ({ species, tree, hybrids, sources, credits } = family);
  $('title').textContent = family.title;
  [...$('families').children].forEach((a, i) => a.setAttribute('aria-current', families[i] === family));
}

function readHash() {
  const [f, m] = location.hash.slice(1).split('-');
  const found = families.find(({ species }) => Object.hasOwn(species, f) && Object.hasOwn(species, m));
  if (found && f !== m) {
    if (found !== family) showFamily(found);
    [father, mother] = [f, m];
  }
  render();
}

const openPicker = createPicker($('picker'), families);
$('father').onclick = () => openPicker({ role: 'father', family, chosen: father, other: mother, then: id => { location.hash = `${id}-${mother}`; } });
$('mother').onclick = () => openPicker({ role: 'mother', family, chosen: mother, other: father, then: id => { location.hash = `${father}-${id}`; } });
// The answer is far above the list: without scrolling back nobody would see that it changed.
$('known').onclick = ({ target }) => { if (target.closest('.hybrids a')) $('result').scrollIntoView(); };
$('swap').onclick = () => { location.hash = `${mother}-${father}`; };

if (families.length > 1) {
  $('families').innerHTML = families.map(f => `<a href="#${f.start.join('-')}">${f.name}</a>`).join('');
}
addEventListener('hashchange', () => {
  readHash();
  // Missing if an ad blocker stops it.
  window.goatcounter?.count?.({ path: `${father}-${mother}`, title: document.title, event: true });
});
showFamily(family);
readHash();
