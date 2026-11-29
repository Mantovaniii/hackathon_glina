import test from 'node:test';
import assert from 'node:assert/strict';
import {fixtures,createCase,validateIdentity,uploadDocument,confirmDocument,submitCase,vaultView,askVault,reviewCase} from '../dist/kyc-vault.js';
import {userContext} from '../dist/user-context.js';
const analyst=userContext({personaId:'institutional',role:'analyst'});
const pdf={extension:'pdf',mime:'application/pdf',size:20000};
function submitFixture(id){
  const owner=userContext({investorRef:id}),data=fixtures[id];
  let c=createCase(id);
  for(const [type,value] of Object.entries({registration:data.name,address:data.cep,funds:data.source})){
    c=uploadDocument(owner,c,type,{...pdf,quality:id==='bruno'&&type==='address'?'expired':'clear'});
    c=confirmDocument(owner,c,type,value);
  }
  return submitCase(owner,c,data);
}
const review=(c,status,extra={})=>reviewCase(analyst,c,{status,reason:'FICTÍCIO · checklist',expectedRevision:c.revision,...extra});
test('FICTÍCIO · synthetic check digits, postal code, real calendar and age boundary',()=>{
  const f=fixtures.ana;
  assert.deepEqual(validateIdentity(f),[]);
  for(const [key,value,code] of [['cpf',f.cpf.slice(0,-1)+(Number(f.cpf.at(-1))+1)%10,'cpf'],['cep','00000101','cep'],['birth','2000-02-30','birth'],['birth','2008-11-30','minor'],['country','','country'],['source','','source']])
    assert.ok(validateIdentity({...f,[key]:value}).includes(code));
  assert.deepEqual(validateIdentity({...f,birth:'2008-11-29'}),[]);
});
test('quarantine checks type, MIME and size, requires confirmation; replacement versions only requested evidence',()=>{
  const ctx=userContext({investorRef:'bruno'}), draft=createCase('bruno');
  for(const bad of [{mime:'text/html'},{extension:'exe'},{size:2000001}])
    assert.throws(()=>uploadDocument(ctx,draft,'address',{...pdf,...bad}));
  assert.throws(()=>submitCase(ctx,uploadDocument(ctx,draft,'address',pdf),fixtures.bruno));
  let c=submitFixture('bruno');
  assert.throws(()=>review(c,'approved'));
  c=review(c,'needs_documents',{documentType:'address'});
  assert.throws(()=>submitCase(ctx,c,fixtures.bruno));
  assert.throws(()=>uploadDocument(ctx,c,'funds',pdf));
  const funds=c.documents.funds;
  c=uploadDocument(ctx,c,'address',pdf);
  assert.equal(c.documents.address.version,2);
  assert.equal(c.documents.funds,funds);
  c=confirmDocument(ctx,c,'address',fixtures.bruno.cep);
  c=submitCase(ctx,c,fixtures.bruno);
  c=review(c,'approved');
  assert.equal(c.audit.length,2);
  assert.deepEqual(c.eligibility,{walletAddress:ctx.walletAddress,approved:true,jurisdictionCode:'BR'});
});
test('assigned analyst only, sourced answers, abstention and fictional PEP/media escalation',()=>{
  const c=submitFixture('clara');
  for(const ctx of [userContext(),{...analyst,tenantId:'tenant-rj'},{...analyst,actorId:'other'}]){
    assert.deepEqual(askVault(ctx,c,'origem'),{status:'forbidden',code:404});
    assert.throws(()=>reviewCase(ctx,c,{status:'approved',reason:'checked',expectedRevision:c.revision}));
  }
  const view=vaultView(analyst,c);
  assert.equal(view.attention,'enhanced');assert.equal(view.humanDecisionRequired,true);
  assert.deepEqual(view.matches.map(m=>m.id),['FIC-PEP-01','FIC-MEDIA-02']);
  assert.equal(c.status,'pending_review');assert.equal(c.eligibility,undefined);
  const answer=askVault(analyst,c,'source of funds','en');
  assert.equal(answer.text,'Business income');assert.deepEqual(answer.sources,[c.documents.funds.id]);
  assert.equal(askVault(analyst,c,'preço amanhã').status,'insufficient');
  assert.throws(()=>review(c,'approved',{reason:''}));
  assert.throws(()=>review(c,'approved',{expectedRevision:0}));
  const rejected=review(c,'rejected');
  assert.equal(rejected.audit.at(-1).actorId,analyst.actorId);
  assert.equal(rejected.eligibility.approved,false);
  assert.throws(()=>review(rejected,'approved'));
});
