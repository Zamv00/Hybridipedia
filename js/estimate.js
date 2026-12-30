// Our own formula, not taken from a study: every difference lowers the estimate.
// The weights are chosen by hand and checked on the documented hybrids.
const START = 90;
const TWO_CHROMOSOMES_APART = 0.7;
const FAILED_ATTEMPTS = 0.5;
const OPPOSITE_BORN = 20;

export const ratio = (a, b) => Math.max(a, b) / Math.min(a, b);

// If a number is not known we assume a difference, larger for an older split: skipping it would raise the estimate.
const chromosomeGap = (a, b, age) => (a.chromosomes && b.chromosomes ? Math.abs(a.chromosomes - b.chromosomes) / 2 : age);

export function estimate(a, b, age, { oppositeBorn = false, attemptsFailed = false, chromosomeWeight = TWO_CHROMOSOMES_APART } = {}) {
  let percent = START * (1 - age / 20);
  percent *= chromosomeWeight ** Math.sqrt(chromosomeGap(a, b, age));
  if (a.kg && b.kg) percent *= ratio(a.kg, b.kg) ** -0.25;
  if (a.pregnancy && b.pregnancy) percent *= Math.max(0, 2 - ratio(a.pregnancy, b.pregnancy));
  if (attemptsFailed) percent *= FAILED_ATTEMPTS;
  return oppositeBorn ? Math.min(START, percent + OPPOSITE_BORN) : percent;
}
