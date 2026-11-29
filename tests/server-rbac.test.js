import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {webcrypto} from 'node:crypto';
import {PaymentService} from '../server/payment-service.mjs';
import {createAppHandler} from '../server/server.mjs';
import {fixtures} from '../dist/kyc-vault.js';

async function startTestServer(t,{requireKyc=false}={}){
  const dir=await mkdtemp(join(tmpdir(),'damlu-http-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const service=new PaymentService({file:join(dir,'db.json'),webhookSecret:'test-secret-at-least-24-characters',requireKyc});
  const server=createServer(createAppHandler({service}));
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const {port}=server.address();
  const base=`http://127.0.0.1:${port}`;
  async function request(path,{method='GET',cookie='',data,headers={}}={}){
    const res=await fetch(base+path,{
      method,
      headers:{Origin:base,...(cookie?{Cookie:cookie}:{}),...(data?{'Content-Type':'application/json'}:{}),...headers},
      body:data?JSON.stringify(data):undefined
    });
    const setCookie=res.headers.get('set-cookie')?.split(';')[0]||cookie;
    const json=await res.json().catch(()=>({}));
    return {status:res.status,cookie:setCookie,body:json};
  }
  return {service,request};
}

test('HTTP RBAC impõe escopo de extrato e carteira por sessão autenticada com 404 uniforme',async t=>{
  const {request}=await startTestServer(t);
  assert.equal((await request('/api/statements/ana')).status,401);

  const anaSession=await request('/api/auth/demo-actor',{method:'POST',data:{personaId:'standard',investorRef:'ana'}});
  assert.equal(anaSession.status,200);
  assert.equal((await request('/api/statements/ana',{cookie:anaSession.cookie})).status,200);
  assert.equal((await request('/api/statements/bruno',{cookie:anaSession.cookie})).status,404);
  assert.equal((await request('/api/portfolio',{cookie:anaSession.cookie})).status,404);

  const mariana=await request('/api/auth/demo-actor',{method:'POST',data:{personaId:'institutional',role:'adviser'}});
  assert.equal((await request('/api/statements/ana',{cookie:mariana.cookie})).status,200);
  assert.equal((await request('/api/statements/clara',{cookie:mariana.cookie})).status,404);
  assert.equal((await request('/api/portfolio?target=clara',{cookie:mariana.cookie})).status,404);
  assert.equal((await request('/api/portfolio/query',{method:'POST',cookie:mariana.cookie,data:{question:'saldo de Clara'}})).status,404);

  const manager=await request('/api/auth/demo-actor',{method:'POST',data:{personaId:'institutional',role:'adviser',actorId:'mgr-sp'}});
  const consolidated=await request('/api/portfolio',{cookie:manager.cookie});
  assert.equal(consolidated.status,200);
  assert.equal(consolidated.body.rows.length,3);
  assert.equal((await request('/api/portfolio?target=helena-ext',{cookie:manager.cookie})).status,404);

  const rjManager=await request('/api/auth/demo-actor',{method:'POST',data:{personaId:'institutional',role:'adviser',actorId:'mgr-sp',tenantId:'tenant-rj'}});
  assert.equal((await request('/api/portfolio',{cookie:rjManager.cookie})).status,404);
});

test('Ponte 1 no HTTP: submissão KYC bloqueia Pix até revisão humana idempotente do analista',async t=>{
  const {request}=await startTestServer(t);
  const keys=await webcrypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
  const publicKey=await webcrypto.subtle.exportKey('jwk',keys.publicKey);
  const start=await request('/api/auth/start',{method:'POST',data:{email:'ana@example.test',investorRef:'ana'}});
  const login=await request('/api/auth/verify',{method:'POST',data:{challengeId:start.body.challengeId,code:start.body.demoCode,publicKey}});
  const anaCookie=login.cookie;

  const f=fixtures.ana;
  const submitted=await request('/api/kyc/cases/ana/submit',{
    method:'POST',
    cookie:anaCookie,
    data:{
      identity:f,
      documents:{
        registration:{extension:'pdf',mime:'application/pdf',size:24000,value:f.name},
        address:{extension:'pdf',mime:'application/pdf',size:24000,value:f.cep},
        funds:{extension:'pdf',mime:'application/pdf',size:24000,value:f.source}
      }
    }
  });
  assert.equal(submitted.status,200);
  assert.equal(submitted.body.kycCase.status,'pending_review');
  assert.equal(submitted.body.allowlist.approved,false);

  // Enquanto pendente de revisão humana, ordem Pix é bloqueada pela Ponte 1 (403)
  const blockedOrder=await request('/api/orders',{method:'POST',cookie:anaCookie,headers:{'Idempotency-Key':'ord-blocked'},data:{amountBRL:10200}});
  assert.equal(blockedOrder.status,403);

  // Investidor não pode aprovar o próprio caso (404 de escopo)
  const selfReview=await request('/api/kyc/cases/ana/review',{
    method:'POST',
    cookie:anaCookie,
    data:{status:'approved',reason:'Tentativa indevida',expectedRevision:submitted.body.kycCase.revision}
  });
  assert.equal(selfReview.status,404);

  // Analista atribuído revisa e aprova de forma idempotente
  const analyst=await request('/api/auth/demo-actor',{method:'POST',data:{personaId:'institutional',role:'analyst'}});
  const queue=await request('/api/kyc/cases',{cookie:analyst.cookie});
  assert.equal(queue.status,200);
  assert.equal(queue.body.cases.length,1);

  const reviewPayload={status:'approved',reason:'FICTÍCIO · documentos conferidos',expectedRevision:submitted.body.kycCase.revision,decisionId:'DEC-ANA-1'};
  const approved=await request('/api/kyc/cases/ana/review',{method:'POST',cookie:analyst.cookie,data:reviewPayload});
  assert.equal(approved.status,200);
  assert.equal(approved.body.allowlist.approved,true);
  assert.equal(approved.body.duplicate,false);

  const duplicate=await request('/api/kyc/cases/ana/review',{method:'POST',cookie:analyst.cookie,data:reviewPayload});
  assert.equal(duplicate.status,200);
  assert.equal(duplicate.body.duplicate,true);

  // Agora a ordem Pix passa com vínculo explícito à decisão da Ponte 1
  const allowedOrder=await request('/api/orders',{method:'POST',cookie:anaCookie,headers:{'Idempotency-Key':'ord-allowed'},data:{amountBRL:10200}});
  assert.equal(allowedOrder.status,201);
  assert.equal(allowedOrder.body.order.eligibility.decisionId,'DEC-ANA-1');
  assert.equal(allowedOrder.body.order.eligibility.approved,true);
});
