# Hybridipedia

Pick two animals of the same family and find out whether they can have a hybrid, what it is like, and why. So far it covers felids, canids and equids.

**[Open the site](https://zamv00.github.io/Hybridipedia/)**

![Puma and jaguar: no confirmed hybrid, with our estimate and a comparison of the two species](docs/screenshot.jpg)

## Sources

- Every hybrid cites at least one source, linked at the bottom of the page: studies, Wikipedia, and collections such as Messybeast.
- The page says how we know: genetic tests, photos or preserved specimens, or written reports only. Claims that were never confirmed are marked as such.
- Pairs with no documented hybrid get an estimate in percent. It comes from our own formula and is not a measurement: it helps to compare pairs, not to predict what would happen.

Found a mistake? Open an issue, with a source if you have one.

## Run it locally

`python -m http.server`, then `http://localhost:8000`. There is nothing to install or build. How it is made: [`ARCHITECTURE.md`](ARCHITECTURE.md).

## Licenses

- Code: [MIT](LICENSE).
- Photos: each one keeps the license of its author, listed in [`credits.html`](https://zamv00.github.io/Hybridipedia/credits.html). Some do not allow commercial use.
- Typeface: Schibsted Grotesk, [SIL Open Font License](fonts/OFL.txt).
