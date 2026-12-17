import argparse,csv,os
from datetime import datetime
from decimal import Decimal
from pymongo import MongoClient
from bson.decimal128 import Decimal128
from dotenv import load_dotenv
load_dotenv()
p=argparse.ArgumentParser(); p.add_argument('csv'); a=p.parse_args()
client=MongoClient(os.environ['MONGODB_URI']); db=client.banking_analytics
c=db.transactions
if c.count_documents({}): raise SystemExit('Collection not empty; use a fresh database or explicitly clear your own test collection before retrying.')
c.create_index('TransactionID',unique=True)
def date(v): return datetime.fromisoformat(v) if v else None
def money(v): return Decimal128(Decimal(v)) if v else None
batch=[]; n=0
with open(a.csv,encoding='utf-8-sig',newline='') as f:
 for r in csv.DictReader(f):
  r['CustomerDOB']=date(r['CustomerDOB']); r['TransactionDate']=date(r['TransactionDate']); r['CustLocation']=r['CustLocation'] or None
  for k in ('CustAccountBalance','TransactionAmount (INR)'): r[k]=money(r[k])
  batch.append(r)
  if len(batch)==5000: c.insert_many(batch); n+=len(batch); batch=[]
 if batch: c.insert_many(batch); n+=len(batch)
c.create_index('CustomerID'); c.create_index('CustLocation'); c.create_index('TransactionDate')
print('Inserted:',n,'Database count:',c.count_documents({}))
