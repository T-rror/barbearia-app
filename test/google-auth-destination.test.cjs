const {test}=require('node:test');
const assert=require('node:assert/strict');
const {googleAuthDestination: destination}=require('../src/lib/google-auth-destination.cjs');
const customer={role:'CLIENTE',memberships:[]};
const owner={role:'CLIENTE',memberships:[{role:'OWNER'}]};
test('Google professional portal routes to onboarding for all valid roles',()=>{
  assert.equal(destination(customer,{professional:true}),'/painel/configuracao');
  assert.equal(destination(owner,{professional:true}),'/painel/configuracao');
});
test('workspace owner is recognized by membership, not global role',()=>assert.equal(destination(owner),'/painel/configuracao'));
test('booking return retains tenant and rejects external URLs',()=>{
  assert.equal(destination(owner,{resume:true,returnPath:'/b/barba/agendar'}),'/b/barba/agendar');
  for(const path of ['//evil.test','https://evil.test','/b/barba/agendar?next=//evil.test','/admin']) assert.equal(destination(customer,{resume:true,returnPath:path}),'/meus-agendamentos');
  assert.equal(destination(customer,{returnPath:'/b/barba/agendar'}),'/meus-agendamentos');
});
test('legacy navigation requires explicit flag and invalid role is rejected',()=>{
  assert.equal(destination(customer,{legacyBooking:true}),'/agendamento');
  assert.equal(destination({role:'ADMIN'}),'/admin');
  assert.throws(()=>destination({role:'INVALID'},{professional:true}));
});
