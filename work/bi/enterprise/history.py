"""Rebuild the synthetic Asteron warehouse. Python 3.10+, standard library only."""
from pathlib import Path
import sqlite3, random, math, json, csv, sys, time, tempfile, os

ROOT=Path(__file__).resolve().parent
REGIONS=['Northeast','South','Midwest','West']
LINES=['Diagnostics','Cold chain','Lab supplies','Consumables','Equipment','Packaging']
DEPTS=['Warehouse','IT','Sales','Purchasing','Quality','HR','Finance','Logistics','Support','Operations']
MONTHS=[f'{2022+(6+i)//12}-{1+(6+i)%12:02}' for i in range(48)]

def setup(db):
    db.executescript("""
    PRAGMA foreign_keys=ON;
    CREATE TABLE facility(id INTEGER PRIMARY KEY, region TEXT UNIQUE);
    CREATE TABLE supplier(id INTEGER PRIMARY KEY, lead_days INTEGER);
    CREATE TABLE product(id INTEGER PRIMARY KEY, family TEXT, vendor INTEGER REFERENCES supplier);
    CREATE TABLE customer(id INTEGER PRIMARY KEY, segment TEXT);
    CREATE TABLE employee(id INTEGER PRIMARY KEY, department TEXT, hub INTEGER REFERENCES facility);
    CREATE TABLE incident(id INTEGER PRIMARY KEY, period TEXT, hub INTEGER REFERENCES facility, hours INTEGER, deadline INTEGER);
    CREATE TABLE sales(id INTEGER PRIMARY KEY, period TEXT, hub INTEGER REFERENCES facility,
      sku INTEGER REFERENCES product, client INTEGER REFERENCES customer, units INTEGER CHECK(units>0),
      revenue INTEGER, cogs INTEGER, freight INTEGER, overhead INTEGER);
    CREATE TEMP TABLE incoming(id,period,hub,sku,client,units,revenue,cogs,freight,overhead);
    CREATE TABLE rejected(id INTEGER,reason TEXT);
    CREATE VIEW monthly AS SELECT period, hub, family, count(*) orders, sum(units) units,
      sum(revenue) revenue, sum(cogs) cogs, sum(freight) freight, sum(overhead) overhead,
      sum(revenue-cogs-freight-overhead) profit FROM sales JOIN product ON product.id=sales.sku
      GROUP BY period,hub,family;
    """)
    db.executemany('INSERT INTO facility VALUES (?,?)',enumerate(REGIONS))
    db.executemany('INSERT INTO supplier VALUES (?,?)',((i,2+i%14) for i in range(75)))
    db.executemany('INSERT INTO product VALUES (?,?,?)',((i,LINES[i%6],(i*17+i//6)%75) for i in range(2500)))
    db.executemany('INSERT INTO customer VALUES (?,?)',((i,['Clinic','Hospital','Research'][i%3]) for i in range(1500)))
    db.executemany('INSERT INTO employee VALUES (?,?,?)',((i,DEPTS[i%10],(i//10+i)%4) for i in range(250)))
    rng=random.Random(702)
    db.executemany('INSERT INTO incident VALUES (?,?,?,?,?)',
      ((100001+i,rng.choice(MONTHS),rng.randrange(4),rng.randrange(1,21),rng.choice([4,12,24])) for i in range(25000)))

def batch(m):
    rng=random.Random(3400+m)
    # Shifting demand by hub, plus seasonal, margin and fulfillment effects.
    mix=[10+3*math.sin(.33*m+h*1.57) for h in range(4)]
    for j,h in enumerate(rng.choices(range(4),weights=mix,k=21000)):
        sku=rng.randrange(2500)
        qty=rng.randint(1,6)+(1 if m%12 in (4,5) else 0)
        cost=qty*(18+sku%43)
        markup=32+sku%12+int(5*math.cos(m*.55+h))+m//12
        revenue=cost+cost*markup//100
        yield (m*21000+j+1,MONTHS[m],h,sku,rng.randrange(1500),qty,revenue,cost,
               3+qty*(1+h%2)+rng.randrange(3),6+revenue//22)

def load(db,m):
    with db:
        db.execute('DELETE FROM incoming')
        db.executemany('INSERT INTO incoming VALUES (?,?,?,?,?,?,?,?,?,?)',batch(m))
        db.execute('INSERT INTO incoming VALUES (?,?,?,?,?,?,?,?,?,?)',(-m-1,MONTHS[m],0,0,0,0,0,0,0,0))
        db.execute('DELETE FROM rejected WHERE id=?',(-m-1,))
        db.execute("INSERT INTO rejected SELECT id,'Zero units' FROM incoming WHERE units<=0")
        db.execute('DELETE FROM sales WHERE id BETWEEN ? AND ?', (m*21000+1,(m+1)*21000))
        db.execute('INSERT INTO sales SELECT * FROM incoming WHERE units>0')
        if db.execute('SELECT changes()').fetchone()[0]!=21000:
            raise ValueError('Unexpected row count')

def build(path):
    db=sqlite3.connect(path)
    setup(db)
    for m in range(48):
        load(db,m)
    load(db,47) # rerun the last partition to verify idempotence
    rows=db.execute('SELECT * FROM monthly ORDER BY period,hub,family').fetchall()
    totals=db.execute('SELECT count(*),sum(units),sum(revenue),sum(cogs),sum(freight),sum(overhead),sum(revenue-cogs-freight-overhead) FROM sales').fetchone()
    checks={'Sales keys':totals[0]==1008000,'Foreign keys':not db.execute('PRAGMA foreign_key_check').fetchall(),
            'Quarantine':db.execute('SELECT count(*) FROM rejected').fetchone()[0]==48,
            'Monthly coverage':len(rows)==1152,'Reconciliation':tuple(map(sum,zip(*(r[3:] for r in rows))))==totals,
            'Positive group profit':all(r[-1]>0 for r in rows)}
    if not all(checks.values()):raise ValueError(checks)
    people=db.execute('SELECT department,count(*) FROM employee GROUP BY department').fetchall()
    cases=db.execute('SELECT hub,count(*),sum(hours>deadline),sum(hours) FROM incident GROUP BY hub ORDER BY hub').fetchall()
    db.close()
    return dict(months=MONTHS,hubs=REGIONS,lines=LINES,checks=checks,staff=people,incidents=cases,
        totals=totals,rows=[[MONTHS.index(p),h,LINES.index(f),*v] for p,h,f,*v in rows])

if __name__=='__main__':
    start=time.monotonic()
    with tempfile.TemporaryDirectory() as tmp:
        name=Path(tmp)/'asteron.sqlite'
        data=build(name)
        source='const historyData='+json.dumps(data,separators=(',',':'))+';\n'
        if '--check' in sys.argv:
            if source!=(ROOT/'history.js').read_text():raise ValueError('Stale browser data')
        elif '--publish-data' in sys.argv:
            (ROOT/'history.js').write_text(source)
        else:
            import shutil
            with open('asteron.sqlite','xb') as out,name.open('rb') as src:
                shutil.copyfileobj(src,out)
            with open('monthly.csv','x',newline='') as f:
                w=csv.writer(f)
                w.writerow('period region family orders units revenue cogs freight overhead profit'.split())
                for m,h,l,*r in data['rows']:w.writerow([MONTHS[m],REGIONS[h],LINES[l],*r])
    print(data['totals'],data['checks'],round(time.monotonic()-start,2),'seconds')

