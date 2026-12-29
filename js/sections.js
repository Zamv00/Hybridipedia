import { drawTree } from './tree.js';

const title = species => species.name[0].toUpperCase() + species.name.slice(1);

function hybridLinks({ hybrids, species }) {
  return hybrids.filter(h => h.answer === 'documented').map(h =>
    `<a href="#${h.father}-${h.mother}"><b>${h.name}</b><span>${title(species[h.father])} × ${species[h.mother].name}</span></a>`).join('');
}

const treeHtml = family =>
  `<p></p><svg role="img" aria-label="Evolutionary tree of the ${family.name.toLowerCase()}"></svg><small>${family.treeNote}</small>`;

const hybridsHtml = family => `<div class="hybrids">${hybridLinks(family)}</div>`;

function fill(container, families, html) {
  container.innerHTML = families.map(family =>
    `<details><summary>${family.name}</summary>${html(family)}</details>`).join('');
  return [...container.children];
}

export function createSections(families, treeContainer, hybridContainer) {
  const trees = fill(treeContainer, families, treeHtml);
  const lists = fill(hybridContainer, families, hybridsHtml);
  let pair;

  // Un albero chiuso non ha larghezza: si disegna solo quando è aperto.
  function draw(i) {
    if (!trees[i].open) return;
    const { tree, species } = families[i];
    drawTree(trees[i].querySelector('svg'), tree, species, ...(families[i] === pair.family ? [pair.father, pair.mother] : []));
  }

  const drawAll = () => trees.forEach((_, i) => draw(i));
  trees.forEach((details, i) => { details.ontoggle = () => draw(i); });
  addEventListener('resize', drawAll);

  return function show(next) {
    if (next.family !== pair?.family) {
      for (const list of [trees, lists]) list.forEach((details, i) => { details.open = families[i] === next.family; });
    }
    pair = next;
    trees.forEach((details, i) => { details.querySelector('p').textContent = families[i] === pair.family ? pair.distance : ''; });
    drawAll();
  };
}
