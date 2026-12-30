const RULE = `In species hybrids, when only one sex is sterile, it is usually the one with two different sex chromosomes. In mammals that is the male. This is called Haldane's rule.`;
const ONE_X = `The leading explanation is that a male has a single X chromosome: if one of its genes does not work well with the other species' genes, there is no second copy to make up for it.`;

const isSterile = text => /sterile/i.test(text);

export function sterility({ males, females, whySterile }, family) {
  if (!isSterile(males)) return null;
  if (whySterile) return { title: 'Why they are sterile', text: whySterile, sources: [] };
  if (family.whySterile) return { title: 'Why they are sterile', ...family.whySterile };
  if (isSterile(females)) return {
    title: 'Why they are sterile',
    text: 'Our sources do not say why. In most sterile hybrids in this list only the males are affected, so a cross where the females are sterile too is unusual.',
    sources: [],
  };
  return { title: 'Why the males are sterile', text: `${RULE} ${ONE_X} ${family.sterileMales.text}`, sources: family.sterileMales.sources };
}
