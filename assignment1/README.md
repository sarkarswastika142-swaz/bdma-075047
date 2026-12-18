# Assignment 1: MongoDB Basics & Data Preparation

**Roll Number:** 075047  
**Domain:** Online Retail Management System  
**Database:** retailDB  
**Tools Used:** MongoDB, MongoDB Compass, MongoDB Shell

## 1. Project Objective

The objective is to create, organize, clean and query
a retail dataset using MongoDB. The database manages
customers, products and customer orders.

## 2. Dataset Source and Scope

The dataset is manually generated synthetic data.
It does not contain real customer information or
actual commercial transactions.

- Source: Self-generated synthetic dataset
- Permission: Created for educational use
- Period: 1 December to 10 December 2026
- Currency: Indian Rupees (INR)
- Customers: 5
- Products: 5
- Orders: 10
- Total documents: 20

### Data Generation Rules

- Every customer, product and order has a unique ID.
- Every order belongs to an existing customer.
- Every order contains at least one product.
- Product quantities must be positive integers.
- Prices must be non-negative numbers.
- Order statuses must be Delivered, Pending or Cancelled.
- Total amount equals the sum of quantity multiplied
  by unit price for all order items.
- Selected data inconsistencies were deliberately
  introduced to demonstrate data cleaning.

## 3. Database Collections

| Collection | Documents | Description |
|---|---:|---|
| customers | 5 | One document per customer |
| products | 5 | One document per product |
| orders | 10 | One document per order |

## 4. Relationships

| Parent | Related Collection | Relationship | Linking Field |
|---|---|---|---|
| customers | orders | One-to-Many | customerId |
| products | orders | Many-to-Many | items.productId |
| orders | items | One-to-Many | Embedded array |

### Relationship Diagram

```mermaid
erDiagram
    CUSTOMERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : references
```

Customers and products are stored in separate
collections and referenced through their IDs.

Order items are embedded inside orders because
they belong directly to a particular order.

Unit price is stored inside each order item to
preserve the price at the time of purchase.

## 5. Sample Documents

### Customer

```json
{
  "_id": "C001",
  "name": "Aarav",
  "city": "Delhi"
}
```

### Product

```json
{
  "_id": "P001",
  "name": "Mouse",
  "category": "Electronics",
  "price": 500
}
```

### Cleaned Order

```json
{
  "_id": "O001",
  "customerId": "C001",
  "orderDate": {
    "$date": "2026-12-01T00:00:00.000Z"
  },
  "status": "Delivered",
  "items": [
    {
      "productId": "P001",
      "quantity": 2,
      "unitPrice": 500
    }
  ],
  "totalAmount": 1000
}
```

## 6. Data Dictionary

### Customers

| Field | Type | Meaning | Allowed Values | Null Allowed |
|---|---|---|---|---|
| _id | String | Customer identifier | Unique C-prefixed ID | No |
| name | String | Customer name | Non-empty text | No |
| city | String | Customer location | Non-empty city name | No |

### Products

| Field | Type | Meaning | Allowed Values | Null Allowed |
|---|---|---|---|---|
| _id | String | Product identifier | Unique P-prefixed ID | No |
| name | String | Product name | Non-empty text | No |
| category | String | Product category | Electronics, Stationery, Accessories | No |
| price | Number | Product price in INR | 0 or greater | No |

### Orders

| Field | Type | Meaning | Allowed Values | Null Allowed |
|---|---|---|---|---|
| _id | String | Order identifier | Unique O-prefixed ID | No |
| customerId | String | Customer reference | Existing customer ID | No |
| orderDate | Date | Order date in UTC | Dataset period | No |
| status | String | Order status | Delivered, Pending, Cancelled | No |
| items | Array | Products ordered | At least one item | No |
| items.productId | String | Product reference | Existing product ID | No |
| items.quantity | Integer | Number of units | Greater than 0 | No |
| items.unitPrice | Number | Unit price in INR | 0 or greater | No |
| totalAmount | Number | Total order value in INR | 0 or greater | No |

## 7. Data Cleaning and Validation

The raw data contained deliberately introduced
inconsistencies for educational purposes.

