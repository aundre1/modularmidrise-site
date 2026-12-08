import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from '../dist/server/index.js';

const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../drizzle/0000_stage_inquiries.sql',import.meta.url),'utf8'));
const D1 = {
  prepare(sql){
    const query=db.prepare(sql);
    return {bind(...parameters){return {first:async()=>query.get(...parameters),run:()=>query.run(...parameters)}}};
  },
  batch:async operations=>operations.map(op=>op.run()),
};
const url='https://preview.example.test';
const send=(body,ip='192.0.2.20',env={DB:D1})=>worker.fetch(new Request(url+'/api/contact',{method:'POST',headers:{'Content-Type':'application/json','CF-Connecting-IP':ip},body:JSON.stringify(body)}),env);
const sample={name:'Sample Builder',email:'person@example.test',message:'Sample pilot inquiry.'};
test('all routes and all generated art resolve on staging',async()=>{
  for(const route of ['/','/system/','/projects/','/roadmap/','/energy/','/partners/','/investors/','/privacy/','/contact/','/contact/thanks/','/img/assembly-640.avif']){
    const response=await worker.fetch(new Request(url+route),{});
    assert.equal(response.status,200,route);
    assert.equal(response.headers.get('x-robots-tag'),'noindex, nofollow');
  }
  const missing=await worker.fetch(new Request(url+'/not-a-page'),{});
  assert.equal(missing.status,404);
});
test('pilot, investor and partner all save typed test records without PII',async()=>{
  for(const type of ['pilot','investor','partner']) {
    const response=await send({...sample,type});
    assert.deepEqual(await response.json(),{ok:true,test:true});
  }
  const stored=db.prepare('SELECT * FROM stage_inquiries').all().map(x=>({...x}));
  assert.deepEqual(stored.map(x=>x.type),['Pilot','Investor brief','Partner']);
  assert.ok(stored.every(x=>!JSON.stringify(x).includes(sample.email)));
});
test('retries are deduplicated; invalid, spam and absent store handled',async()=>{
  const retry={...sample,type:'pilot',submission_id:'123e4567-e89b-12d3-a456-426614174000'};
  assert.equal((await send(retry)).status,200);
  assert.equal((await send(retry)).status,200);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM stage_inquiries WHERE id=?').get(retry.submission_id).n,1);
  assert.equal((await send({...retry,email:'invalid'})).status,400);
  assert.equal((await send({...retry,company_site:'bot'})).status,200);
  assert.equal((await send(retry,'192.0.2.21',{})).status,503);
});
test('rate limit protects staged store',async()=>{
  for(let i=0;i<10;i++) assert.equal((await send({...sample,type:'pilot'},'192.0.2.22')).status,200);
  assert.equal((await send({...sample,type:'pilot'},'192.0.2.22')).status,429);
});
