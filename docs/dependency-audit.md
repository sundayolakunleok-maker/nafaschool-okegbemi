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
