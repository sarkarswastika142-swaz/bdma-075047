import pandas as pd, numpy as np, json, shutil, pathlib
from decimal import Decimal
import sys; p=pathlib.Path(__file__).resolve().parent; src=pathlib.Path(sys.argv[1])
d=pd.read_csv(src); a='TransactionAmount (INR)'; d['cents']=(d[a]*100).round().astype('int64'); g=d.groupby('CustomerID').agg(balance=('CustAccountBalance','mean'),transactions=('TransactionID','size'),cents=('cents','sum')); g['segment']=pd.cut(g.balance,[-1,10000,50000,100000,np.inf],right=False,labels=['Low','Medium','High','Premium']).astype(object).fillna('Missing'); s=g.groupby('segment').agg(customers=('transactions','size'),transactions=('transactions','sum'),value_cents=('cents','sum'),average_balance=('balance','mean')).reindex(['Low','Medium','High','Premium','Missing']); s['value_inr']=s.pop('value_cents')/100;s['frequency']=s.transactions/s.customers;s['average_transaction']=s.value_inr/s.transactions;s['share_pct']=100*s.value_inr/(d.cents.sum()/100);s.to_csv(p/'customer_segments.csv',float_format='%.6f'); r=d.dropna(subset=['CustLocation']).groupby('CustLocation').agg(customers=('CustomerID','nunique'),transactions=('TransactionID','size'),cents=('cents','sum')).sort_values('cents',ascending=False).head(10);r['value_inr']=r.pop('cents')/100;r['average_transaction']=r.value_inr/r.transactions;r['value_per_customer']=r.value_inr/r.customers;r.to_csv(p/'regional_results.csv',float_format='%.6f');print(s); print(r); print(d.groupby(d.CustLocation.isna()).cents.agg(['size','sum'])); print('top10',r.transactions.sum(),r.value_inr.sum())
obs=[(313327,347561,32981703745),(315039,384734,51662267264),(97071,121762,23977230761),(157163,192844,56154736130),(1665,1666,303635257)]
assert list(zip(s.customers,s.transactions,(s.value_inr*100).round().astype('int64')))==obs
assert d.cents.sum()==165079573157
print('MATCH')

expected_regional = [("MUMBAI",101730,103596,17968911682),("NEW DELHI",83587,84951,16072702337),("BANGALORE",80347,81555,11842484307),("GURGAON",72856,73818,11209469443),("DELHI",70067,71019,10622493975),("KOLKATA",19874,19974,6060031018),("CHENNAI",29823,30009,4463782143),("NOIDA",32570,32784,4446343311),("PUNE",25710,25851,3959034875),("HYDERABAD",22929,23049,3617739443)]
assert list(zip(r.index,r.customers,r.transactions,(r.value_inr*100).round().astype('int64')))==expected_regional
assert len(d)==1048567 and d.CustomerID.nunique()==884265
assert d.TransactionID.is_unique
assert d.loc[d.CustLocation.isna(),'cents'].sum()==24252441
assert d.CustLocation.isna().sum()==151
print('Regional and source reconciliation MATCH')
