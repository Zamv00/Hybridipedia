const CC = 'https://creativecommons.org';

function licenseUrl(license) {
  if (license === 'Public domain') return `${CC}/publicdomain/mark/1.0/`;
  if (license === 'CC0') return `${CC}/publicdomain/zero/1.0/`;
  const [, terms, version] = license.match(/^CC (\S+) (\S+)$/);
  return `${CC}/licenses/${terms.toLowerCase()}/${version}/`;
}

export const authorAndLicense = ({ by, lic }) => `${by || 'unknown author'}, <a href="${licenseUrl(lic)}">${lic}</a>`;
