# Vivek Patel

[Portfolio](https://vivekp088.github.io/) · [LinkedIn](https://www.linkedin.com/in/vivekp08/) · [GitHub](https://github.com/Vivekp088)

[Enterprise IT Operations Lab](https://vivekp088.github.io/shift/) · [Recruiter view](https://vivekp088.github.io/profile/) · [Race Studio](https://vivekp088.github.io/f1-race-intelligence/studio.html)

Visit the [project directory](https://vivekp088.github.io/apps/) to choose a discipline or a task. The [case studies](https://vivekp088.github.io/#work), [field notes](https://vivekp088.github.io/#journal) and [skills](https://vivekp088.github.io/#skills) open directly from a bookmark.

| Interactive project | Implementation |
| --- | --- |
| [Portfolio terminal](https://vivekp088.github.io/) | [Commands](lab.js) · [Pixel art](scenes.js) |
| [Connection test](https://vivekp088.github.io/#connection) | [Transfer timings](projects/connection.mjs) |
| [Network monitoring replay](https://vivekp088.github.io/#monitor) | [Python model](https://github.com/Vivekp088/network-monitoring-replay) |
| [Consent lab](https://vivekp088.github.io/#consent) | [Decision tests](https://github.com/Vivekp088/cookie-consent-lab) |
| [Network access](https://vivekp088.github.io/#lab) | [VLAN decisions](lab.js) |
| [Access review](https://vivekp088.github.io/#access) | [Role reconciliation](projects/access-review.mjs) |
| [Service reliability](https://vivekp088.github.io/#reliability) | [Outage intervals and availability](projects/reliability.mjs) |

[Interface](index.html) · [Styles](design.css) · [Project tests](tests/projects.test.mjs)

[Sample validation](https://github.com/Vivekp088/laboratory-sample-validation) · [IT onboarding](https://github.com/Vivekp088/it-onboarding-simulator) · [Contact](https://vivekp088.github.io/#contact)

Technology marks from [Simple Icons](https://simpleicons.org/). Trademarks belong to their respective owners.

[Contact](https://vivekp088.github.io/#contact) · [Interactive command guide](https://vivekp088.github.io/#guide)

## Terminal shortcuts

Type `scene f1` for the sunset straight or `summit` for the observatory. `lights` starts a reaction test. `atlas` opens the season globe. Use `launch` to see direct app shortcuts such as `launch inventory` and `launch soc`.

## Practice datasets

[Security evidence library](work/soc/datasets.html) · [Endpoint practice tickets and fleet data](work/tools/datasets.html) · [Analytics CSV library](work/bi/datasets.html). Each library provides downloadable teaching files, direct loading and a bring-your-own-data workflow. Public sources are identified separately from synthetic examples.

## Run a shift

Use [shift cases](shift/) for a guided incident or start with the [employee directory](shift/company.html#lifecycle). An IT operator can record a deployment or rollback. Switch to the data owner for [risk treatment](shift/company.html#grc) or the auditor for [control testing](shift/company.html#audit). These roles operate on local practice records.

For a cross-lab exercise, close all six [onboarding](apps/onboarding/) checks, download the staff handoff, then preview and confirm it in [Shift Desk](apps/desk/). Match the request ID and approved role before assigning a device. The file is unsigned. It excludes technician notes. Return equipment and close assigned tickets before offboarding.

## Preview and test

Serve the repository root with `python -m http.server 8921 --bind 127.0.0.1` and open [the local catalog](http://127.0.0.1:8921/apps/). The site is static. F1 has a separate deployment. With Node 22 and Playwright installed, run the following against the local server.

```sh
node tests/company.cjs
node tests/shift.cjs
node tests/handoffs.cjs
node tests/storage.cjs
```

The [checks workflow](.github/workflows/checks.yml) records browser versions, accessibility checks and source revisions. Update a workspace in its own repository first. After it passes, update the matching pin in the manifest and the workflow together. [Photo publishing](safari/) is maintained separately.

## Ten featured projects

[Browse by task](https://vivekp088.github.io/apps/) · [Architecture and illustrated walkthroughs](https://github.com/Vivekp088/Vivekp088/blob/main/docs/case-studies.md) · [Rutgers incident reporting](work/rutgers/)

| Demo | What to check | Evidence |
| --- | --- | --- |
| [Ticket queue](https://vivekp088.github.io/work/tools/queue.html) | How should a technician decide whether a low disk reading warrants escalation? | [Source](https://github.com/Vivekp088/it-automation-toolkit) · [Case study](https://github.com/Vivekp088/it-automation-toolkit/blob/9c2f9477b5327206eea7b3543cf80346b198ae4b/docs/case-study/README.md) |
| [Incident room](https://vivekp088.github.io/work/soc/shift.html) | Which PowerShell events need review, and which lack enough context to classify? | [Source](https://github.com/Vivekp088/soc-detection-lab) · [Case study](https://github.com/Vivekp088/soc-detection-lab/blob/f7a59f13e5d72ed020196cea143a2fdf28f6653b/docs/case-study/README.md) |
| [IT onboarding](https://vivekp088.github.io/apps/onboarding/) | Can a technician hand off an account while the device check is still failing? | [Source](https://github.com/Vivekp088/it-onboarding-simulator) · [Case study](https://github.com/Vivekp088/it-onboarding-simulator/blob/08f446feec1526159ab0da67b99ada6ddf689a50/docs/case-study/README.md) |
| [Shift Desk](https://vivekp088.github.io/apps/desk/) | What happens to a departure request when the employee still owns a ticket? | [Source](https://github.com/Vivekp088/service-desk-operations) · [Case study](https://github.com/Vivekp088/service-desk-operations/blob/079c311c9b5f9e890c42f91ecc728c92fd67a92e/docs/case-study/README.md) |
| [Restore Check](https://vivekp088.github.io/apps/assurance/) | Can two backup inventories contain the same number of files and still disagree? | [Source](https://github.com/Vivekp088/infrastructure-assurance) · [Case study](https://github.com/Vivekp088/infrastructure-assurance/blob/40d2d35ce481f09f7d12771c68be53f34f89fc1e/docs/case-study/README.md) |
| [Protocol lab](https://vivekp088.github.io/work/network/wire.html) | Where does a client lose connectivity between its first address request and a remote service? | [Source](https://github.com/Vivekp088/network-infrastructure-lab) · [Case study](https://github.com/Vivekp088/network-infrastructure-lab/blob/3e6f68e790f68b34c5b285002c749ec9183759e3/docs/case-study/README.md) |
| [Latency Watch](https://vivekp088.github.io/apps/monitor/) | When does a short latency spike become a sustained incident? | [Source](https://github.com/Vivekp088/network-monitoring-replay) · [Case study](https://github.com/Vivekp088/network-monitoring-replay/blob/9a6e929da13f538a9165f812bf59e66e6595a2fc/docs/case-study/README.md) |
| [Ticket pipeline](https://vivekp088.github.io/work/bi/pipeline.html) | Which tickets belong in the service target denominator? | [Source](https://github.com/Vivekp088/power-bi-service-desk) · [Case study](https://github.com/Vivekp088/power-bi-service-desk/blob/6f3820ab13da24f302255eaa3f5f28d04ba79277/docs/case-study/README.md) |
| [Sample intake](https://vivekp088.github.io/apps/samples/) | How should sample intake handle duplicates and records that need review? | [Source](https://github.com/Vivekp088/laboratory-sample-validation) · [Case study](https://github.com/Vivekp088/laboratory-sample-validation/blob/3f9d1a890730510bc650f4328b328f7f13107124/docs/case-study/README.md) |
| [Race Intelligence](https://vivekp088.github.io/f1-race-intelligence/) | Where did one driver gain time relative to another? | [Source](https://github.com/Vivekp088/f1-race-intelligence) · [Case study](https://github.com/Vivekp088/Vivekp088/blob/main/docs/race-study/README.md) |

### Additional practice

- [Consent Studio](apps/consent/) — verify withdrawal and export a WordPress policy.
- [Lot Ledger](apps/inventory/) — compare held and usable stock, then inspect the practice barcode.
- [F1 circuit globe](https://vivekp088.github.io/f1-race-intelligence/#atlas) · [Lap replay](https://vivekp088.github.io/f1-race-intelligence/replay.html)

The [source manifest](tools/workspace-sources.json) pins each published workspace to an exact tested commit. The CI drift check compares the deployed files and smoke tests with those source commits. To update a release, check out the pinned source repos under `.sources/<slug>`, run `python tools/sync_workspaces.py`, and submit a tested PR. Do not edit mirrored application files directly. The earlier case-study pages remain available as historical versions.

## Terminal and local tools

[Professional profile](https://vivekp088.github.io/profile/) · [Labs](https://vivekp088.github.io/#labs) · [Engineering journal](https://vivekp088.github.io/journal/) · [Browser checks](tests/browser.cjs)

The terminal runs a fixed list of browser commands. Display preferences are local. The SQLite exercise loads a disposable worker on demand. File digests and QR generation run on the device. Weather, public address, DNS and connection measurements require a separate action to contact the named provider.

- [Shift desk](https://github.com/Vivekp088/service-desk-operations) connects tickets, assets and directory changes.
- [Inventory intelligence](https://github.com/Vivekp088/pharma-inventory-intelligence) reconciles usable stock by lot.
- [Infrastructure assurance](https://github.com/Vivekp088/infrastructure-assurance) checks restore integrity, disk space and mock cloud plans.

The browser uses [sql.js 1.13.0](https://github.com/sql-js/sql.js) and [QR Code Generator 1.4.4](https://github.com/kazuhikoarase/qrcode-generator). See the local vendor directory for source notices. Weather data by [Open-Meteo](https://open-meteo.com/).
