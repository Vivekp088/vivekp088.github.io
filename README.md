# Vivek Patel

[Portfolio](https://vivekp088.github.io/) · [LinkedIn](https://www.linkedin.com/in/vivekp08/) · [GitHub](https://github.com/Vivekp088)

[Enterprise IT Operations Lab](https://vivekp088.github.io/shift/) · [Recruiter view](https://vivekp088.github.io/profile/) · [Race Studio](https://vivekp088.github.io/f1-race-intelligence/studio.html)

Visit the [project directory](https://vivekp088.github.io/apps/) to choose a discipline or a task. The [case studies](https://vivekp088.github.io/#work), [field notes](https://vivekp088.github.io/#journal) and [skills](https://vivekp088.github.io/#skills) open directly from a bookmark.

| Interactive project | Implementation |
| --- | --- |
| [Portfolio terminal](https://vivekp088.github.io/) | [Commands](lab.js) · [Pixel art](scenes.js) |
| [Network Diagnostics](https://vivekp088.github.io/network/) | [Transfer timings](projects/connection.mjs) |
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

## Project walkthroughs

[Open the project directory](https://vivekp088.github.io/apps/)

| Project | Practical workflow |
| --- | --- |
| [F1 Race Intelligence](https://vivekp088.github.io/f1-race-intelligence/) | [Tour the globe](https://vivekp088.github.io/f1-race-intelligence/#atlas), inspect sector guides and [replay a lap](https://vivekp088.github.io/f1-race-intelligence/replay.html) |
| [SOC detection and response](work/soc/) | Triage events and review [Rutgers incident reporting](work/rutgers/) |
| [IT automation and service desk](work/tools/) | Complete [onboarding](apps/onboarding/) and import staff into [Shift Desk](apps/desk/) |
| [Network infrastructure and monitoring](work/network/) | Replay an incident in [Latency Watch](apps/monitor/) and draft a Shift Desk ticket |
| [Service desk data lab](work/bi/) | Compare SQL and Python results with native BI files |
| [Consent Studio](apps/consent/) | Test withdrawal and export a WordPress policy |
| [Laboratory Sample Tracking & Validation](apps/samples/) | Check fictional records, transfer to SQLite and explore the [warehouse label station](apps/inventory/) for assigning and scanning Code 128 barcodes |
| [Infrastructure assurance](apps/assurance/) | Verify a recovered workspace against its SHA-256 manifest |

The [source manifest](tools/workspace-sources.json) pins each published workspace to an exact tested commit. The CI drift check compares the deployed files and smoke tests with those source commits. To update a release, check out the pinned source repos under `.sources/<slug>`, run `python tools/sync_workspaces.py`, and submit a tested PR. Do not edit mirrored application files directly. The earlier case-study pages remain available as historical versions.

## Terminal and local tools

[Professional profile](https://vivekp088.github.io/profile/) · [Labs](https://vivekp088.github.io/#labs) · [Engineering journal](https://vivekp088.github.io/journal/) · [Browser checks](tests/browser.cjs)

The terminal runs a fixed list of browser commands. Display preferences are local. The SQLite exercise loads a disposable worker on demand. File digests and QR generation run on the device. Weather, public address, DNS and connection measurements require a separate action to contact the named provider.

- [Shift desk](https://github.com/Vivekp088/service-desk-operations) connects tickets, assets and directory changes.
- [Inventory intelligence](https://github.com/Vivekp088/pharma-inventory-intelligence) reconciles usable stock by lot.
- [Infrastructure assurance](https://github.com/Vivekp088/infrastructure-assurance) checks restore integrity, disk space and mock cloud plans.

The browser uses [sql.js 1.13.0](https://github.com/sql-js/sql.js) and [QR Code Generator 1.4.4](https://github.com/kazuhikoarase/qrcode-generator). See the local vendor directory for source notices. Weather data by [Open-Meteo](https://open-meteo.com/).

## VivekOS

Open `/terminal/` or choose **Open VivekOS**. Use **Apps** to search, **Explorer** to browse projects and **Notebook** to work through six investigations. On a desktop, drag a title bar, resize from the lower right or press Alt + Shift with Left or Right to split the screen. Up maximizes and Down restores. Small screens show one app at a time.

Minimizing keeps notes in memory. Export notes before closing an app, leaving VivekOS or refreshing. Optional session restoration remembers the wallpaper and up to eight app identifiers and layout modes on this browser. It does not save form contents.

Network Diagnostics also opens independently at `/network/`. Measurements require an explicit start. Browser timing includes the path to the test service and cannot isolate Wi-Fi performance. Local history is optional and holds up to five results. The separate public address lookup is masked and excluded from exports.

### Investigate an outage

Serve this branch using the [local setup](#preview-and-test). Open [VivekOS locally](http://127.0.0.1:8921/?view=terminal) and select **Mission Control → The Night Shift**. A service is down. Is it a missing DNS record, a failed release or a switch port on the wrong VLAN?

1. Check the gateway, name lookup and service health. Compare the results with recent changes.
2. Pick a repair. An incorrect change costs five simulated minutes.
3. Verify recovery before closing the incident. Download the report to review missed clues and prevention steps.

The [simulation](night/night.js) uses synthetic events and runs locally. The console accepts a fixed set of actions. It cannot change a real network.

| Terminal command | What to try |
| --- | --- |
| `mission` | Drag a window preview onto a screen position or select a window and choose a layout. Previews sketch the layout without copying notes or form values. |
| `sysmon` | Compare frame rate and estimated JavaScript heap usage where supported. **Test response** times one request to this site. It includes server time and cannot measure bandwidth. |
| `night` | Open the incident simulator. Tap the checks or type commands such as `lookup` and `changes`. |

[Window and monitor code](v3/control.js) · [Browser regression tests](tests/browser.cjs)

### Paired workspaces and timing

Open **Mission Control** from the top bar or press Alt + Shift + W. Choose **SOC + Notebook** to place the evidence and your notes side by side. On a phone, tap the overlapping windows to switch apps. Your notes stay in memory.

The clock, Tools menu and console command `timer` open the same stopwatch. It uses elapsed time, retains the last 20 splits and shows the best split since reset. Closing the panel keeps time running. Exiting the desktop pauses it. Refreshing clears it. Optional mouse ripples are off by default and follow reduced-motion preferences.

## Portfolio desktop

The root URL opens VivekOS on first visit. Use Website or `/?view=site` for the standard portfolio. Website and Open VivekOS remember the selected view locally. The explicit `/terminal/` link always opens the desktop. Section links and role links still open the standard page. Both views share the same projects.

The first boot per tab is skippable and respects reduced motion. Wallpaper opens the scene picker. A choice is stored locally. Use Full screen to preview and Escape to return. Small screens use a lower pixel budget and animation cadence.

Power opens the screensaver and shutdown controls. The idle screen starts after roughly three minutes and can be turned off in Settings. It is a visual effect, not a security lock. Switching views or waking retains open windows in this page. Confirmed shutdown closes windows and discards temporary notes. Download notes first.

### Desktop controls and file handling

- Use the magnifying glass or Ctrl/Cmd + K to find apps, actions, and wallpapers. Arrow keys and Enter work in the command palette.
- Drag icons on desktop or choose Arrange, tap an app, tap its destination and apply. Only the ordered list of app identifiers is stored for this feature. Reset order restores the original layout after applying.
- Explorer organizes project links, career documents and journal entries. Search covers all folders. Stars and text edits last until Explorer closes or the page reloads. The text editor reads a selected UTF-8 TXT or Markdown file up to 200 KB locally. Download a copy before closing. The original file stays unchanged.
- The bell lists up to 20 recent desktop events in memory. It never requests system notification permission. It excludes file names, file contents, commands and search text.
