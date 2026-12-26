const RULE = `In species hybrids, when only one sex is sterile, it is usually the one with two different sex chromosomes. In mammals that is the male. This is called Haldane's rule.`;
const ONE_X = `The leading explanation is that a male has a single X chromosome: if one of its genes does not work well with the other species' genes, there is no second copy to make up for it.`;
const CAT_STUDY = `A study of two hybrid cat breeds found that in the testes of sterile males the genes on the X chromosome were too active.`;

const isSterile = text => /sterile/i.test(text);

export function sterility({ males, females }) {
  if (!isSterile(males)) return null;
  if (isSterile(females)) return {
    title: 'Why they are sterile',
    text: 'Our sources do not say why. In most sterile hybrids in this list only the males are affected, so a cross where the females are sterile too is unusual.',
    sources: [],
  };
  return { title: 'Why the males are sterile', text: `${RULE} ${ONE_X} ${CAT_STUDY}`, sources: ['haldane', 'davis'] };
}
