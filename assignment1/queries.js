// Assignment 1 - MongoDB Queries and Validation
// Roll Number: 075047
// Database: retailDB

db = db.getSiblingDB("retailDB");

// Q1: Filtering - Find delivered orders
print("Q1: Delivered Orders");
printjson(db.orders.find({
  status:"Delivered"
}).toArray());

// Q2: Projection - Display product names and prices
print("Q2: Product Names and Prices");
printjson(db.products.find(
  {},
  {_id:0, name:1, price:1}
).toArray());

// Q3: Sorting - Highest to lowest order amount
print("Q3: Sorted Orders");
printjson(db.orders.find(
  {},
  {_id:1, totalAmount:1}
).sort({totalAmount:-1}).toArray());

// Q4: Count delivered orders
print("Q4: Delivered Order Count");
print(db.orders.countDocuments({
  status:"Delivered"
}));

// Q5: Products priced above INR 1000
print("Q5: Products Above INR 1000");
printjson(db.products.find({
  price:{$gt:1000}
}).toArray());

// Q6: Join orders with customers
print("Q6: Orders with Customer Details");
printjson(db.orders.aggregate([
  {
    $lookup:{
      from:"customers",
      localField:"customerId",
      foreignField:"_id",
      as:"customerDetails"
    }
  },
  {
    $project:{
      _id:1,
      customerName:"$customerDetails.name",
      totalAmount:1,
      status:1
    }
  }
]).toArray());

// Q7: Query embedded product references
print("Q7: Orders Containing Product P001");
printjson(db.orders.find({
  "items.productId":"P001"
}).toArray());

// Q8: Check broken customer references
print("Q8: Broken Customer References");
printjson(db.orders.aggregate([
  {
    $lookup:{
      from:"customers",
      localField:"customerId",
      foreignField:"_id",
      as:"customer"
    }
  },
  {
    $match:{customer:{$size:0}}
  }
]).toArray());

// Q9: Check broken product references
print("Q9: Broken Product References");
printjson(db.orders.aggregate([
  {$unwind:"$items"},
  {
    $lookup:{
      from:"products",
      localField:"items.productId",
      foreignField:"_id",
      as:"product"
    }
  },
  {
    $match:{product:{$size:0}}
  }
]).toArray());

// DATA VALIDATION

// V1: Duplicate order IDs
print("V1: Duplicate Order IDs");
printjson(db.orders.aggregate([
  {$group:{_id:"$_id", count:{$sum:1}}},
  {$match:{count:{$gt:1}}}
]).toArray());

// V2: Missing required fields
print("V2: Missing Values");
printjson(db.orders.find({
  $or:[
    {customerId:null},
    {orderDate:null},
    {status:null},
    {items:null},
    {totalAmount:null},
    {"items.productId":null},
    {"items.quantity":null},
    {"items.unitPrice":null}
  ]
}).toArray());

// V3: Invalid statuses
print("V3: Invalid Statuses");
print(db.orders.countDocuments({
  status:{$nin:["Delivered","Pending","Cancelled"]}
}));

// V4: Incorrect quantity types
print("V4: Incorrect Quantity Types");
print(db.orders.countDocuments({
  "items.quantity":{$type:"string"}
}));

// V5: Invalid numeric ranges
print("V5: Invalid Numeric Ranges");
printjson(db.orders.find({
  $or:[
    {"items.quantity":{$lte:0}},
    {"items.unitPrice":{$lt:0}},
    {totalAmount:{$lt:0}}
  ]
}).toArray());

// V6: Incorrect date types or dates outside scope
print("V6: Invalid Dates");
printjson(db.orders.find({
  $or:[
    {orderDate:{$not:{$type:"date"}}},
    {orderDate:{$lt:ISODate("2026-12-01")}},
    {orderDate:{$gte:ISODate("2026-12-11")}}
  ]
}).toArray());

// V7: Validate calculated order totals
print("V7: Incorrect Order Totals");
printjson(db.orders.find({
  $expr:{
    $ne:[
      "$totalAmount",
      {
        $sum:{
          $map:{
            input:"$items",
            as:"i",
            in:{$multiply:["$$i.quantity","$$i.unitPrice"]}
          }
        }
      }
    ]
  }
}).toArray());

// V8: Final document counts
print("V8: Final Document Counts");
print("Customers:",db.customers.countDocuments());
print("Products:",db.products.countDocuments());
print("Orders:",db.orders.countDocuments());

// V9: Reconcile order values by status
print("V9: Order Summary by Status");
printjson(db.orders.aggregate([
  {
    $group:{
      _id:"$status",
      orderCount:{$sum:1},
      totalValue:{$sum:"$totalAmount"}
    }
  }
]).toArray());
