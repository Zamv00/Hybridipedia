import { estimate, ratio } from './estimate.js';
import { ageText } from './tree.js';

const PLAUSIBLE_FROM = 40;
const UNLIKELY_FROM = 20;
const UNDER_FIVE_BAR = 2;

export function estimatePercent(a, b, age, evidence) {
  const exact = estimate(a, b, age, evidence);
  const percent = Math.round(exact / 5) * 5;
  const shown = exact < 5 ? { label: 'Under 5%', bar: UNDER_FIVE_BAR } : { label: `About ${percent}%`, bar: percent };
  const answer = percent >= PLAUSIBLE_FROM ? 'plausible' : percent >= UNLIKELY_FROM ? 'unlikely' : 'improbable';
  return { ...shown, answer };
}

function closeness(value, similarUpTo, farFrom) {
  if (value <= similarUpTo) return 'Similar';
  return value < farFrom ? 'Different' : 'Very different';
}

function row(name, a, b, verdict) {
  const shared = ['Same', 'Similar', ''].includes(verdict);
  return `<tr><th scope="row">${name}</th><td>${a}</td><td>${b}</td><td class="${shared ? '' : 'apart'}">${verdict}</td></tr>`;
}

// A value can be missing for some rare species.
function factRow(name, a, b, unit, judge) {
  const text = value => (value ? `${value}${unit}` : 'Not known');
  return row(name, text(a), text(b), a && b ? judge(a, b) : '');
}

function tableHtml(a, b, age) {
  return `
      <table>
        <thead><tr><td></td><th scope="col">Father</th><th scope="col">Mother</th><td></td></tr></thead>
        <tbody>
          ${factRow('Chromosomes', a.chromosomes, b.chromosomes, '', (x, y) => (x === y ? 'Same' : 'Different'))}
          ${factRow('Weight', a.kg, b.kg, ' kg', (x, y) => closeness(ratio(x, y), 1.5, 4))}
          ${a.pregnancy || b.pregnancy ? factRow('Pregnancy', a.pregnancy, b.pregnancy, ' days', (x, y) => closeness(ratio(x, y), 1.08, 1.3)) : ''}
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
        <p>We start from 90% and lower it for each difference: time since the split, number of chromosomes, weight, length of pregnancy. If the chromosomes are not known we assume that they differ, more so after a long time apart. We skip a missing weight or pregnancy. A failed attempt, or a source that believes the cross impossible, halves it, a hybrid born with the parents swapped adds 20 points. The weights are our choice. ${family.estimateLimits}</p>
      </details>
    </div>`;
}

// The bar is usually below the screen: if it started at once, the animation would end before anyone sees it.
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
