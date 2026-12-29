import { drawTree, speciesIn } from './tree.js';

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
  `<p class="distance"></p>
  <button type="button" class="show-all"></button>
  <svg role="img" aria-label="Evolutionary tree of the ${family.name.toLowerCase()}"></svg>
  <small>${family.treeNote}</small>
  <details class="help"><summary>How to read this tree</summary><small>A wedge is a whole group drawn as one branch, with the number of its species. ${family.treeHelp}</small></details>`;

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
  const full = families.map(() => false);
  let pair;

  // Un albero chiuso non ha larghezza: si disegna solo quando è aperto.
  function draw(i) {
    if (!trees[i].open) return;
    const { tree, species } = families[i];
    const [a, b] = families[i] === pair.family ? [pair.father, pair.mother] : [];
    drawTree(trees[i].querySelector('svg'), tree, species, { a, b, full: full[i] });
    trees[i].querySelector('.show-all').textContent = full[i] ? 'Show fewer species' : `Show all ${speciesIn(tree).length} species`;
  }

  function markChosen() {
    for (const link of hybridContainer.querySelectorAll('a')) {
      const chosen = link.dataset.pairs.split(' ').includes(`${pair.father}-${pair.mother}`);
      link.setAttribute('aria-current', chosen);
    }
  }

  const drawAll = () => trees.forEach((_, i) => draw(i));
  trees.forEach((details, i) => {
    details.ontoggle = () => draw(i);
    details.querySelector('.show-all').onclick = () => {
      full[i] = !full[i];
      draw(i);
    };
  });
  addEventListener('resize', drawAll);

  return function show(next) {
    if (next.family !== pair?.family) {
      for (const list of [trees, lists]) list.forEach((details, i) => { details.open = families[i] === next.family; });
    }
    pair = next;
    trees.forEach((details, i) => { details.querySelector('.distance').innerHTML = families[i] === pair.family ? pair.distance : ''; });
    markChosen();
    drawAll();
  };
}
