import { estimate, ratio } from './estimate.js';
import { ageText } from './tree.js';

const PLAUSIBLE_FROM = 20;
const UNDER_FIVE_BAR = 2;

export function estimatePercent(a, b, age, evidence) {
  const exact = estimate(a, b, age, evidence);
  const percent = Math.round(exact / 5) * 5;
  const shown = exact < 5 ? { label: 'Under 5%', bar: UNDER_FIVE_BAR } : { label: `About ${percent}%`, bar: percent };
  return { ...shown, plausible: percent >= PLAUSIBLE_FROM };
}

function closeness(value, similarUpTo, farFrom) {
  if (value <= similarUpTo) return 'Similar';
  return value < farFrom ? 'Different' : 'Very different';
}

function row(name, a, b, verdict) {
  const shared = verdict === 'Same' || verdict === 'Similar';
  return `<tr><th scope="row">${name}</th><td>${a}</td><td>${b}</td><td class="${shared ? '' : 'apart'}">${verdict}</td></tr>`;
}

const days = ({ pregnancy }) => (pregnancy ? `${pregnancy} days` : 'Not known');

function pregnancyRow(a, b) {
  const known = a.pregnancy && b.pregnancy;
  return row('Pregnancy', days(a), days(b), known ? closeness(ratio(a.pregnancy, b.pregnancy), 1.08, 1.3) : '');
}

function tableHtml(a, b, age) {
  return `
      <table>
        <thead><tr><td></td><th scope="col">Father</th><th scope="col">Mother</th><td></td></tr></thead>
        <tbody>
          ${row('Chromosomes', a.chromosomes, b.chromosomes, a.chromosomes === b.chromosomes ? 'Same' : 'Different')}
          ${row('Weight', `${a.kg} kg`, `${b.kg} kg`, closeness(ratio(a.kg, b.kg), 1.5, 4))}
          ${pregnancyRow(a, b)}
          <tr><th scope="row">Split</th><td colspan="2">${ageText(age)}</td><td class="${age < 7 ? '' : 'apart'}">${age < 7 ? 'Close relatives' : 'Distant'}</td></tr>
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

export function estimateHtml(a, b, age, { label, bar }, family) {
  return `
    <div class="compare estimate">
      <strong>${label}</strong>
      <div class="bar" aria-hidden="true"><span style="--percent: ${bar}%"></span></div>
      <p>Our rough estimate that a ${family.young} could be born if the two mated. No study has measured it.</p>
      ${tableHtml(a, b, age)}
      <details>
        <summary>How we get the number</summary>
        <p>We start from 90% and lower it for each difference: time since the split, number of chromosomes, weight, length of pregnancy. A failed attempt, or a source that believes the cross impossible, halves it, a hybrid born with the parents swapped adds 20 points. The weights are our choice. ${family.estimateLimits}</p>
      </details>
    </div>`;
}

// Di solito la barra è sotto lo schermo: se partisse subito, l'animazione finirebbe prima di vederla.
const whenSeen = new IntersectionObserver(entries => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    target.classList.add('seen');
    whenSeen.unobserve(target);
  }
}, { threshold: 1 });

export function animateBar(container) {
  whenSeen.disconnect();
  const bar = container.querySelector('.bar');
  if (bar) whenSeen.observe(bar);
}
