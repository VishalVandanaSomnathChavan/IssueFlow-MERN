import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../server/app.js';
// In-memory test double isolates HTTP routing and validation. Production uses MongoDB.
function repository(){
  const data=new Map();let sequence=0;
  return {
    async list(f={}){return [...data.values()].reverse().filter(i=>(!f.status||i.status===f.status)&&(!f.priority||i.priority===f.priority)&&(!f.area||i.area===f.area)&&(!f.q||[i.title,i.description,i.assignee].some(v=>v.toLowerCase().includes(f.q.toLowerCase()))))},
    async get(id){return data.get(id)||null},
    async create(input){const id=(++sequence).toString(16).padStart(24,'0'); const now=new Date().toISOString();const issue={id,...input,createdAt:now,updatedAt:now};data.set(id,issue);return issue},
    async update(id,patch){if(!data.has(id))return null;const item={...data.get(id),...patch,updatedAt:new Date().toISOString()};data.set(id,item);return item},
    async remove(id){return data.delete(id)}
  }
}
async function serve(run,{healthy=()=>true,repo=repository()}={}){
  const app=createApp(repo,{healthy});const server=await new Promise((resolve,reject)=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));s.once('error',reject)});
  const base='http://127.0.0.1:'+server.address().port+'/api';
  async function req(path,method='GET',body=undefined){
    const response=await fetch(base+path,{method,headers:body!==undefined?{'Content-Type':'application/json'}:{},...(body!==undefined?{body:typeof body==='string'?body:JSON.stringify(body)}:{})});
    return {status:response.status,body:response.status===204?null:await response.json()};
  }
  try{await run(req)}finally{await new Promise(r=>server.close(r))}
}
test('HTTP create, list, get, patch, delete workflow',()=>serve(async req=>{
  assert.deepEqual(await req('/issues'),{status:200,body:{data:[]}});
  const result=await req('/issues','POST',{title:'Fix failed request',priority:'High',area:'Backend'});
  assert.equal(result.status,201);const id=result.body.data.id;assert.equal(result.body.data.status,'Open');
  assert.equal((await req('/issues/'+id)).body.data.title,'Fix failed request');
  const updated=await req('/issues/'+id,'PATCH',{status:'Resolved'});
  assert.equal(updated.status,200);assert.equal(updated.body.data.status,'Resolved');assert.equal(updated.body.data.priority,'High');
  assert.equal((await req('/issues?status=Resolved')).body.data.length,1);
  assert.equal((await req('/issues?status=Open')).body.data.length,0);
  assert.equal((await req('/issues/'+id,'DELETE')).status,204);
  assert.equal((await req('/issues/'+id)).status,404);
}));
test('HTTP validation rejects invalid and unknown input',()=>serve(async req=>{
  const bad=await req('/issues','POST',{title:' ',priority:'Urgent',admin:true});
  assert.equal(bad.status,400);assert.ok(bad.body.error.fields.title);assert.ok(bad.body.error.fields.priority);assert.ok(bad.body.error.fields.admin);
  assert.equal((await req('/issues')).body.data.length,0);
}));
test('HTTP malformed JSON and invalid ID',()=>serve(async req=>{
  assert.equal((await req('/issues','POST','{')).status,400);
  assert.equal((await req('/issues/abc')).status,400);
}));
test('HTTP missing issue 404, unknown route and empty patch',()=>serve(async req=>{
  const missing='a'.repeat(24);
  assert.equal((await req('/issues/'+missing,'PATCH',{status:'Open'})).status,404);
  assert.equal((await req('/issues/'+missing,'DELETE')).status,404);
  assert.equal((await req('/issues/'+missing,'PATCH',{})).status,400);
  assert.equal((await req('/other')).status,404);
}));
test('HTTP search and priority filtering',()=>serve(async req=>{
  await req('/issues','POST',{title:'Login validation',priority:'High'});await req('/issues','POST',{title:'Update README',priority:'Low'});
  assert.equal((await req('/issues?q=login&priority=High')).body.data.length,1);
  assert.equal((await req('/issues?q=login&priority=Low')).body.data.length,0);
  assert.equal((await req('/issues?status=Unknown')).status,400);
}));
test('HTTP database outage reports 503 instead of false success',()=>serve(async req=>{
  assert.equal((await req('/health')).status,503);
  assert.equal((await req('/issues')).status,503);
},{healthy:()=>false}));
test('HTTP oversized payload returns 413',()=>serve(async req=>{
  const response=await req('/issues','POST',{title:'Big',description:'x'.repeat(35000)});
  assert.equal(response.status,413);
}));
