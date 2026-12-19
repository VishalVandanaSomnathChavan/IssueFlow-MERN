import test from 'node:test';
import assert from 'node:assert/strict';
import {validateIssue,validateId,validateQuery} from '../server/validation/issue.js';

test('creation trims title and supplies defaults',()=>{
  const issue=validateIssue({title:'  Fix error  '});
  assert.equal(issue.title,'Fix error');
  assert.equal(issue.status,'Open');
  assert.equal(issue.priority,'Medium');
});
test('missing and whitespace-only title rejected',()=>{
  assert.throws(()=>validateIssue({}),e=>e.status===400&&Boolean(e.fields.title));
  assert.throws(()=>validateIssue({title:'  '}),e=>e.status===400&&Boolean(e.fields.title));
});
test('unsupported enum values and overlength data rejected',()=>{
  assert.throws(()=>validateIssue({title:'Valid',priority:'Urgent',description:'x'.repeat(1501)}),e=>e.status===400&&Boolean(e.fields.priority&&e.fields.description));
});
test('non-string fields and unknown keys rejected',()=>{
  assert.throws(()=>validateIssue({title:10,owner:'unknown'}),e=>e.status===400&&Boolean(e.fields.title&&e.fields.owner));
});
test('partial update changes one allowed field without resetting defaults',()=>{
  assert.deepEqual(validateIssue({status:'Resolved'},{partial:true}),{status:'Resolved'});
  assert.throws(()=>validateIssue({},{partial:true}),e=>e.status===400);
});
test('bad request shapes and malformed IDs rejected',()=>{
  assert.throws(()=>validateIssue([]),e=>e.status===400);
  assert.throws(()=>validateId('abc'),e=>e.status===400);
  assert.equal(validateId('abcd1234abcd1234abcd1234'),'abcd1234abcd1234abcd1234');
});
test('query filters are normalized and invalid filters rejected',()=>{
  assert.deepEqual(validateQuery({q:'  auth ',status:'Open'}),{q:'auth',status:'Open'});
  assert.throws(()=>validateQuery({status:'Closed'}),e=>e.status===400);
  assert.throws(()=>validateQuery({q:['foo','bar']}),e=>e.status===400);
});
