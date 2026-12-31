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

function hybridsHtml({ hybrids, species, hybridsNote }) {
  const documented = hybrids.filter(h => h.answer === 'documented');
  const links = list => list.map(h => hybridLink(h, species)).join('');
  return `
    <div class="hybrids with-photo">${links(documented.filter(h => h.photo))}</div>
    <h3>No photo yet</h3>
    <div class="hybrids">${links(documented.filter(h => !h.photo))}</div>
    ${hybridsNote ? `<p>${hybridsNote}</p>` : ''}`;
}

export function createSections(treeContainer, hybridContainer) {
  let pair;
  let full;

  function draw() {
    const { family: { tree, species }, father, mother } = pair;
    drawTree(treeContainer.querySelector('svg'), tree, species, { a: father, b: mother, full });
    treeContainer.querySelector('.show-all').textContent = full ? 'Show fewer species' : `Show all ${speciesIn(tree).length} species`;
  }

  function showFamily(family) {
    full = false;
    treeContainer.innerHTML = treeHtml(family);
    hybridContainer.innerHTML = hybridsHtml(family);
    treeContainer.querySelector('.show-all').onclick = () => {
      full = !full;
      draw();
    };
  }

  function markChosen() {
    for (const link of hybridContainer.querySelectorAll('.hybrids a')) {
      const chosen = link.dataset.pairs.split(' ').includes(`${pair.father}-${pair.mother}`);
      link.setAttribute('aria-current', chosen);
    }
  }

  addEventListener('resize', draw);
  // A closed tree has no width: it must be redrawn when it opens again.
  treeContainer.closest('details').addEventListener('toggle', () => { if (pair) draw(); });

  return function show(next) {
    if (next.family !== pair?.family) showFamily(next.family);
    pair = next;
    treeContainer.querySelector('.distance').innerHTML = pair.distance;
    markChosen();
    draw();
  };
}
