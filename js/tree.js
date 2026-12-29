const SVG = 'http://www.w3.org/2000/svg';
const ROW = 32;
const TICK_YEARS = 5;

export function pathTo(node, id) {
  if (node === id) return [node];
  for (const child of node.children ?? []) {
    const path = pathTo(child, id);
    if (path) return [node, ...path];
  }
  return null;
}

export function splitAge(tree, a, b) {
  const pathB = pathTo(tree, b);
  return pathTo(tree, a).findLast(node => pathB.includes(node)).age;
}

export function ageText(age) {
  return age < 1 ? `${(age * 1e6).toLocaleString('en')} years ago` : `${age} million years ago`;
}

function add(svg, tag, attributes, text = '') {
  const element = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.textContent = text;
  svg.append(element);
}

function drawScale(svg, age, x, bottom) {
  for (let years = 0; years <= age; years += TICK_YEARS) {
    add(svg, 'path', { d: `M${x({ age: years })} 4V${bottom}`, class: 'guide' });
    add(svg, 'text', { x: x({ age: years }), y: bottom + 18, 'text-anchor': 'middle' }, years || 'Today');
  }
  add(svg, 'text', { x: x({ age: age / 2 }), y: bottom + 42, 'text-anchor': 'middle' }, 'Million years ago');
}

export function drawTree(svg, tree, species, a, b) {
  const pathA = a ? pathTo(tree, a) : [];
  const pathB = b ? pathTo(tree, b) : [];
  const split = pathA.findLast(node => pathB.includes(node));
  const onPath = new Set([...pathA, ...pathB].filter(node => !(pathA.includes(node) && pathB.includes(node))));
  const right = svg.clientWidth - 150;
  const x = node => 2 + (1 - (node.age ?? 0) / tree.age) * (right - 2);
  const lines = [];
  const labels = [];
  const groups = [];
  let row = 0;

  // Il nome sta sul lato esterno del ramo, dove non passano altre linee.
  function placeGroup(node, y, below, top) {
    const position = node === tree ? { x: x(node) + 6, y: top + 17 } : { x: x(node) - 3, y: y + (below ? 17 : -8), 'text-anchor': 'end' };
    groups.push([node.group, { ...position, class: node.genus ? 'group genus' : 'group' }]);
  }

  function place(node, below) {
    if (typeof node === 'string') {
      const y = ROW * row++ + 18;
      labels.push([node, y]);
      return y;
    }
    const ys = node.children.map((child, i) => place(child, i === node.children.length - 1));
    const y = (ys[0] + ys.at(-1)) / 2;
    node.children.forEach((child, i) => lines.push({ on: onPath.has(child), d: `M${x(node)} ${y}V${ys[i]}H${x(child)}` }));
    if (node.group) placeGroup(node, y, below, ys[0]);
    if (node === split) lines.dot = { cx: x(node), cy: y, r: 7 };
    return y;
  }

  svg.replaceChildren();
  place(tree);
  drawScale(svg, tree.age, x, ROW * row + 4);
  // Le linee evidenziate per ultime, altrimenti le grigie le coprono.
  lines.sort((l, m) => l.on - m.on).forEach(l => add(svg, 'path', { d: l.d, class: l.on ? 'on' : '' }));
  if (lines.dot) add(svg, 'circle', lines.dot);
  for (const [name, attributes] of groups) add(svg, 'text', attributes, name);
  for (const [id, y] of labels) add(svg, 'text', { x: right + 10, y: y + 5, class: id === a || id === b ? 'on' : '' }, species[id].name.replace(/^./, c => c.toUpperCase()));
  svg.style.height = `${ROW * row + 54}px`;
}
