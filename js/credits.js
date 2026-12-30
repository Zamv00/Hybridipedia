import { authorAndLicense } from './licenses.js';

const load = async name => (await fetch(`data/${name}.json`)).json();
const capital = text => text[0].toUpperCase() + text.slice(1);

async function familyHtml([id, { name }]) {
  const [species, hybrids, credits] = await Promise.all(['species', 'hybrids', 'credits'].map(file => load(`${id}/${file}`)));
  const subject = photo => capital((species[photo] ?? hybrids.find(h => h.photo === photo)).name);
  const items = Object.entries(credits)
    .map(([photo, credit]) => ({ subject: subject(photo), credit }))
    .sort((a, b) => a.subject.localeCompare(b.subject))
    .map(({ subject, credit }) => `<li><a href="${credit.url}">${subject}</a><small>${authorAndLicense(credit)}</small></li>`);
  return `<h2>${name}</h2><ul>${items.join('')}</ul>`;
}

const families = Object.entries(await load('families'));
document.getElementById('photos-by-family').innerHTML = (await Promise.all(families.map(familyHtml))).join('');
