const SVG = 'http://www.w3.org/2000/svg';
const ROW = 32;

const hasGroups = node => (node.children ?? []).some(child => child.group || hasGroups(child));

// The smallest groups with a name, such as Lynx: large ones such as Felinae contain others.
export const isSmallGroup = node => Boolean(node.group) && !hasGroups(node);

export const speciesIn = node => (typeof node === 'string' ? [node] : node.children.flatMap(speciesIn));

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

export function yearsText(age) {
  return age < 1 ? `${(age * 1e6).toLocaleString('en')} years` : `${age} million years`;
}

export function ageText(age) {
  return `${yearsText(age)} ago`;
}

function add(svg, tag, attributes, text = '') {
  const element = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.textContent = text;
  svg.append(element);
}

function drawScale(svg, age, x, bottom) {
  const step = age > 5 ? 5 : 1;
  for (let years = 0; years <= age; years += step) {
    add(svg, 'path', { d: `M${x({ age: years })} 4V${bottom}`, class: 'guide' });
    add(svg, 'text', { x: x({ age: years }), y: bottom + 18, 'text-anchor': 'middle' }, years || 'Today');
  }
  add(svg, 'text', { x: x({ age: age / 2 }), y: bottom + 42, 'text-anchor': 'middle' }, 'Million years ago');
}

export function drawTree(svg, tree, species, { a, b, full }) {
  const pathA = a ? pathTo(tree, a) : [];
  const pathB = b ? pathTo(tree, b) : [];
  const split = pathA.findLast(node => pathB.includes(node));
  const onPath = new Set([...pathA, ...pathB].filter(node => !(pathA.includes(node) && pathB.includes(node))));
  const right = svg.clientWidth;
  const x = node => 2 + (1 - (node.age ?? 0) / tree.age) * (right - 2);
  const lines = [];
  const labels = [];
  const groups = [];
  let row = 0;

  // The name goes on the outer side of the branch, where no other lines pass.
  function placeGroup(node, y, below, bottom) {
    const position = node === tree ? { x: x(node) + 6, y: bottom - 8 } : { x: x(node) - 3, y: y + (below ? 17 : -8), 'text-anchor': 'end' };
    groups.push([node.group, { ...position, class: `group ${node === tree ? 'root' : ''} ${node.genus ? 'genus' : ''}` }]);
  }

  // The date goes on the side opposite the group name. There is no room to the left of the root.
  function placeSplit(node, y, below) {
    lines.dot = { cx: x(node), cy: y, r: 7 };
    const above = node.group ? below : !below;
    const position = x(node) < 140 ? { x: x(node) + 14, y: y + 5 } : { x: x(node) - 10, y: y + (above ? -10 : 21), 'text-anchor': 'end' };
    lines.date = [yearsText(node.age), { ...position, class: 'date' }];
  }

  const isFolded = node => !full && isSmallGroup(node) && !speciesIn(node).some(id => id === a || id === b);

  function place(node, below) {
    if (typeof node === 'string' || isFolded(node)) {
      const y = ROW * row++ + 18;
      labels.push([node, y]);
      if (node.group) lines.push({ d: `M${x(node)} ${y}L${right} ${y - 8}V${y + 8}Z`, class: 'folded' });
      return y;
    }
    const ys = node.children.map((child, i) => place(child, i === node.children.length - 1));
    const y = (ys[0] + ys.at(-1)) / 2;
    node.children.forEach((child, i) => lines.push({ class: onPath.has(child) ? 'on' : '', d: `M${x(node)} ${y}V${ys[i]}H${x(child)}` }));
    if (node.group) placeGroup(node, y, below, ys.at(-1));
    if (node === split) placeSplit(node, y, below);
    return y;
  }

  svg.replaceChildren();
  place(tree);
  drawScale(svg, tree.age, x, ROW * row + 4);
  // Highlighted lines go last, or the gray ones would cover them.
  lines.sort((l, m) => (l.class === 'on') - (m.class === 'on')).forEach(l => add(svg, 'path', l));
  if (lines.dot) add(svg, 'circle', lines.dot);
  for (const [name, attributes] of groups) add(svg, 'text', attributes, name);
  if (lines.date) add(svg, 'text', lines.date[1], lines.date[0]);
  for (const [node, y] of labels) {
    const name = node.group ? `${node.group} (${speciesIn(node).length})` : species[node].name.replace(/^./, c => c.toUpperCase());
    add(svg, 'text', { x: right + 10, y: y + 5, class: node === a || node === b ? 'on' : '' }, name);
  }
  svg.style.height = `${ROW * row + 54}px`;
}
