import { isSmallGroup } from './tree.js';

const capital = text => text[0].toUpperCase() + text.slice(1);
// Nobody types the accent of Grévy's, and phones write a curly apostrophe.
const plain = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'\u2019]/g, '');

// Species outside any small group, such as the manul, go at the end with the others.
function groupSpecies({ tree, name }) {
  const groups = new Map();
  const others = [];
  function visit(node, group) {
    if (typeof node === 'string') {
      if (!group) others.push(node);
      else groups.set(group, [...(groups.get(group) ?? []), node]);
      return;
    }
    const own = isSmallGroup(node) ? node.group : group;
    node.children.forEach(child => visit(child, own));
  }
  visit(tree);
  return [...groups, [`Other ${name.toLowerCase()}`, others]].filter(([, ids]) => ids.length);
}

function groupHtml([group, ids], { species }, chosen, other) {
  const buttons = ids.map(id => `
    <button type="button" value="${id}" data-search="${plain(`${names(species[id])} ${species[id].latin} ${group}`)}"
      ${id === chosen ? 'aria-current="true"' : ''} ${id === other ? 'disabled' : ''}>${capital(species[id].name)}</button>`);
  return `<section><h3>${group}</h3>${buttons.join('')}</section>`;
}

const names = ({ name, aka = [] }) => [name, ...aka].join(' ');

function hybridsHtml(families) {
  const buttons = families.flatMap(({ hybrids }) => hybrids)
    .filter(({ answer }) => answer === 'documented')
    .map(h => `<button type="button" value="${h.father}-${h.mother}" data-hybrid data-search="${plain(names(h))}">${h.name}</button>`);
  return `<section><h3>Hybrids</h3>${buttons.join('')}</section>`;
}

export function createPicker(dialog, families) {
  const [heading, search, list, empty] = ['h2', 'input', '.species', '.empty'].map(selector => dialog.querySelector(selector));
  const matches = () => [...list.querySelectorAll('button:not([hidden], :disabled)')];
  let onPick;

  function filter() {
    const text = plain(search.value.trim());
    for (const button of list.querySelectorAll('button')) {
      button.hidden = !button.dataset.search.includes(text) || (!text && 'hybrid' in button.dataset);
    }
    for (const section of list.children) section.hidden = !section.querySelector('button:not([hidden])');
    empty.hidden = [...list.children].some(section => !section.hidden);
  }

  function pick(id) {
    dialog.close();
    if (id.includes('-')) location.hash = id;
    else onPick(id);
  }

  search.oninput = filter;
  search.onkeydown = event => {
    if (event.key === 'Enter' && search.value.trim() && matches().length) pick(matches()[0].value);
  };
  list.onclick = ({ target }) => { if (target.value) pick(target.value); };
  dialog.querySelector('.close').onclick = () => dialog.close();
  // A click outside the panel lands on the dialog itself.
  dialog.onclick = ({ target }) => { if (target === dialog) dialog.close(); };

  return function open({ role, family, chosen, other, then }) {
    onPick = then;
    heading.textContent = `Choose the ${role}`;
    list.innerHTML = groupSpecies(family).map(group => groupHtml(group, family, chosen, other)).join('') + hybridsHtml(families);
    search.value = '';
    filter();
    dialog.showModal();
    // On a phone the keyboard would cover the list: it opens only by tapping the search.
    if (matchMedia('(hover: hover)').matches) search.focus();
  };
}
