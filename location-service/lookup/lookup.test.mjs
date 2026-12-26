import assert from 'node:assert/strict';
import test from 'node:test';
import { lookupPlace } from './index.mjs';
import data from './data.mjs';

test('a nationwide result keeps all distinct states and the original seven-digit identifiers', () => {
  const result = lookupPlace('  portland ', 'me');
  assert.equal(result.matched, true);
  assert.equal(result.stateMatch, true);
  assert.equal(result.total, 12);
  assert.deepEqual(result.states, 'AR CO CT IA IN ME MI ND OR PA TN TX'.split(' '));
  assert.deepEqual(result.matches.find(m => m.state === 'ME'),
    { name: 'Portland city', state: 'ME', geoid: '2360545' });
  assert.equal(result.matches[0].geoid, '0556750');
  assert.equal(lookupPlace('Portland', 'CA').stateMatch, false);
  assert.equal(lookupPlace('Portland').stateMatch, null);
  assert.equal(lookupPlace('Portland', null).stateMatch, null);
});

test('the nationwide comparison can expose ambiguity without treating a prefix as a match', () => {
  const result = lookupPlace('Springfield', 'IL');
  assert.equal(result.total, 22);
  assert.equal(result.stateMatch, true);
  assert.equal(result.states.includes('MO'), true);
  assert.equal(result.states.includes('NY'), false); // Springfield Center
  assert.equal(lookupPlace('Portland borough').total, 1);
  assert.deepEqual(lookupPlace('Portland CDP').states, ['CO', 'CT', 'IA']);
  assert.equal(lookupPlace('Portland city', 'CT').stateMatch, false);
});

test('a place miss stays a miss, with no guess for a similar name', () => {
  assert.deepEqual(lookupPlace('Portlannnd', 'OR'), {
    matched: false, stateMatch: false, states: [], matches: [], total: 0
  });
  assert.equal(lookupPlace('Portlannnd').stateMatch, null);
});

test('Washington can be compared with DC, and explicit DC aliases narrow the result', () => {
  assert.equal(lookupPlace('Washington', 'DC').stateMatch, true);
  for (const place of ['Washington, D.C.', 'Washington DC', 'District of Columbia']) {
    assert.deepEqual(lookupPlace(place).matches,
      [{ name: 'Washington city', state: 'DC', geoid: '1150000' }]);
  }
});

test('Puerto Rico has distinct entries for each Census geography, with accents preserved', () => {
  assert.deepEqual(lookupPlace('Bayamon', 'PR').matches, [
    { state: 'PR', geoid: '7206593', name: 'Bayamón zona urbana' },
    { state: 'PR', geoid: '7206679', name: 'Bayamón comunidad' }
  ]);
  assert.deepEqual(lookupPlace('Bayamón').states, ['PR']);
  assert.equal(lookupPlace('Bayamón comunidad', 'PR').total, 1);
  assert.equal(lookupPlace('San   Juan', 'PR').stateMatch, true);
  assert.equal(lookupPlace('Mayaguez', 'PR').matches[0].name, 'Mayagüez zona urbana');
});

test('normalization preserves city names, common punctuation and Census labels', () => {
  assert.equal(lookupPlace('St Louis', 'MO').stateMatch, true);
  assert.equal(lookupPlace('O’Fallon', 'IL').stateMatch, true);
  assert.equal(lookupPlace('Juneau', 'AK').stateMatch, true);
  assert.equal(lookupPlace('Indianapolis', 'IN').stateMatch, true);
  assert.equal(lookupPlace('Oklahoma City', 'OK').stateMatch, true);
  assert.equal(lookupPlace('Carson', 'NV').stateMatch, false);
});

test('capitalization cannot hide a proper name or a legal label with the same spelling', () => {
  for (const [name, home, alternate] of [['Jefferson City', 'MO', 'GA'], ['Carson City', 'NV', 'CA']]) {
    const expected = lookupPlace(name, home);
    assert.equal(expected.stateMatch, true);
    assert.equal(expected.states.includes(alternate), true);
    for (const spelling of [name.toLowerCase(), name.toUpperCase(), name.replace('City', 'city')]) {
      assert.deepEqual(lookupPlace(spelling, home), expected);
      assert.equal(lookupPlace(spelling, alternate).stateMatch, true);
    }
  }
});

test('reject address and URL forms while retaining genuine numeric, dotted and slash names', () => {
  for (const value of ['123 Main Street', '  45A Broadway', '3rd Avenue', '９９ Oak St',
    'www.example.org', 'omah.a', 'o.maha', 'localhost/admin', '/account', 'example.com/portland']) {
    assert.throws(() => lookupPlace(value), { name: 'TypeError', message: 'Invalid place or state.' });
  }
  assert.equal(lookupPlace('S.N.P.J.', 'PA').stateMatch, true);
  assert.equal(lookupPlace('Hartsville/Trousdale County', 'TN').stateMatch, true);
  assert.equal(lookupPlace('Route 7 Gateway').matched, true);
});

test('reject malformed inputs with one generic message', () => {
  const error = { name: 'TypeError', message: 'Invalid place or state.' };
  for (const value of [null, undefined, 17, false, ['Portland'], {}, '', '   ', '82',
    'A'.repeat(81), 'https://example.org', 'user@example.org', 'a\nb', 'test.com', 'a//b']) {
    assert.throws(() => lookupPlace(value), error);
  }
  for (const state of ['Maine', 'ZZ', 'AA', 'XX', 'GU', ' ME ', '', [], {}, 2]) {
    assert.throws(() => lookupPlace('Portland', state), error);
  }
});

test('results from one call cannot affect later calls', () => {
  const result = lookupPlace('Portland');
  result.matches[0].geoid = '0000000';
  result.states.pop();
  assert.equal(lookupPlace('Portland').matches[0].geoid, '0556750');
  assert.equal(lookupPlace('Portland').states.length, 12);
});

test('all 32,350 Census labels round-trip to their published geographic IDs', () => {
  const lines = data.split('\n');
  const codes = new Set();
  const ids = new Set();
  for (const line of lines) {
    const state = line.slice(0, 2);
    const geoid = line.slice(2, 9);
    const name = line.slice(9);
    const result = lookupPlace(name, state);
    assert.equal(result.stateMatch, true, line);
    assert.ok(result.matches.some(m => m.geoid === geoid && m.name === name), line);
    assert.deepEqual(lookupPlace(name.toUpperCase(), state), result, line);
    assert.deepEqual(lookupPlace(name.toLowerCase(), state), result, line);
    codes.add(state);
    ids.add(geoid);
  }
  assert.equal(lines.length, 32350);
  assert.equal(ids.size, 32350);
  assert.equal(codes.size, 52);
});
