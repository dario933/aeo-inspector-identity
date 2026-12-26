import data from './data.mjs';

// Match a full name or remove one Census designation before folding case.
// "Oklahoma City city" becomes "Oklahoma City". "Carson City" stays intact.
const designation = / (?:city and borough|city|town|CDP|borough|village|municipality|corporation|unified government|consolidated government|metropolitan government|metro government|urban county|comunidad|zona urbana)$/;
const fold = name => name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[’‘]/g, "'").trim().replace(/ +/g, ' ');
const looksLikePathOrHost = /\/|\.[\p{L}\p{N}]/u;
const allowedPunctuation = new Set(['washington d.c.', 'washington, d.c.', 'washington d.c', 'washington, d.c']);

const codes = new Set();
const places = new Map();
for (const line of data.split('\n')) {
  const row = { state: line.slice(0, 2), geoid: line.slice(2, 9), name: line.slice(9) };
  codes.add(row.state);
  const label = row.name.replace(/ \(balance\)$/, '');
  const names = new Set();
  for (const name of [row.name, label, label.replace(designation, '')]) {
    // The Gazetteer has names such as "S.N.P.J." and "Hartsville/Trousdale County".
    const folded = fold(name);
    if (looksLikePathOrHost.test(folded)) allowedPunctuation.add(folded);
    names.add(folded.replaceAll('.', ''));
  }
  if (row.state === 'DC' && row.name === 'Washington city') {
    names.add('washington dc');
    names.add('washington, dc');
    names.add('district of columbia');
  }
  for (const key of names) {
    if (!places.has(key)) places.set(key, []);
    places.get(key).push(row);
  }
}

/** Checked state is an additional comparison. Keep all alternatives visible. */
export function lookupPlace(place, state) {
  if (typeof place !== 'string' || place.length > 80 ||
      !/^ *\p{L}[\p{L}\p{M}0-9 .',’‘/()-]*$/u.test(place) || place.includes('..') ||
      (state != null && (typeof state !== 'string' || !/^[a-z]{2}$/i.test(state)))) {
    throw new TypeError('Invalid place or state.');
  }
  const code = state?.toUpperCase();
  if (code && !codes.has(code)) throw new TypeError('Invalid place or state.');
  const folded = fold(place);
  if (looksLikePathOrHost.test(folded) && !allowedPunctuation.has(folded)) {
    throw new TypeError('Invalid place or state.');
  }
  // Keep both the common name "Jefferson City" and legal label "Jefferson city".
  const matches = (places.get(folded.replaceAll('.', '')) || []).map(row => ({ ...row }));
  const states = [...new Set(matches.map(row => row.state))];
  return {
    matched: matches.length > 0,
    stateMatch: code ? states.includes(code) : null,
    states,
    matches,
    total: matches.length
  };
}
