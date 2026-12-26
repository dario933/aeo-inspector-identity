// Maintainer utility only. Production imports the checked-in data directly.
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { inflateRawSync } from 'node:zlib';

const url = 'https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2025_Gazetteer/2025_Gaz_place_national.zip';
const sha256 = '49644173a453469d9bd77fb7a493b027f87567e209edaf2078aac7543ac2ee29';
const response = await fetch(url, { signal: AbortSignal.timeout(60000) });
if (!response.ok) throw new Error('Census returned HTTP ' + response.status);
const zip = Buffer.from(await response.arrayBuffer());
if (createHash('sha256').update(zip).digest('hex') !== sha256) {
  throw new Error('Census file changed. Check the new release before updating the pinned data.');
}

// This exact, digest-checked ZIP has one deflated file with a local size header.
const filenameEnd = 30 + zip.readUInt16LE(26);
const dataStart = filenameEnd + zip.readUInt16LE(28);
if (zip.readUInt32LE(0) !== 0x04034b50 || zip.readUInt16LE(8) !== 8 ||
    zip.toString('ascii', 30, filenameEnd) !== '2025_Gaz_place_national.txt') {
  throw new Error('Unexpected Gazetteer ZIP layout');
}
const bytes = inflateRawSync(zip.subarray(dataStart, dataStart + zip.readUInt32LE(18)));
const [header, ...lines] = new TextDecoder('utf-8', { fatal: true }).decode(bytes).trimEnd().split(/\r?\n/);
if (!header.startsWith('USPS|GEOID|GEOIDFQ|ANSICODE|NAME|') || lines.length !== 32350) {
  throw new Error('Unexpected Gazetteer columns or row count');
}
const ids = new Set();
const rows = lines.map(line => {
  const [state, geoid, , , name] = line.split('|');
  if (!/^[A-Z]{2}$/.test(state) || !/^\d{7}$/.test(geoid) ||
      !/^[\p{L}\p{M}0-9 .',/()-]+$/u.test(name) || ids.has(geoid)) {
    throw new Error('Invalid or duplicate Gazetteer record');
  }
  ids.add(geoid);
  return state + geoid + name;
}).sort();
const content = '// U.S. Census Bureau, 2025 Places Gazetteer. Run node rebuild.mjs to refresh.\n' +
  'export default `' + rows.join('\n') + '`;\n';
await writeFile(new URL('./data.mjs', import.meta.url), content);
console.log('Wrote ' + rows.length + ' Census place records.');
