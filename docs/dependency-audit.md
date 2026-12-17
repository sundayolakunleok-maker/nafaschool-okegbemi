# Task 3 Dependency and Licence Audit

**Project:** NafaSchool mobile client
**Audit date:** 15 December 2026
**Manifest:** `mobile/package.json`
**Version source:** `mobile/package-lock.json`
**Registry checked:** npm

## Direct dependency audit

| Package | Locked version | Purpose | Decision | Licence |
|---|---:|---|---|---|
| expo | 58.1.3 | Expo application runtime | Needed | MIT |
| expo-status-bar | 58.0.6 | Status bar component | Needed | MIT |
| react | 19.3.0 | Mobile application UI | Needed | MIT |
| react-dom | 19.3.0 | Web rendering | Needed | MIT |
| react-native | 0.88.2 | Native mobile components | Needed | MIT |
| react-native-web | 0.21.4 | React Native web support | Needed | MIT |
| @types/react | 19.3.3 | React TypeScript declarations | Needed | MIT |
| typescript | 6.0.3 | Type checking and compilation | Needed | Apache-2.0 |

## Registry and maintainer checks

The npm registry metadata was checked for all eight direct dependencies on 15 December 2026. The registry returned package versions, licence declarations and maintainer listings.

The maintainer listings identify npm registry accounts and associated contact addresses. They do not independently prove the real-world identity of each maintainer.

Registry pages:

- https://www.npmjs.com/package/expo
- https://www.npmjs.com/package/expo-status-bar
- https://www.npmjs.com/package/react
- https://www.npmjs.com/package/react-dom
- https://www.npmjs.com/package/react-native
- https://www.npmjs.com/package/react-native-web
- https://www.npmjs.com/package/@types/react
- https://www.npmjs.com/package/typescript

## Licence review

All eight direct dependencies declare MIT or Apache-2.0 licences in the lockfile.

The course-approved licence allowlist must be checked against the assignment instructions before claiming final approval. This audit records the package declarations; it is not a legal opinion or a complete audit of every transitive dependency.

## Dependency and security decisions

- All eight direct dependencies serve an identified application or development purpose.
- No direct dependency was identified as needless or suspect.
- Existing locked versions were retained rather than upgrading packages solely to match newer registry releases.
- The mobile dependency audit previously reported zero vulnerabilities at the high severity threshold.
- The minimatch override was retained to address the reported dependency vulnerability without downgrading Expo.

## Maintenance

Repeat the dependency and licence review whenever packages are added, removed or upgraded. Review both direct and transitive dependencies before release.

## Full Production Dependency Inventory

A production dependency licence inventory was generated from the mobile project using the npm licence checker.

**Evidence file:** `docs/review-evidence/mobile-license-report.json`

**Total package entries:** 468
**Missing licence declarations:** 0

| Declared licence | Package entries |
|---|---:|
| MIT | 417 |
| ISC | 22 |
| Apache-2.0 | 5 |
| BSD-3-Clause | 5 |
| BlueOak-1.0.0 | 4 |
| BSD-2-Clause | 3 |
| MPL-2.0 | 2 |
| MIT OR CC0-1.0 | 2 |
| Unlicense | 2 |
| Other single-entry declarations | 6 |

The remaining single-entry declarations are BSD-3-Clause OR GPL-2.0, CC-BY-4.0, Python-2.0, MIT OR Apache-2.0, 0BSD and UNLICENSED.

### Additional Licence Review

The following require closer review against the course-approved licence list and applicable licence notices:

- BlueOak-1.0.0 declarations.
- MPL-2.0 declarations.
- CC-BY-4.0 attribution conditions.
- Python-2.0 licence terms.
- The BSD/GPL dual-licence declaration.
- The UNLICENSED project package.
- The dual-licence and public-domain declarations.

The UNLICENSED entry belongs to the private mobile application package, not an external third-party dependency.

The 468 entries describe the production dependency inventory and are distinct from the eight direct dependencies reviewed in the original table.

This inventory does not establish final legal or course-policy approval. The approved licence allowlist and relevant licence texts must still be checked before final compliance is claimed.
