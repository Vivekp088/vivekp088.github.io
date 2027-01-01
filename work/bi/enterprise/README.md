# Asteron Supply operations and analytics

From the repository root run `python -m http.server 8765 --bind 127.0.0.1 --directory site`. Open [Asteron Supply](http://127.0.0.1:8765/enterprise/) or the [original Service Desk dashboard](http://127.0.0.1:8765/). The workspace works without a database service, MATLAB or Power BI.

## Start with the guide

Open **Guide** at the top of the workspace. On a phone, tap **Menu** to switch sections. Follow ticket #160 through order 4112 and check the $800 credit in **Invoice matching**. Under **Model comparison**, compare the training average, logistic regression, decision tree and 51-tree random forest. Only priority and queue are inputs. Scores help prioritize review. They cannot validate a payment.

## Follow a purchase order

Use PO 4108. The supplier billed 970 boxes at $50 against an order for 1,000. Only 900 are recorded as received. Ask receiving to reconcile the remaining 70 before releasing the invoice. There is no evidence of fraud or of a specific IT cause. The simulation associates existing ticket 109 with this order for context.

All six orders have one product and one invoice each. Amounts are whole US dollars, with no freight, taxes, credits or price differences. Review the part of each invoice exceeding the lower of ordered and received value. Sum those differences individually to get $6,700. Netting all invoices against all receipts happens to produce the same figure here. It would conceal exceptions when other suppliers underbill. The three possible routes are simplified training rules.

## Reproduce the results

- Use Python 3.12 and SQLite 3.37 or newer. Run `python enterprise.py` at the root to rebuild ledger.js from orders.csv, match.sql and the original tickets.csv. The script joins in memory and does not modify the warehouse.
- Run `python enterprise.py --check` and `python -m unittest test_enterprise -v` to check source consistency, keys, amounts and model scores.
- The service desk uses the existing browser engine and embedded ticket snapshot. Compliance counts resolved tickets with hours at or below target, divided by all resolved tickets. The priority filter affects the queue chart and ticket list only.
- Four duration predictors use the same resolved tickets opened in January–April 2026. The baseline predicts the training mean. The group model averages within queue and priority. Ordinary least squares uses the priority deadline in hours with an intercept. Ridge regression adds queue and priority indicators. The scatter plot and scores cover the entire selected May–June test cohort. Missing completion timestamps prevent a strict as-of backtest. Excluding unresolved tickets may understate wait times.
- To reproduce the linear model in MATLAB, download compare.m and tickets.csv to the same folder and run compare from that folder. MATLAB has not been run here.
- Open the existing ServiceDesk.pbip from the Power BI ZIP in Power BI Desktop for ticket analysis. The site charts are browser implementations. The procurement exercise is a separate SQLite model, with no live SAP connection. No operational data is collected.

## Run the company

You start on Monday with $82,000 and six unpaid invoices. Three customer orders arrive each day. Ship available stock for immediate payment, buy shortages in Inventory and resolve the three supplier cases in Service desk. A corrected receipt adds stock. A supplier credit reduces the bill. Purchasing always shows the original evidence. The same three open ticket IDs feed Purchasing, Finance, Data science and Service reports. Open a ticket, review its PO, select the verifying team and return to apply the fix. Each fix takes two working hours. All three start Monday morning and a day contains eight working hours. These are scenario assumptions, not observed durations.

End day carries unshipped orders forward. Finish week freezes outstanding work in the Friday report. Export the Finance CSV before restarting or reloading. State lives in this tab only. The prior five points in the cash chart are illustrative. The operating model omits tax, transit time and credit terms. Ending cash is not profit.

Run `node tests/enterprise.cjs` from the repository root for a complete and incomplete week, payment locks, duplicates and account balances.

## Analyze the week

Open [operations.ipynb](operations.ipynb) in Jupyter with Python 3.10 or newer. Keep orders.csv, match.sql and tickets.csv beside the notebook when running outside the repository. Place asteron-ledger.csv in the working directory for a transaction-by-transaction cash check.

For a separate delivery study, attach [Olist on Kaggle](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce) or supply olist_orders_dataset.csv. Run the helper cell and last cell for Olist alone. The preview uses the first 2,000 data rows of the [Olist order file](https://github.com/olist/work-at-olist-data/blob/master/datasets/olist_orders_dataset.csv), blob 8133513ba3bcf576837c47aedd7fd81c5bb110fc. Of 1,946 eligible delivered orders, 128 arrived after the estimated calendar date. File order can vary. This sample is neither random nor a performance measure for Asteron. No third-party order records are redistributed.

## Follow the service impact

Open Service reports for the current week. Choose Supplier cases to open any of the three linked tickets by ID. Opening snapshot reproduces the original 600 rows. Current week includes completed corrections and their simulated durations. The other 597 rows remain unchanged. Use Export for the filtered selection. A local CSV import stays in the report and cannot modify the business. Reopening the report restores the current week.

The historical model, downloadable Power BI project and source files always use the unchanged opening data. Run the site through HTTP so the dashboard template loads on demand.

## Data science and decisions

Overview opens first. Start with the supplier discrepancy, then expand How do we know? in the case for the SQL and risk model. Data science remains available under Analysis. Compare held-out MAE, RMSE, R² and mean residual for four regressors. The ridge penalty is 2. Logistic regression estimates the probability of exceeding the service target, with a penalty of 1. Both use queue and priority with Identity and P3 as references. Neither penalizes the intercept. Rerun the NumPy audit in operations.ipynb and the evaluation.sql query for an independent comparison. Exports reflect the chosen test queue. Repeated selection on the test set makes comparisons exploratory.

The backlog simulation independently resamples historical resolution hours within each open ticket’s queue and priority, for 2,000 trials seeded with 173. It ignores elapsed ticket age. Adjusting the target is hypothetical. SQL studio runs the existing SQLite WebAssembly distribution in a disposable worker. Queries read the current records, shipment costs, supplier balances and frozen model scores. Results are capped at 100 rows.

Check Sales orders for daily capacity. An extra shift costs $240 and adds two slots for that day. Resolving the scanner incident restores Monday capacity. Operating profit recognizes cost at shipment and accrues $480 per day of payroll and overhead due the following week. The financial statement omits interest, depreciation and tax. The Friday report offers a restart. Refreshing discards the simulation.

## Profit explorer

Open [the ribbon chart](./index.html#profit) and [reproduction guide](PHASES.md). Historical sales use their own freight and overhead assumptions independent of the six purchase orders.
