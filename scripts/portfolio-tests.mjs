import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';

// A fresh process per launch prevents settings leaking between restarts.
const sample=`
  import {createServer} from 'node:http';
  const server=createServer((req,res)=>{
    res.writeHead(req.url==='/health' && process.env.APP_MODE==='ready' ? 200 : 503);
    res.end();
  });
  server.listen(0,'127.0.0.1',async()=>{
    const response=await fetch('http://127.0.0.1:'+server.address().port+'/health');
    console.log(response.status);
    server.close();
  });
`;
const launch=env=>Number(execFileSync(process.execPath,['--input-type=module','-e',sample],{
  env:{SystemRoot:process.env.SystemRoot,...env},encoding:'utf8',timeout:10000
}));
const config={APP_MODE:'ready'};
const checks=[launch({}),launch(config),launch(config)];
assert.deepEqual(checks,[503,200,200]);
console.log('Startup checks',checks);

for(const fixed of [false,true]){
  const db=new DatabaseSync(':memory:');
  try{
    db.exec("CREATE TABLE contacts(event TEXT NOT NULL "+(fixed?'UNIQUE':'')+", name TEXT NOT NULL)");
    const save=db.prepare("INSERT INTO contacts VALUES (?,?)"+(fixed?' ON CONFLICT(event) DO NOTHING':''));
    const count=()=>db.prepare('SELECT count(*) n FROM contacts').get().n;
    function deliver(id,name,dropReply=false){
      const result=save.run(id,name);
      if(dropReply)throw Error('Lost reply');
      return result.changes;
    }
    assert.throws(()=>deliver('signup-1','Ada',true),/Lost reply/);
    assert.equal(deliver('signup-1','Ada'),fixed?0:1);
    assert.equal(count(),fixed?1:2);
    console.log(fixed?'After fix':'Before fix',count(),'contacts for two attempts');
    assert.equal(deliver('signup-2','Sam'),1);
    assert.equal(count(),fixed?2:3);
    if(fixed){
      assert.equal(deliver('signup-1','Changed'),0);
      assert.equal(db.prepare('SELECT name FROM contacts WHERE event=?').get('signup-1').name,'Ada');
    }
  }finally{db.close()}
}
