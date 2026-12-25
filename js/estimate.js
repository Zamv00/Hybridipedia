// Formula nostra, non presa da uno studio: ogni differenza abbassa la stima.
// I pesi sono scelti a mano e controllati sugli ibridi documentati.
const START = 90;
const DIFFERENT_CHROMOSOMES = 0.7;
const FAILED_ATTEMPTS = 0.5;
const OPPOSITE_BORN = 20;

export const ratio = (a, b) => Math.max(a, b) / Math.min(a, b);

export function estimate(a, b, age, { oppositeBorn = false, attemptsFailed = false } = {}) {
  let percent = START * (1 - age / 20);
  if (a.chromosomes !== b.chromosomes) percent *= DIFFERENT_CHROMOSOMES;
  percent *= ratio(a.kg, b.kg) ** -0.25;
  percent *= Math.max(0, 2 - ratio(a.pregnancy, b.pregnancy));
  if (attemptsFailed) percent *= FAILED_ATTEMPTS;
  return oppositeBorn ? Math.min(START, percent + OPPOSITE_BORN) : percent;
}
