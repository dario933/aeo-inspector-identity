# US Census place lookup

This local index contains 32,350 Census places across the 50 states, the District of Columbia and Puerto Rico. It covers incorporated places and census-designated places. A place match alone cannot establish a business location, a branch’s service area, a ZIP code or the destination of a booking link. Neighborhoods, alternate local names, postal names and recent changes may have no match.

## How to use it

```js
import { lookupPlace } from './index.mjs';

const result = lookupPlace('Portland', 'ME');
// stateMatch is true. The 12 matching places include Portland borough, PA.
```

Supply a public place name up to 80 characters and optionally a two-letter postal code. Omit the code or pass `null` to skip the state check. The module reads its bundled data without downloading anything or saving input.

- `matched` means at least one place matches nationwide.
- `stateMatch` is true or false for a supplied state and null when the state is omitted.
- `matches` retains each full Census label, two-letter code and seven-digit GEOID as a string. `total` counts those entries. `states` lists each matching jurisdiction once.
- A malformed name or unsupported state code raises `TypeError`. An unfamiliar valid name returns an empty result.

The comparison ignores case, accents, abbreviation periods and repeated spaces. It handles straight and curly apostrophes. Users can omit a final Census designation such as “city”, “borough”, “CDP”, “comunidad” or “zona urbana”. When a common name and a legal designation share the same spelling, both sets of matches remain visible. For example, “Jefferson City” and “Jefferson city” return the same alternatives. Compare the state and the full Census labels to distinguish them.

The explicit aliases “Washington DC”, “Washington, D.C.” and “District of Columbia” select Washington city in DC. Bare “Washington” keeps the nationwide results. No fuzzy matching is applied. Names must start with a letter. The lookup rejects URL-like punctuation except in recognized Census names and DC abbreviations.

## Data and reuse

Source is the U.S. Census Bureau, [2025 Gazetteer Files, Places](https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.2025.html), [national ZIP](https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2025_Gazetteer/2025_Gaz_place_national.zip), accessed December 26, 2026 UTC. This extract keeps only the USPS code, GEOID and NAME. Each record in `data.mjs` starts with the two-character postal code and seven-character GEOID followed by the unmodified name.

The underlying U.S. government data is public domain in the United States under [17 U.S.C. § 105](https://www.law.cornell.edu/uscode/text/17/105). The [repository MIT license](../../LICENSE) applies to the lookup and conversion code. The Census Bureau has not reviewed or endorsed this application.

## Reproduce and verify

From this directory, use Node.js 22 or later. The optional rebuild downloads only the pinned Census archive. The tests work entirely offline.

```sh
node rebuild.mjs
node --test lookup.test.mjs
```

The archive SHA-256 is `49644173a453469d9bd77fb7a493b027f87567e209edaf2078aac7543ac2ee29`. Rebuilding checks this digest before extracting the file, validates the expected columns and counts, rejects duplicate IDs and sorts the records. A changed archive requires manual review. The generated module SHA-256 is `97770fb2d90334db626b6423d9e5f28b8cc5986ee323a26dde5bc0e7c4d13468`.
