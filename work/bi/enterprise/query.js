'use strict';
importScripts('../lib/sql-wasm.js');
onmessage=async({data:{tables,sql}})=>{
  try{
    if(!/^\s*(select|with)\b/i.test(sql)||sql.replace(/;\s*$/,'').includes(';'))throw Error('Use one SELECT or WITH query.');
    const SQL=await initSqlJs({locateFile:name=>'../lib/'+name});
    const db=new SQL.Database();
    for(const [name,[columns,...rows]] of Object.entries(tables)){
      db.run('CREATE TABLE '+name+' ('+columns.join(',')+')');
      const insert=db.prepare('INSERT INTO '+name+' VALUES ('+columns.map(()=>'?').join(',')+')');
      for(const row of rows)insert.run(row);
      insert.free();
    }
    db.run('PRAGMA query_only=ON');
    const [result]=db.exec('SELECT * FROM ('+sql.replace(/;\s*$/,'')+') LIMIT 101');
    postMessage(result||{values:[],columns:[]});
    db.close();
  }catch(e){postMessage({error:e.message})}
};
