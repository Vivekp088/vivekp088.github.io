# Asteron Supply implementation guide

Start in Dashboard. Select a fiscal year and region to filter monthly results, operating margin, overhead and the department SQL example. The profit forecast always uses FY26 as a holdout. Open Weekly simulation for the operational exercise. Investigate the invoice, decide whether to release funds and check the Friday outcome. Use Profit explorer for the separate retrospective. A single week cannot be used to estimate the historical effect of your decision.

| Phase | Evidence and scope |
| --- | --- |
| 01 Navigation | Dashboard leads to operations and historical analysis. |
| 02 Company data | history.py generates four fiscal years. The seeded mix changes by region. Fixed monthly order counts limit demand inference. |
| 03 Storage | SQLite keys connect sales to customers, products, suppliers and hubs. |
| 04 Pipeline | Monthly replacement, rejected rows and aggregate reconciliation run locally. |
| 05 ERP | Sales, stock, purchasing and invoice matching simulate workflows. No SAP connection. |
| 06 Service | Work current linked tickets in Service desk. The separate incident archive is summarized by hub. |
| 07 BI | Download monthly.csv. Import as monthly, keep period as text, then follow profit.dax. No embedded Power BI service. |
| 08 SQL | Regional profit groups fiscal years and checks for differences. Expect 16 rows and zero differences. |
| 09 Models | Data science tests resolution time and ticket risk on held-out cases. No causal profit predictions. |
| 10 Visual analysis | Compare profit, revenue or units by region and family. Select a series to inspect final-period cost allocation. |
| 11 Reproduction | operations.ipynb and regional.m can check monthly.csv locally. |
| 12 External data | Optional Kaggle study stays separate from Asteron. |
| 13 Governance | Synthetic identifiers only in history. Grain is one month, hub and family. All amounts are whole dollars. |
| 14 Executive review | Friday review evaluates simulated weekly decisions. Check regional shares against dollar totals before recommending expansion. |
| 15 Monitoring | Data checks reports build-time validations only. No live feed. |
| 16 Documentation | Data checks links to this guide, source, notebook and MATLAB. |
| 17 Responsive UI | Scroll the chart on narrow displays. Exact amounts are available below it. |
| 18 Testing | Node exercises both dimensions and every metric and period. Browser tests change controls and run SQL at 320px. Manual accessibility review remains open. |
| 19 Repository | See the enterprise README for local startup and examples. |
| 20 Verification | Rebuild the source and compare with the published snapshot. Automated checks do not replace independent user testing. |

## Reproduce

From the repository root run `python site/enterprise/history.py --check` and `node tests/enterprise.cjs`. In an empty directory run the downloaded `python history.py` to generate asteron.sqlite and monthly.csv. Inspect sales and rejected locally. The site ships aggregates only.

Expected four-year sales total $199,453,833. Deduct $143,955,203 in product costs, $9,579,181 freight and $14,634,394 overhead to get $31,285,055. These are simulated amounts. No tax or interest is modeled.

## Department analysis

The department table has 1,920 rows, one per fiscal month, hub and department. Each bucket allocates a fixed share of overhead. Cumulative rounding ensures the last dollar reconciles. The comparison budget assumes $75,000 per hub each month. These weights model a planning exercise. Do not infer actual team performance or staffing needs from them.

In Python notebook, press Shift + Enter to execute an independent cell against the selected monthly series and team totals. Export to .ipynb before leaving. Skulpt supports a Python subset and runs on demand in a browser worker. Use the exported notebook for a standard Python kernel. Only execute code you trust.

The pricing simulation holds mix, unit cost and overhead constant. The FY26 comparison uses the same month a year earlier and a straight line fitted to the previous 36 months. Each method makes 12 fixed-origin predictions. Compare dollar errors before adopting the more complex model.

## SAP lab and deadline risk

Start with order 4112. Verify the duplicate charge with Purchasing, apply the $800 credit and pay $20,000. For order 4110, Receiving confirms 30 additional boxes. Posting those boxes increases inventory and leaves the invoice amount unchanged. The read-only journal derives from the original documents and accepted weekly actions. It excludes opening cash, taxes and settlement timing. These are simulated processes without SAP APIs.

The ML comparison evaluates queue and priority on the same resolved-ticket cohorts as Data science. The deterministic forest uses seed 160 and 51 bootstrap samples. The score export pairs predicted probabilities with known outcomes. The SQL examples audit model error and ledger movements. The supplier tickets illustrate intake scoring and never authorize payments. These synthetic results provide no evidence of effectiveness on real tickets.
