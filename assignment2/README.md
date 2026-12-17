# Assignment 2 | Roll 075047
**Customer segmentation and regional banking performance using MongoDB**

Individual submission (15 marks). This is not the shared team project.

## Source and scope
Shivam Bansal, [Bank Customer Segmentation (1M+ Transactions)](https://www.kaggle.com/datasets/shivamb/bank-customer-segmentation), Kaggle. Download `archive.zip` from the source and extract `bank_transactions.csv` in this folder. Publisher describes Indian bank transaction data; upstream provenance and collection method are not independently verified. Dataset licence could not be confirmed from the accessible source; do not redistribute raw or cleaned customer-level data. Only scripts, aggregated results and evidence are provided. Period 2016-08-01 to 2016-10-21, INR, one row per transaction. Confirm this dataset differs from Assignment 1 before submitting.

## Problems
- **P1 (marketing manager):** Which balance segments warrant differentiated marketing? Population: all recorded customer IDs in the period; mean of each customer's observed non-null balances determines segment. Metrics: unique customers, frequency (transactions/customers), average transaction amount (value/transactions), average customer balance, transaction share (segment value/all value). Thresholds 10k, 50k, 100k INR are transparent exploratory bands, not official bank tiers. Missing balance customers form a separate group.
- **P2 (regional business manager):** Which reported locations warrant retention or acquisition research? Population: transactions with known location in the same period. Rank total value; examine per-customer value for top ten only, requiring >=10,000 distinct customers to reduce small-base distortion. This is an exploratory support floor, not a statistical significance test. Location-specific customer counts may overlap.

## Model and quality
Database `banking_analytics`, collection `transactions`, one document per transaction; transaction ID unique, customer ID repeated. Demographics and balance are observed attributes embedded in each transaction; no separate customer master exists to validate foreign keys. BSON dates for dates; string for time; Decimal128 for INR. The field definitions and cleaning findings are below; machine-readable evidence is in `validation_results.json`.

### Data dictionary

| Field | Intended MongoDB type | Meaning |
|---|---|---|
| TransactionID | string | Unique transaction identifier |
| CustomerID | string | Customer identifier, may repeat |
| CustomerDOB | date or null | Birth date, cleaned ISO date in CSV; century assumption applies |
| CustGender | string | M, F, T (meaning unverified), UNKNOWN |
| CustLocation | string or null | Reported location label, normalised |
| CustAccountBalance | decimal or null | Recorded balance in INR; not additive across transactions |
| TransactionDate | date | Transaction date, ISO date in CSV |
| TransactionTime | string | Time of day HH:MM:SS, timezone unspecified |
| TransactionAmount (INR) | decimal | Transaction amount in INR, not revenue |

### Cleaning and validation findings
- 1,048,567 transaction rows, 9 fields, 884,265 distinct customer IDs; no duplicate rows or transaction IDs.
- 3,397 missing birth dates and 57,339 placeholder birth dates (1/1/1800) result in 60,736 null cleaned birth dates. Two-digit birth years are interpreted relative to the 2016 transaction date; this assumption cannot resolve all century ambiguity. Do not use age for primary segmentation.
- 1,100 missing gender values mapped to UNKNOWN; one T value retained as originally coded because its meaning is not documented.
- 151 missing locations retained as null; trim, uppercase and collapse whitespace reduces distinct non-null labels from 9,355 to 9,319. Labels are not geographically verified; do not conflate location strings with official cities or states.
- 2,369 missing balances retained as null. Exclude missing balances from balance-based calculations, not all analysis.
- Dates converted to YYYY-MM-DD; transaction times zero-padded and converted to HH:MM:SS. No invalid transaction dates or times. Actual dates 2016-08-01 to 2016-10-21, not necessarily continuous.
- No negative balances or amounts. Zero and large values retained because no evidence establishes that they are errors. Max balance INR 115,035,495.10; max transaction INR 1,560,034.99.
- All 1,048,567 rows retained (100%). No artificial imputation or invented records.



## Reproduce (Windows CMD, from assignment2)
1. Download/extract source as above. `py -m pip install -r requirements.txt`
2. `py data_cleaning.py bank_transactions.csv --output output`
3. `copy .env.example .env` and edit URI privately in Notepad. Do not commit `.env`.
4. **Only on an empty collection** with enough storage: `py import_data.py output/bank_transactions_cleaned.csv`. Existing verified Atlas data need not be imported again. Import may fail to create secondary indexes if cluster quota is reached. Do not delete existing databases.
5. Connect Compass shell to the same server; paste `verify_import.js`, then `analysis.js`. Alternatively use mongosh with your private connection string and `--file` (do not save URI in scripts).
6. `py source_totals.py output/bank_transactions_cleaned.csv` independently checks source totals against `expected_results.json`.
7. `py verify_source.py output/bank_transactions_cleaned.csv` independently calculates CSV outputs and checks observed MongoDB values in integer paise.

## Results and evidence
- P1: `customer_segments.csv`, `analysis.js` first section; screenshot 205751.
- P2: `regional_results.csv`, `analysis.js` regional sections; screenshots 205903 through 210120.
- Reconciliation: 1,048,567 transactions; 884,265 unique customers; INR 1,650,795,731.57. Valid location 1,048,416 / INR 1,650,553,207.16; missing 151 / INR 242,524.41; top ten 546,606 / INR 902,629,925.34. The user executed the underlying queries in Compass; consolidated scripts are reproducible versions, not separately run on Atlas.
- Atlas storage quota error was observed, but subsequent count, sum and unique-customer checks matched. Customer grouping exceeded memory, solved via disjoint ID-prefix batches. No sampling. Secondary index completion not confirmed.
- See `assignment2_report.docx` for interpretations, recommendations and limitations.

Charts are embedded in the single Word report. Independent verification output is in `verification_log.txt`.

## Submission
Upload this `assignment2/` folder to your individual repository `bdma-075047` alongside your existing `assignment1/`. Never upload credentials or source CSV. Submit the repository link through LMS as instructed in class.
