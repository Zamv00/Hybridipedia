import { estimate, ratio } from './estimate.js';

const PLAUSIBLE_FROM = 20;

export function estimatePercent(a, b, age, evidence) {
  const exact = estimate(a, b, age, evidence);
  const percent = Math.round(exact / 5) * 5;
  return { label: exact < 5 ? 'Under 5%' : `About ${percent}%`, plausible: percent >= PLAUSIBLE_FROM };
}

function closeness(value, similarUpTo, farFrom) {
  if (value <= similarUpTo) return 'Similar';
  return value < farFrom ? 'Different' : 'Very different';
}

function row(name, a, b, verdict) {
  const shared = verdict === 'Same' || verdict === 'Similar';
  return `<tr><th scope="row">${name}</th><td>${a}</td><td>${b}</td><td class="${shared ? '' : 'apart'}">${verdict}</td></tr>`;
}

function tableHtml(a, b, age) {
  return `
      <table>
        <thead><tr><td></td><th scope="col">Father</th><th scope="col">Mother</th><td></td></tr></thead>
        <tbody>
          ${row('Chromosomes', a.chromosomes, b.chromosomes, a.chromosomes === b.chromosomes ? 'Same' : 'Different')}
          ${row('Weight', `${a.kg} kg`, `${b.kg} kg`, closeness(ratio(a.kg, b.kg), 1.5, 4))}
          ${row('Pregnancy', `${a.pregnancy} days`, `${b.pregnancy} days`, closeness(ratio(a.pregnancy, b.pregnancy), 1.08, 1.3))}
          <tr><th scope="row">Split</th><td colspan="2">${age} million years ago</td><td class="${age < 7 ? '' : 'apart'}">${age < 7 ? 'Close relatives' : 'Distant'}</td></tr>
        </tbody>
      </table>`;
}

export function compareHtml(a, b, age) {
  return `
    <div class="compare">
      <h3>How the parents compare</h3>
      ${tableHtml(a, b, age)}
    </div>`;
}

export function estimateHtml(a, b, age, label) {
  return `
    <div class="compare estimate">
      <strong>${label}</strong>
      <p>Our rough estimate that a cub could be born if the two mated. No study has measured it.</p>
      ${tableHtml(a, b, age)}
      <details>
        <summary>How we get the number</summary>
        <p>We start from 90% and lower it for each difference: time since the split, number of chromosomes, weight, length of pregnancy. A failed attempt halves it, a hybrid born with the parents swapped adds 20 points. The weights are our choice. The formula gives most documented hybrids a higher number than other pairs, but not all: ocelot and puma get only 15%, and their cubs were born.</p>
      </details>
    </div>`;
}
