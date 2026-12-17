var c=db.getSiblingDB('banking_analytics').transactions;
printjson(c.aggregate([{$group:{_id:null,documents:{$sum:1},totalAmount:{$sum:'$TransactionAmount (INR)'},missingBalance:{$sum:{$cond:[{$eq:['$CustAccountBalance',null]},1,0]}},missingLocation:{$sum:{$cond:[{$eq:['$CustLocation',null]},1,0]}},missingDOB:{$sum:{$cond:[{$eq:['$CustomerDOB',null]},1,0]}},firstDate:{$min:'$TransactionDate'},lastDate:{$max:'$TransactionDate'}}}]).toArray());
var unique=0; for(var i=0;i<=9;i++){var x=c.aggregate([{$match:{CustomerID:new RegExp('^C'+i)}},{$group:{_id:'$CustomerID'}},{$count:'n'}]).toArray();unique+=x.length?x[0].n:0;} printjson({uniqueCustomers:unique,unmatchedPrefix:c.countDocuments({CustomerID:{$not:/^C[0-9]/}})});
printjson(c.getIndexes());
