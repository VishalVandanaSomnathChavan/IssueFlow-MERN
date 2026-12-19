import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import { createMongoIssueRepository } from '../server/repositories/mongoIssues.js';
import { createApp } from '../server/app.js';

test('real MongoDB integration: validation, literal search, CRUD and reconnect persistence', { timeout: 180000 }, async () => {
  // Optional external MongoDB uses a unique test database, never the application's DB.
  let mongo, server;
  const dbName='issueflow_test_'+Date.now()+'_'+process.pid;
  try {
    const uri=process.env.MONGODB_TEST_URI || (mongo=await MongoMemoryServer.create()).getUri();
    await mongoose.connect(uri,{dbName,serverSelectionTimeoutMS:5000});
    const repository=createMongoIssueRepository();
    const app=createApp(repository,{healthy:()=>mongoose.connection.readyState===1});
    server=await new Promise((resolve,reject)=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));s.once('error',reject)});
    const base='http://127.0.0.1:'+server.address().port+'/api/issues';
    const req=async (suffix='',method='GET',payload)=>{
      const response=await fetch(base+suffix,{method,headers:{'Content-Type':'application/json'},...(payload?{body:JSON.stringify(payload)}:{})});
      return {status:response.status,body:response.status===204?null:await response.json()};
    };
    assert.equal((await req('','POST',{title:' '})).status,400);
    const {status,body}=await req('','POST',{title:'[API] Fix database',priority:'High',assignee:'Vishal',area:'Database'});
    assert.equal(status,201); const id=body.data.id;
    assert.equal((await req()).body.data.length,1);
    assert.equal((await req('?q=%5BAPI%5D')).body.data.length,1); // [ treated as literal
    assert.equal((await req('/'+id,'PATCH',{status:'Resolved'})).body.data.status,'Resolved');
    await mongoose.disconnect();
    await mongoose.connect(uri,{dbName,serverSelectionTimeoutMS:5000});
    assert.equal((await req('/'+id)).body.data.status,'Resolved');
    assert.equal((await req('/'+id,'DELETE')).status,204);
    assert.equal((await req('/'+id)).status,404);
  } finally {
    if(server)await new Promise(resolve=>server.close(resolve));
    if(mongoose.connection.readyState===1){await mongoose.connection.dropDatabase();await mongoose.disconnect()}
    if(mongo)await mongo.stop();
  }
});
