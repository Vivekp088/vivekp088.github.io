# Vivek Patel

[Portfolio](https://vivekp088.github.io/) · [LinkedIn](https://www.linkedin.com/in/vivekp08/) · [GitHub](https://github.com/Vivekp088)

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

## Practice datasets

[Security evidence library](work/soc/datasets.html) · [Endpoint practice tickets and fleet data](work/tools/datasets.html) · [Analytics CSV library](work/bi/datasets.html). Each library provides downloadable teaching files, direct loading and a bring-your-own-data workflow. Public sources are identified separately from synthetic examples.

## Engineering workspaces

[**SOC Detection & Response Lab**](https://vivekp088.github.io/work/soc/) — investigation queue, normalized evidence imports, per-alert drafts. [Field notes](work/soc/guide.html).

[**IT Automation & Service Desk Lab**](https://vivekp088.github.io/work/tools/) — symptom-based troubleshooting, snapshot comparison, technician handoff. [Field guide](work/tools/guide.html).

[**Network Infrastructure Lab**](https://vivekp088.github.io/work/network/) — topology editing, address planning, routing and packet exploration. [Lab notebook](work/network/guide.html).

[**Service Desk Data Lab**](https://vivekp088.github.io/work/bi/) — interactive charts, [SQL and Python exercises](https://vivekp088.github.io/work/bi/code.html), [Power BI, Tableau and Excel files](https://vivekp088.github.io/work/bi/#files).

[**Latency Watch**](https://vivekp088.github.io/apps/monitor/) — replay latency spikes, outages and gaps, compare alert policies and export a shift report.

[**Consent Studio**](https://vivekp088.github.io/apps/consent/) — rehearse opt-in and withdrawal, check policy exceptions and download the WordPress plugin.

The [source manifest](tools/workspace-sources.json) pins each published workspace to an exact tested commit. The CI drift check compares the deployed files and smoke tests with those source commits. To update a release, check out the pinned source repos under `.sources/<slug>`, run `python tools/sync_workspaces.py`, and submit a tested PR. Do not edit mirrored application files directly. The earlier case-study pages remain available as historical versions.

## Workspace 3.5

[Professional profile](https://vivekp088.github.io/profile/) · [Labs](https://vivekp088.github.io/#labs) · [Engineering journal](https://vivekp088.github.io/journal/) · [Browser checks](tests/browser.cjs)

The terminal runs a fixed list of browser commands. Display preferences are local. The SQLite exercise loads a disposable worker on demand. File digests and QR generation run on the device. Weather, public address, DNS and connection measurements require a separate action to contact the named provider.

- [Shift desk](https://github.com/Vivekp088/service-desk-operations) connects tickets, assets and directory changes.
- [Inventory intelligence](https://github.com/Vivekp088/pharma-inventory-intelligence) reconciles usable stock by lot.
- [Infrastructure assurance](https://github.com/Vivekp088/infrastructure-assurance) checks restore integrity, disk space and mock cloud plans.

The browser uses [sql.js 1.13.0](https://github.com/sql-js/sql.js) and [QR Code Generator 1.4.4](https://github.com/kazuhikoarase/qrcode-generator). See the local vendor directory for source notices. Weather data by [Open-Meteo](https://open-meteo.com/).
