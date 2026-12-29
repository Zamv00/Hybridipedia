import { drawTree } from './tree.js';

const title = species => species.name[0].toUpperCase() + species.name.slice(1);

function hybridLink({ father, mother, bothWays, name, photo }, species) {
  const pairs = bothWays ? `${father}-${mother} ${mother}-${father}` : `${father}-${mother}`;
  return `
    <a href="#${father}-${mother}" data-pairs="${pairs}">
      ${photo ? `<img src="img/${photo}.jpg" alt="" loading="lazy">` : ''}
      <b>${name}</b><span>${title(species[father])} × ${species[mother].name}</span>
    </a>`;
}

const treeHtml = family =>
  `<p></p><svg role="img" aria-label="Evolutionary tree of the ${family.name.toLowerCase()}"></svg><small>${family.treeNote}</small>`;

function hybridsHtml({ hybrids, species }) {
  const documented = hybrids.filter(h => h.answer === 'documented');
  const links = list => list.map(h => hybridLink(h, species)).join('');
  return `
    <div class="hybrids with-photo">${links(documented.filter(h => h.photo))}</div>
    <h3>No free photo yet</h3>
    <div class="hybrids">${links(documented.filter(h => !h.photo))}</div>`;
}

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

  function markChosen() {
    for (const link of hybridContainer.querySelectorAll('a')) {
      const chosen = link.dataset.pairs.split(' ').includes(`${pair.father}-${pair.mother}`);
      link.setAttribute('aria-current', chosen);
    }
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
    markChosen();
    drawAll();
  };
}
