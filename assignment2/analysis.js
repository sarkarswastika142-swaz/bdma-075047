// Read-only; run in mongosh connected to your cluster.
var tx = db.getSiblingDB('banking_analytics').transactions;
var batches = [];
for (var i=0;i<=9;i++) {
  batches.push(...tx.aggregate([
    {$match:{CustomerID:new RegExp('^C'+i)}},
    {$group:{_id:'$CustomerID', avgBalance:{$avg:'$CustAccountBalance'}, transactionCount:{$sum:1}, totalValue:{$sum:'$TransactionAmount (INR)'}}},
    {$bucket:{groupBy:{$ifNull:['$avgBalance',-1]},boundaries:[-1,0,10000,50000,100000],default:'Premium Balance',output:{customers:{$sum:1},totalTransactions:{$sum:'$transactionCount'},sumCustomerBalances:{$sum:'$avgBalance'},totalTransactionValue:{$sum:'$totalValue'}}}}
  ]).toArray());
}
var combined = {};
for (var b of batches) {
  var k=String(b._id); var z=combined[k] || (combined[k]={customers:0,transactions:0,balanceSum:0,value:0});
  z.customers+=b.customers; z.transactions+=b.totalTransactions; z.balanceSum+=Number(b.sumCustomerBalances.toString()); z.value+=Number(b.totalTransactionValue.toString());
}
printjson(combined);
var top=tx.aggregate([
  {$match:{CustLocation:{$nin:[null,'']}}},
  {$group:{_id:'$CustLocation',totalTransactions:{$sum:1},totalTransactionValue:{$sum:'$TransactionAmount (INR)'},averageTransactionValue:{$avg:'$TransactionAmount (INR)'}}},
  {$sort:{totalTransactionValue:-1,_id:1}},{$limit:10}
]).toArray();
printjson(top);
var regional=[];
for (var city of top) {
  regional.push(...tx.aggregate([
    {$match:{CustLocation:city._id}},
    {$group:{_id:'$CustomerID',transactions:{$sum:1},value:{$sum:'$TransactionAmount (INR)'}}},
    {$group:{_id:city._id,uniqueCustomers:{$sum:1},totalTransactions:{$sum:'$transactions'},totalValue:{$sum:'$value'}}},
    {$project:{uniqueCustomers:1,totalTransactions:1,totalValue:1,valuePerCustomer:{$round:[{$divide:['$totalValue','$uniqueCustomers']},2]}}}
  ]).toArray());
}
printjson(regional);
printjson(regional.filter(x=>x.uniqueCustomers>=10000).sort((a,b)=>Number(b.valuePerCustomer.toString())-Number(a.valuePerCustomer.toString())));
printjson(tx.aggregate([{$group:{_id:{$cond:[{$eq:[{$ifNull:['$CustLocation','']},'']},'Missing Location','Valid Location']},transactions:{$sum:1},totalValue:{$sum:'$TransactionAmount (INR)'}}}]).toArray());