### Cleaning Report

The following table shows the designed raw-data
issues and expected results after cleaning.

| Check | Before | After | Action |
|---|---:|---:|---|
| Duplicate order IDs | 0 | 0 | No action required |
| Missing required raw fields | 0 | 0 | No action required |
| Inconsistent status | 1 | 0 | Standardized status |
| String quantities | 1 | 0 | Converted to number |
| Incorrect date types | 10 | 0 | Converted to Date |
| Invalid quantity or price ranges | 0 | 0 | No removal required |
| Broken customer references | 0 | 0 | Valid references expected |
| Broken product references | 0 | 0 | Valid references expected |
| Missing calculated totals | 10 | 0 | Calculated totalAmount |
| Total documents | 20 | 20 | All records retained |

### Cleaning Actions

1. Changed "delivered" to "Delivered".
2. Converted the string quantity "2" into numeric 2.
3. Converted orderDate strings into MongoDB Date values.
4. Calculated totalAmount for every order.
5. Checked customer and product relationships.
6. Checked duplicates and missing values.

No documents were deleted during cleaning.

The duplicate-ID query returned an empty array.
The totalAmount update matched and modified all
10 order documents.

The remaining validation results should be confirmed
against the output of queries.js.

## 8. MongoDB Queries

| Query | Operation | Expected Result |
|---|---|---|
| Q1 | Filter delivered orders | 6 orders |
| Q2 | Projection of product names and prices | 5 products |
| Q3 | Sort orders by totalAmount | O005 appears first |
| Q4 | Count delivered orders | 6 |
| Q5 | Products priced above INR 1000 | 2 products |
| Q6 | Join orders with customers using lookup | 10 orders |
| Q7 | Search embedded product references | 2 orders |
| Q8 | Check broken customer references | Empty array |
| Q9 | Check broken product references | Empty array |

## 9. Expected Dataset Summary

| Metric | Expected Value |
|---|---:|
| Total customers | 5 |
| Total products | 5 |
| Total orders | 10 |
| Delivered orders | 6 |
| Pending orders | 3 |
| Cancelled orders | 1 |
| Total value of all orders (INR) | 12800 |
| Delivered order value (INR) | 8100 |
| Pending order value (INR) | 3900 |
| Cancelled order value (INR) | 800 |
| Highest order value (INR) | 3000 |

The total value includes all statuses and should
not be interpreted as realized revenue.

## 10. Repository Files

- README.md: Dataset documentation and explanation
- dataset.js: Raw data creation and cleaning commands
- queries.js: MongoDB queries and validation commands

## 11. Execution Instructions

1. Open MongoDB Compass.
2. Connect to a MongoDB deployment.
3. Open the MongoDB Shell.
4. Execute dataset.js in an empty retailDB database.
5. Execute queries.js after data cleaning.
6. Compare actual outputs with the expected results.

If the dataset already exists, do not repeat
the insertion commands.

Database credentials and connection strings are
not included in the repository.

## 12. Limitations

- The dataset is synthetic and contains only 20 documents.
- It represents a limited ten-day period.
- It is suitable for demonstrating MongoDB fundamentals,
  but not for real-world business forecasting.
- Payment details, discounts, taxes and shipping costs
  are outside the scope of this dataset.

## 13. Conclusion

This assignment demonstrates MongoDB document
creation, embedded documents, referenced relationships,
data cleaning, filtering, projection, sorting,
counting and relationship-aware queries using $lookup.
## 14. Actual Execution Results

The following results were verified using MongoDB Shell.

| Metric | Actual Result |
|---|---:|
| Customers | 5 |
| Products | 5 |
| Orders | 10 |
| Total documents | 20 |
| Duplicate order IDs | 0 |
| Delivered orders | 6 |
| Pending orders | 3 |
| Cancelled orders | 1 |
| Delivered order value | INR 8100 |
| Pending order value | INR 3900 |
| Cancelled order value | INR 800 |
| Total order value | INR 12800 |
| Orders updated with totalAmount | 10 |

The document counts and order totals match the
expected results.
**Submission Status:** Completed
