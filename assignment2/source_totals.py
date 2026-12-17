import csv,json,sys
from decimal import Decimal
n=0; total=Decimal(0); customers=set(); missing={k:0 for k in ('CustAccountBalance','CustLocation','CustomerDOB')}; first='9999'; last=''
with open(sys.argv[1],encoding='utf-8-sig',newline='') as f:
 for r in csv.DictReader(f):
  n+=1; total+=Decimal(r['TransactionAmount (INR)']); customers.add(r['CustomerID']); first=min(first,r['TransactionDate']); last=max(last,r['TransactionDate'])
  for k in missing: missing[k]+=not r[k]
print(json.dumps(dict(documents=n,totalAmount=str(total),uniqueCustomers=len(customers),missing=missing,firstDate=first,lastDate=last),indent=2))
