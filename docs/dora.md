# NafaSchool DORA Measures

**Measurement period:** 19 November to 15 December 2026
**Repository:** sundayolakunleok-maker/nafaschool-okegbemi
**Source:** GitHub merged pull request history, retrieved through the GitHub REST API.
**Time basis:** PR timestamps were returned in UTC. Weekly merge counts are grouped by Monday-starting weeks in the repository's local reporting period.

## 1. Deployment frequency

There were 13 merged pull requests during the measurement period.

| Week commencing | Merged PRs |
|---|---:|
| 16 November 2026 | 3 |
| 23 November 2026 | 3 |
| 30 November 2026 | 4 |
| 7 December 2026 | 2 |
| 14 December 2026 | 1 |
| **Total** | **13** |

This measure counts merged pull requests to `main`, not individual commits or lines of code.

## 2. Lead time for changes

The median time from PR creation to merge across the 13 merged PRs was **14 minutes 51 seconds**.

The calculation uses each PR's `created_at` and `merged_at` timestamps from GitHub. It measures PR open-to-merge time, not the time from the first code change to production release.

## 3. Merges requiring a revert or fix

Two corrective PRs were identified in the reviewed history:

- **PR #9:** Fixed pupil registration database error handling. It separated database availability errors from unexpected internal errors and added tests.
- **PR #12:** Updated vulnerable Vitest and Vite dependencies. Its verification reported a successful build, 121 passing tests, and zero vulnerabilities from `npm audit`.

PR #2 reverted PR #1, and PR #3 restored it. Their descriptions identify this as a deliberate demonstration of the GitHub revert-and-restore workflow. They are therefore not counted as production defect corrections.

**Reported measure: 2 explicitly identified corrective PRs.** This is a count of corrective PRs in the reviewed history, not proof that only two defects occurred.

## 4. Time to recover

A reliable median recovery time cannot be calculated from the available evidence. The reviewed PR history does not establish a set of real production incidents with independently recorded incident start and service-restoration times.

The PR #2/#3 revert-and-restore exercise is excluded because it was a planned demonstration, not a production incident.

For this measurement period, recovery time is therefore **Not measurable from the available incident records**. Future releases should record incident detection time, mitigation time, and confirmed restoration time.

## 5. Evidence and limitations

Evidence to retain in `docs/review-evidence/`:

- Screenshot of GitHub Insights showing the repository's contribution or pull request activity.
- Screenshot of the merged PR history for the measurement period.
- Screenshot or saved output showing the PR creation and merge timestamps used for the lead-time calculation.
- Supporting PR records for #9 and #12.

The figures describe the GitHub history reviewed for this period. They do not establish production deployment frequency, production incident frequency, or service recovery performance. A merged PR is not automatically proof of a successful production deployment.

## 6. Improvement actions

1. Record incident start, detection, mitigation, and restoration timestamps when incidents occur.
2. Record whether each corrective change addresses a production defect, security issue, or planned exercise.
3. Continue reviewing PR lead time and weekly merge frequency at regular intervals.
4. Keep test, build, security, and review evidence with the relevant PR.
