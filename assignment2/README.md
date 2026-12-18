# Assignment 2 – Banking Data Analysis

Roll No: 075047

## Dataset

I used the Bank Customer Segmentation dataset published by Shivam Bansal on Kaggle.

Source: https://www.kaggle.com/datasets/shivamb/bank-customer-segmentation

The dataset contains 1,048,567 transactions and 9 columns, covering 1 August to 21 October 2016. Each row represents one banking transaction. All monetary values are in INR.

The publisher describes the data as coming from an Indian bank. However, the bank's identity and collection method are not independently verified. The dataset licence is unconfirmed, so the original and cleaned datasets are not included in this repository.

## Business Problem 1: Customer Segmentation

Which customer groups should the marketing manager focus on for targeted marketing campaigns?

Customers are divided into four groups based on their average recorded account balance:

- Low Balance: Below Rs. 10,000
- Medium Balance: Rs. 10,000 to below Rs. 50,000
- High Balance: Rs. 50,000 to below Rs. 1,00,000
- Premium Balance: Rs. 1,00,000 and above

These categories are selected for analysis and are not official banking classifications. Customers without recorded balances are kept separately.

The groups are compared using customer count, average account balance, transaction frequency, average transaction value and contribution to total transaction value.

## Business Problem 2: Regional Banking Performance

Which locations should the regional business manager focus on for customer retention and acquisition?

Locations with available data are ranked by total transaction value. The top ten locations are compared using transaction volume, unique customers, average transaction value and transaction value per customer.

A minimum of 10,000 unique customers is considered for the per-customer comparison to avoid misleading results from small customer groups. All ten selected locations meet this condition.

## Database Structure

Database: banking_analytics

Collection: transactions

Each MongoDB document represents one transaction. TransactionID is unique, while CustomerID can repeat because a customer may perform multiple transactions.

There is no separate customer master collection to validate customer references.

## Data Dictionary

| Field | Data Type | Description |
|---|---|---|
| TransactionID | String | Transaction identifier |
| CustomerID | String | Customer identifier |
| CustomerDOB | Date / Null | Date of birth |
| CustGender | String | Gender code |
| CustLocation | String / Null | Customer location |
| CustAccountBalance | Decimal128 / Null | Account balance in INR |
| TransactionDate | Date | Transaction date |
| TransactionTime | String | Transaction time |
| TransactionAmount (INR) | Decimal128 | Transaction amount |

## Data Cleaning

The dataset was checked using Python before importing it into MongoDB.

- No duplicate transaction IDs were found.
- No missing customer IDs or transaction IDs were found.
- 57,339 placeholder birth dates were replaced with null values.
- 3,397 already missing birth dates were retained as null.
- 1,100 missing gender values were replaced with UNKNOWN.
- Gender category T was retained because its meaning was not confirmed.
- 151 missing locations were retained as null.
- Location names were standardised using uppercase letters and consistent spacing.
- Unique location labels reduced from 9,355 to 9,319.
- 2,369 missing account balances were retained as null.
- Date and time formats were standardised.
- No negative transaction amounts or account balances were found.
- Extreme financial values were retained because they could not be confirmed as errors.

All 1,048,567 records were retained after cleaning.

The cleaning script and validation results are included in data_cleaning.py and validation_results.json.

## Steps to Run

1. Download the dataset from Kaggle.
2. Extract bank_transactions.csv into the assignment folder.
3. Install the required Python libraries:

    py -m pip install -r requirements.txt

4. Run the cleaning script:

    py data_cleaning.py bank_transactions.csv --output output

5. Create the environment file:

    copy .env.example .env

6. Enter the MongoDB connection details privately in the .env file.

7. Import the cleaned dataset into a new, empty collection with sufficient storage:

    py import_data.py output/bank_transactions_cleaned.csv

8. Open MongoDB Compass and connect to the database.
9. Execute the queries from verify_import.js.
10. Execute the business analysis queries from analysis.js.

The customer segmentation query processes customer ID groups separately to overcome the Atlas memory limitation.

The regional query filters missing locations, groups transactions, calculates totals and ranks the locations. Customer-level metrics are then calculated for each shortlisted location.

## Results and Verification

| Metric | Result |
|---|---:|
| Total transactions | 1,048,567 |
| Unique customers | 884,265 |
| Total transaction value | Rs. 1,650,795,731.57 |
| Transactions with valid locations | 1,048,416 |
| Transactions with missing locations | 151 |

The MongoDB results were checked against the cleaned dataset using Python.

Verification commands:

    py source_totals.py output/bank_transactions_cleaned.csv

    py verify_source.py output/bank_transactions_cleaned.csv

## Findings and Recommendations

### Customer Segmentation

Premium customers represent approximately 17.77% of customers but contribute 34.02% of total transaction value.

The medium balance segment has the largest number of customers.

The bank can consider personalised retention campaigns for premium customers and cross-selling campaigns for medium balance customers.

### Regional Banking Performance

Mumbai recorded the highest total transaction value of approximately Rs. 17.97 crore.

Kolkata recorded the highest transaction value per customer among the top ten locations, at Rs. 3,049.23.

Mumbai can be considered for customer retention strategies, while Kolkata can be studied further for high-value banking opportunities.

## Limitations

- The dataset is from 2016 and may not represent current banking behaviour.
- Transaction value does not represent bank revenue or profit.
- Delhi and New Delhi are treated as separate locations.
- Customers may appear in multiple locations.
- The recommendations are based on observed data and require further research.
- MongoDB Atlas storage and memory limitations affected query execution, but the final record count and financial totals matched the cleaned dataset.
- The individual queries were executed in MongoDB Compass. The consolidated analysis script was not separately executed on Atlas.

## Supporting Files

The repository includes Python scripts, MongoDB queries, result files, validation evidence and the assignment report.

Actual MongoDB query screenshots are available in the evidence folder.

Database credentials are not included in the repository.
**Submission Status:** Completed
