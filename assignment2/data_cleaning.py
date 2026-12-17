import pandas as pd
import numpy as np
import json, argparse
from pathlib import Path
p=argparse.ArgumentParser(); p.add_argument('input'); p.add_argument('--output',default='output'); a=p.parse_args()
out=Path(a.output); out.mkdir(parents=True,exist_ok=True)
d=pd.read_csv(a.input); raw=d.copy()
# Parse dates using explicit day/month/year convention.
t=pd.to_datetime(d.TransactionDate,format='%d/%m/%y',errors='coerce')
b=pd.to_datetime(d.CustomerDOB,format='%d/%m/%y',errors='coerce')
# Two-digit years interpreted relative to the transaction period, not today.
b=b.where(b<=t,b-pd.DateOffset(years=100))
age=(t.dt.year-b.dt.year)-((t.dt.month<b.dt.month)|((t.dt.month==b.dt.month)&(t.dt.day<b.dt.day))).astype(int)
invalid_birth=b.isna()|age.lt(0)|age.gt(120)
d['CustomerDOB']=b.mask(invalid_birth).dt.strftime('%Y-%m-%d')
d['TransactionDate']=t.dt.strftime('%Y-%m-%d')
d['CustGender']=d.CustGender.fillna('UNKNOWN').str.strip().str.upper()
d['CustLocation']=d.CustLocation.str.strip().str.upper().str.replace(r'\s+',' ',regex=True).replace('',np.nan)
clock=d.TransactionTime.astype(str).str.zfill(6)
parsed=pd.to_datetime(clock,format='%H%M%S',errors='coerce')
d['TransactionTime']=parsed.dt.strftime('%H:%M:%S')
# Preserve legitimate zero values and outliers; missing balances remain null.
for c in ['CustAccountBalance','TransactionAmount (INR)']:
 d[c]=pd.to_numeric(d[c],errors='coerce'); d[c]=d[c].mask(d[c]<0)
# Do not silently choose among conflicting duplicate IDs.
d=d.drop_duplicates(); assert d.TransactionID.is_unique, 'Conflicting transaction IDs require manual review'
d=d.dropna(subset=['TransactionID','CustomerID','TransactionDate','TransactionAmount (INR)'])
def metrics(x):
 return {'rows':len(x),'columns':len(x.columns),'missing':{k:int(v) for k,v in x.isna().sum().items()},'duplicate_rows':int(x.duplicated().sum()),'duplicate_transaction_ids':int(x.TransactionID.duplicated().sum()),'unique_customers':int(x.CustomerID.nunique()),'unique_locations':int(x.CustLocation.nunique()),'unknown_gender':int((x.CustGender=='UNKNOWN').sum()),'gender_T':int((x.CustGender=='T').sum()),'placeholder_birth_dates':int((x.CustomerDOB=='1/1/1800').sum())}
r={'before':metrics(raw),'after':metrics(d),'date_min':str(t.min().date()),'date_max':str(t.max().date()),'invalid_or_missing_birth_dates':int(invalid_birth.sum()),'invalid_transaction_times':int(parsed.isna().sum()),'retained_pct':100*len(d)/len(raw),'max_balance':float(raw.CustAccountBalance.max()),'max_transaction':float(raw['TransactionAmount (INR)'].max()),'negative_balances':int((raw.CustAccountBalance<0).sum()),'negative_amounts':int((raw['TransactionAmount (INR)']<0).sum())}
d.to_csv(out/'bank_transactions_cleaned.csv',index=False); (out/'validation_results.json').write_text(json.dumps(r,indent=2)); print(json.dumps(r,indent=2))
