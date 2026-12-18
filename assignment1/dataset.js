// Assignment 1 - MongoDB Basics & Data Preparation
// Roll Number: 075047
// Domain: Online Retail Management System
// Source: Manually generated synthetic data
// Run using MongoDB Shell on an empty retailDB database.

db = db.getSiblingDB("retailDB");

// Create collections
db.createCollection("customers");
db.createCollection("products");
db.createCollection("orders");

// Insert customers
db.customers.insertMany([
  {_id:"C001", name:"Aarav", city:"Delhi"},
  {_id:"C002", name:"Priya", city:"Mumbai"},
  {_id:"C003", name:"Rahul", city:"Delhi"},
  {_id:"C004", name:"Neha", city:"Pune"},
  {_id:"C005", name:"Rohan", city:"Bangalore"}
]);

// Insert products
db.products.insertMany([
  {_id:"P001", name:"Mouse", category:"Electronics", price:500},
  {_id:"P002", name:"Keyboard", category:"Electronics", price:1200},
  {_id:"P003", name:"Notebook", category:"Stationery", price:100},
  {_id:"P004", name:"Backpack", category:"Accessories", price:800},
  {_id:"P005", name:"Headphones", category:"Electronics", price:1500}
]);

// Insert raw orders with intentional data inconsistencies
db.orders.insertMany([
  {
    _id:"O001", customerId:"C001",
    orderDate:"2026-12-01", status:"Delivered",
    items:[
      {productId:"P001", quantity:2, unitPrice:500}
    ]
  },
  {
    _id:"O002", customerId:"C002",
    orderDate:"2026-12-02", status:"Pending",
    items:[
      {productId:"P002", quantity:1, unitPrice:1200}
    ]
  },
  {
    _id:"O003", customerId:"C003",
    orderDate:"2026-12-03", status:"delivered",
    items:[
      {productId:"P003", quantity:3, unitPrice:100}
    ]
  },
  {
    _id:"O004", customerId:"C004",
    orderDate:"2026-12-04", status:"Cancelled",
    items:[
      {productId:"P004", quantity:1, unitPrice:800}
    ]
  },
  {
    _id:"O005", customerId:"C005",
    orderDate:"2026-12-05", status:"Delivered",
    items:[
      {productId:"P005", quantity:"2", unitPrice:1500}
    ]
  },
  {
    _id:"O006", customerId:"C001",
    orderDate:"2026-12-06", status:"Pending",
    items:[
      {productId:"P002", quantity:1, unitPrice:1200}
    ]
  },
  {
    _id:"O007", customerId:"C002",
    orderDate:"2026-12-07", status:"Delivered",
    items:[
      {productId:"P003", quantity:5, unitPrice:100}
    ]
  },
  {
    _id:"O008", customerId:"C003",
    orderDate:"2026-12-08", status:"Delivered",
    items:[
      {productId:"P004", quantity:2, unitPrice:800}
    ]
  },
  {
    _id:"O009", customerId:"C004",
    orderDate:"2026-12-09", status:"Pending",
    items:[
      {productId:"P005", quantity:1, unitPrice:1500}
    ]
  },
  {
    _id:"O010", customerId:"C005",
    orderDate:"2026-12-10", status:"Delivered",
    items:[
      {productId:"P001", quantity:3, unitPrice:500},
      {productId:"P003", quantity:2, unitPrice:100}
    ]
  }
]);

// Before cleaning
print("Customers:", db.customers.countDocuments());
print("Products:", db.products.countDocuments());
print("Orders:", db.orders.countDocuments());

print("Incorrect statuses:",
  db.orders.countDocuments({
    status: {$nin:["Delivered","Pending","Cancelled"]}
  })
);

print("String quantities:",
  db.orders.countDocuments({
    "items.quantity": {$type:"string"}
  })
);

print("String dates:",
  db.orders.countDocuments({
    orderDate: {$type:"string"}
  })
);

// DATA CLEANING

// 1. Standardize status
printjson(db.orders.updateMany(
  {status:"delivered"},
  {$set:{status:"Delivered"}}
));

// 2. Convert quantity to number
printjson(db.orders.updateOne(
  {_id:"O005"},
  {$set:{"items.0.quantity":2}}
));

// 3. Convert strings to dates
printjson(db.orders.updateMany(
  {orderDate:{$type:"string"}},
  [
    {$set:{orderDate:{$toDate:"$orderDate"}}}
  ]
));

// 4. Calculate order totals
printjson(db.orders.updateMany({}, [
  {
    $set:{
      totalAmount:{
        $sum:{
          $map:{
            input:"$items",
            as:"item",
            in:{
              $multiply:[
                "$$item.quantity",
                "$$item.unitPrice"
              ]
            }
          }
        }
      }
    }
  }
]));

// After cleaning
print("Final customer count:", db.customers.countDocuments());
print("Final product count:", db.products.countDocuments());
print("Final order count:", db.orders.countDocuments());

printjson(db.orders.find().toArray());
