import {createHash,createHmac,randomBytes,randomUUID,randomInt,timingSafeEqual,webcrypto} from 'node:crypto';
import {mkdir,readFile,rename,writeFile} from 'node:fs/promises';
import {dirname} from 'node:path';
import {simulate,makeStatements,answerStatement} from '../dist/domain.js';
import {userContext} from '../dist/user-context.js';
import {getAuthorizedPortfolioView,askAuthorizedPortfolio} from '../dist/advisor-portal.js';
import {fixtures,createCase,uploadDocument,confirmDocument,submitCase,vaultView,askVault,reviewCase} from '../dist/kyc-vault.js';

const sha=value=>createHash('sha256').update(value).digest('hex');
const fresh=()=>({challenges:{},sessions:{},orders:{},orderKeys:{},events:{},chainOps:{},redemptionIntents:{},redemptions:{},kycCases:{},kycDecisions:{},allowlist:{},audit:[]});
const httpError=(status,message)=>Object.assign(new Error(message),{status});
const nowIso=()=>new Date().toISOString();
const isSafeEventId=value=>typeof value==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(value)&&!['__proto__','constructor','prototype'].includes(value);
const log=(db,type,ref,detail={})=>db.audit.push({at:nowIso(),type,ref,...detail});
const inferInvestorRef=email=>{
  const local=String(email||'').split('@')[0]?.toLowerCase()||'';
  if(local.startsWith('bruno')||local.startsWith('roberto'))return 'bruno';
  if(local.startsWith('clara')||local.startsWith('carlos'))return 'clara';
  return 'ana';
};
const statementsLedger=makeStatements();

export class JsonStore {
  constructor(path){this.path=path;this.queue=Promise.resolve()}
  async read(){try{return {...fresh(),...JSON.parse(await readFile(this.path,'utf8'))}}catch(error){if(error.code==='ENOENT')return fresh();throw error}}
  async transact(fn){
    const run=async()=>{
      const db=await this.read();const result=await fn(db);
      await mkdir(dirname(this.path),{recursive:true});
      const temp=`${this.path}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`;
      await writeFile(temp,JSON.stringify(db,null,2),{mode:0o600});await rename(temp,this.path);
      return result;
    };
    const pending=this.queue.then(run,run);this.queue=pending.catch(()=>{});return pending;
  }
}

export class PaymentService {
  constructor({file,webhookSecret,clock=()=>Date.now(),requireKyc=false}){
    if(!webhookSecret||webhookSecret.length<24)throw new Error('PIX_WEBHOOK_SECRET must have at least 24 characters');
    this.store=new JsonStore(file);this.secret=webhookSecret;this.clock=clock;this.requireKyc=Boolean(requireKyc);
  }
  async startLogin(email,investorHint){
    const value=String(email||'').trim().toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)||value.length>180)throw httpError(422,'Informe um e-mail fictício válido.');
    const investorRef=['ana','bruno','clara'].includes(investorHint)?investorHint:inferInvestorRef(value);
    const challengeId=randomUUID(),code=String(randomInt(100000,1000000));
    await this.store.transact(db=>{db.challenges[challengeId]={email:value,investorRef,codeHash:sha(code),expiresAt:this.clock()+5*60_000,startedAt:this.clock(),used:false};return null});
    return {challengeId,demoCode:code,expiresInSeconds:300};
  }
  async verifyLogin(challengeId,code,publicKey){
    if(publicKey?.kty!=='EC'||publicKey?.crv!=='P-256'||!publicKey.x||!publicKey.y)throw httpError(422,'Credencial local inválida.');
    try{await webcrypto.subtle.importKey('jwk',publicKey,{name:'ECDSA',namedCurve:'P-256'},false,['verify'])}catch{throw httpError(422,'Credencial local inválida.')} 
    return this.store.transact(db=>{
      const challenge=db.challenges[challengeId];
      if(!challenge||challenge.used||challenge.expiresAt<this.clock()||sha(String(code||''))!==challenge.codeHash)throw httpError(401,'Código fictício inválido ou vencido.');
      challenge.used=true;
      const investorRef=challenge.investorRef||inferInvestorRef(challenge.email);
      const ctx=userContext({personaId:'standard',investorRef});
      const token=randomBytes(32).toString('base64url');
      const walletId='demo:'+sha(JSON.stringify({x:publicKey.x,y:publicKey.y})).slice(0,24);
      const kycCase=db.kycCases[investorRef]||null;
      const allowlist=db.allowlist[investorRef]||null;
      db.sessions[sha(token)]={email:challenge.email,walletId,publicKey,personaId:ctx.personaId,role:'investor',actorId:investorRef,tenantId:ctx.tenantId,investorRef,walletAddress:ctx.walletAddress,journeyStartedAt:new Date(challenge.startedAt).toISOString(),createdAt:nowIso()};
      log(db,'demo_login',walletId,{investorRef,tenantId:ctx.tenantId});
      return {token,profile:{email:challenge.email,walletId,investorRef,role:'investor',tenantId:ctx.tenantId,walletAddress:ctx.walletAddress,kycStatus:kycCase?.status||'not_started',allowlist}};
    });
  }
  async createActorSession(input={},existingToken=''){
    const base=userContext(input);
    const actorId=base.role==='adviser'&&input?.actorId==='adv-paulo'?'adv-paulo':base.actorId;
    const tenantId=input?.tenantId==='tenant-rj'?'tenant-rj':base.tenantId;
    return this.store.transact(db=>{
      const prev=existingToken?db.sessions[sha(existingToken)]:null;
      const token=randomBytes(32).toString('base64url');
      const kycCase=tenantId==='tenant-sp'?db.kycCases[base.investorRef]||null:null;
      const allowlist=tenantId==='tenant-sp'?db.allowlist[base.investorRef]||null:null;
      const session={
        email:prev?.email&&base.role==='investor'&&prev.investorRef===base.investorRef?prev.email:`${base.investorRef}@example.test`,
        walletId:prev?.walletId&&base.role==='investor'&&prev.investorRef===base.investorRef?prev.walletId:null,
        publicKey:prev?.publicKey&&base.role==='investor'&&prev.investorRef===base.investorRef?prev.publicKey:null,
        personaId:base.personaId,role:base.role,actorId,tenantId,investorRef:base.investorRef,walletAddress:base.walletAddress,
        lang:base.lang,journeyStartedAt:prev?.journeyStartedAt||nowIso(),createdAt:nowIso()
      };
      db.sessions[sha(token)]=session;
      log(db,'actor_session',actorId,{role:session.role,tenantId});
      return {token,profile:{email:session.email,walletId:session.walletId,personaId:session.personaId,role:session.role,actorId:session.actorId,tenantId:session.tenantId,investorRef:session.investorRef,walletAddress:session.walletAddress,kycStatus:kycCase?.status||'not_started',allowlist}};
    });
  }
  async session(token){const db=await this.store.read();return db.sessions[sha(token||'')]||null}
  async sessionProfile(session){
    if(!session)throw httpError(401,'Entre na demonstração.');
    const db=await this.store.read();
    const kycCase=session.tenantId==='tenant-sp'?db.kycCases[session.investorRef]||null:null;
    const allowlist=session.tenantId==='tenant-sp'?db.allowlist[session.investorRef]||null:null;
    return {email:session.email,walletId:session.walletId||null,personaId:session.personaId||'standard',role:session.role||'investor',actorId:session.actorId||session.investorRef||'ana',tenantId:session.tenantId||'tenant-sp',investorRef:session.investorRef||'ana',walletAddress:session.walletAddress||null,kycStatus:kycCase?.status||'not_started',allowlist};
  }
  async getAuthorizedStatement(session,targetInvestorRef){
    if(!session)throw httpError(401,'Entre na demonstração.');
    const role=session.role||'investor',tenantId=session.tenantId||'tenant-sp';
    if(role==='investor'){
      if(tenantId!=='tenant-sp'||session.investorRef!==targetInvestorRef||!statementsLedger[targetInvestorRef])throw httpError(404,'Recurso fora do escopo.');
      const db=await this.store.read();
      return {investorRef:targetInvestorRef,rows:structuredClone(statementsLedger[targetInvestorRef]),allowlist:db.allowlist[targetInvestorRef]||null};
    }
    if(session.personaId==='institutional'&&role==='adviser'){
      const view=getAuthorizedPortfolioView(session,targetInvestorRef);
      if(view.status!=='ok')throw httpError(404,'Recurso fora do escopo.');
      return {investorRef:targetInvestorRef,rows:structuredClone(statementsLedger[targetInvestorRef])};
    }
    throw httpError(404,'Recurso fora do escopo.');
  }
  async getAuthorizedPortfolio(session,targetInvestorRef){
    if(!session)throw httpError(401,'Entre na demonstração.');
    const view=getAuthorizedPortfolioView(session,targetInvestorRef);
    if(view.status!=='ok')throw httpError(404,'Recurso fora do escopo.');
    return view;
  }
  async queryAuthorizedPortfolio(session,question,locale){
    if(!session)throw httpError(401,'Entre na demonstração.');
    const view=getAuthorizedPortfolioView(session);
    if(view.status!=='ok')throw httpError(404,'Recurso fora do escopo.');
    const result=askAuthorizedPortfolio(session,question,locale||session.lang||'pt');
    if(result.status==='forbidden')throw httpError(404,'Recurso fora do escopo.');
    return result;
  }
  async submitKycDossier(session,targetInvestorRef,{identity,documents}={}){
    if(!session)throw httpError(401,'Entre na demonstração.');
    const actor={...session,role:session.role||'investor',actorId:session.actorId||session.investorRef,tenantId:session.tenantId||'tenant-sp'};
    if(actor.role!=='investor'||actor.tenantId!=='tenant-sp'||actor.investorRef!==targetInvestorRef||!Object.hasOwn(fixtures,targetInvestorRef))throw httpError(404,'Recurso fora do escopo.');
    return this.store.transact(db=>{
      let current=db.kycCases[targetInvestorRef]||createCase(targetInvestorRef);
      if(!['not_started','needs_documents'].includes(current.status))throw httpError(409,'Caso KYC já aguarda revisão ou foi encerrado.');
      const types=current.status==='needs_documents'?[current.requested]:['registration','address','funds'];
      try{
        for(const type of types){
          const doc=documents?.[type];
          if(!doc)throw new Error('missing_doc');
          current=uploadDocument(actor,current,type,{extension:doc.extension||'pdf',mime:doc.mime||'application/pdf',size:Number(doc.size||24000),quality:doc.quality||'clear'});
          current=confirmDocument(actor,current,type,doc.value);
        }
        current=submitCase(actor,current,identity);
      }catch{throw httpError(422,'Dados ou documentos KYC inválidos para submissão.')}
      db.kycCases[targetInvestorRef]=current;
      db.allowlist[targetInvestorRef]={walletAddress:current.walletAddress,approved:false,jurisdictionCode:current.jurisdictionCode,kycStatus:current.status,caseId:current.id,decisionId:null,updatedAt:nowIso()};
      log(db,'kyc_submitted',current.id,{investorRef:targetInvestorRef,revision:current.revision});
      return {kycCase:structuredClone(current),allowlist:structuredClone(db.allowlist[targetInvestorRef])};
    });
  }
  async listKycQueue(session){
    if(!session)throw httpError(401,'Entre na demonstração.');
    if(session.personaId!=='institutional'||session.role!=='analyst'||session.tenantId!=='tenant-sp')throw httpError(404,'Recurso fora do escopo.');
    const db=await this.store.read();
    const cases=Object.values(db.kycCases).filter(c=>vaultView(session,c).status==='ok').map(c=>({kycCase:structuredClone(c),view:vaultView(session,c)}));
    return {cases};
  }
  async queryKycVault(session,targetInvestorRef,question,locale){
    if(!session)throw httpError(401,'Entre na demonstração.');
    const db=await this.store.read();
    const c=db.kycCases[targetInvestorRef];
    const res=askVault(session,c,question,locale||session.lang||'pt');
    if(res.status==='forbidden')throw httpError(404,'Recurso fora do escopo.');
    return res;
  }
  async reviewKycDossier(session,targetInvestorRef,{status,reason,documentType,expectedRevision,decisionId}={}){
    if(!session)throw httpError(401,'Entre na demonstração.');
    return this.store.transact(db=>{
      if(decisionId&&isSafeEventId(decisionId)&&db.kycDecisions[decisionId]){
        const prior=db.kycDecisions[decisionId];
        if(prior.investorRef!==targetInvestorRef)throw httpError(409,'Identificador de decisão já utilizado em outro caso.');
        return {kycCase:structuredClone(db.kycCases[targetInvestorRef]),allowlist:structuredClone(db.allowlist[targetInvestorRef]),duplicate:true};
      }
      const current=db.kycCases[targetInvestorRef];
      const check=vaultView(session,current);
      if(check.status!=='ok')throw httpError(404,'Recurso fora do escopo.');
      if(current.status!=='pending_review'||Number(expectedRevision)!==current.revision)throw httpError(409,'Versão ou estado do caso KYC divergente.');
      let reviewed;
      try{
        reviewed=reviewCase(session,current,{status,reason,documentType,expectedRevision:Number(expectedRevision)},new Date(this.clock()).toISOString());
      }catch{throw httpError(422,'Decisão KYC inválida: verifique justificativa e pendências documentais.')}
      const finalDecisionId=decisionId&&isSafeEventId(decisionId)?decisionId:reviewed.audit.at(-1).id;
      const allowlist={...reviewed.eligibility,kycStatus:reviewed.status,caseId:reviewed.id,decisionId:finalDecisionId,updatedAt:nowIso()};
      db.kycCases[targetInvestorRef]=reviewed;
      db.allowlist[targetInvestorRef]=allowlist;
      db.kycDecisions[finalDecisionId]={investorRef:targetInvestorRef,status:reviewed.status,at:allowlist.updatedAt};
      log(db,'kyc_reviewed',reviewed.id,{decisionId:finalDecisionId,status:reviewed.status,actorId:session.actorId,approved:allowlist.approved});
      return {kycCase:structuredClone(reviewed),allowlist:structuredClone(allowlist),duplicate:false};
    });
  }
  async createOrder(session,amountBRL,idempotencyKey,options={}){
    if(!session)throw httpError(401,'Entre na demonstração.');
    if((session.role||'investor')!=='investor'||!session.walletId)throw httpError(403,'Apenas titulares autenticados com credencial local podem criar ordens Pix.');
    if(!idempotencyKey||String(idempotencyKey).length>120)throw httpError(400,'Idempotency-Key obrigatório.');
    const amount=Number(amountBRL);
    if(!Number.isFinite(amount)||amount<100||amount>100000)throw httpError(422,'Aporte fictício deve ficar entre R$ 100 e R$ 100.000.');
    let calculation;try{calculation=simulate(amount,500)}catch{throw httpError(422,'Valor insuficiente para a simulação.')}
    if(calculation.shares<1)throw httpError(422,'O valor não compra uma cota inteira.');
    const investorRef=session.investorRef||'ana',tenantId=session.tenantId||'tenant-sp';
    const key=`${session.walletId}:${idempotencyKey}`,bodyHash=sha(String(Math.round(amount*100)));
    return this.store.transact(db=>{
      const kycCase=db.kycCases[investorRef]||null;
      const allowlist=db.allowlist[investorRef]||null;
      const enforceKyc=this.requireKyc||Boolean(options?.requireKyc)||Boolean(kycCase)||Boolean(allowlist);
      if(enforceKyc&&allowlist?.approved!==true)throw httpError(403,'Elegibilidade KYC pendente ou não aprovada na Ponte 1 para esta carteira.');
      const prior=db.orderKeys[key];
      if(prior){if(prior.bodyHash!==bodyHash)throw httpError(409,'Chave de idempotência usada para outro valor.');return db.orders[prior.orderId]}
      const id=randomUUID();const createdAt=new Date(this.clock()).toISOString();
      const order={id,journeyStartedAt:session.journeyStartedAt||createdAt,txid:'DEMO-'+id.slice(0,8).toUpperCase(),walletId:session.walletId,investorRef,tenantId,eligibility:allowlist?{...allowlist}:null,amountCents:Math.round(amount*100),currency:'BRL',simulation:calculation,shares:calculation.shares,status:'PENDING',createdAt,expiresAt:new Date(this.clock()+5*60_000).toISOString(),paymentId:null,transactionId:null,receipt:null,timeline:[{at:createdAt,state:'PENDING'}]};
      db.orders[id]=order;db.orderKeys[key]={bodyHash,orderId:id};log(db,'order_created',id,{walletId:session.walletId,investorRef,decisionId:allowlist?.decisionId||null});return order;
    });
  }
  async listOrders(session){if(!session)throw httpError(401,'Entre na demonstração.');const db=await this.store.read();return Object.values(db.orders).filter(order=>order.walletId===session.walletId).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,10)}
  async getOrder(session,id){const db=await this.store.read();const order=db.orders[id];if(!session||!order||order.walletId!==session.walletId)throw httpError(404,'Ordem não encontrada.');return order}
  signWebhook(raw,timestamp){return createHmac('sha256',this.secret).update(`${timestamp}.`).update(raw).digest('hex')}
  async receiveWebhook(raw,timestamp,signature,{networkAvailable=true}={}){
    if(!/^\d{13}$/.test(String(timestamp))||Math.abs(this.clock()-Number(timestamp))>300_000)throw httpError(401,'Webhook com horário inválido.');
    const expected=this.signWebhook(raw,timestamp);const supplied=String(signature||'');
    if(!/^[a-f0-9]{64}$/i.test(supplied)||!timingSafeEqual(Buffer.from(expected,'hex'),Buffer.from(supplied,'hex')))throw httpError(401,'Assinatura do webhook inválida.');
    let event;try{event=JSON.parse(raw)}catch{throw httpError(400,'JSON inválido.')} 
    if(!event||!isSafeEventId(event.eventId)||!/^DEMO-[A-F0-9]{8}$/.test(event.txid)||!['confirmed','rejected','pending'].includes(event.status)||!Number.isInteger(event.amountCents)||event.currency!=='BRL')throw httpError(422,'Evento Pix fictício inválido.');
    return this.store.transact(db=>{
      const order=Object.values(db.orders).find(item=>item.txid===event.txid);
      if(!order)throw httpError(404,'Cobrança não encontrada.');
      if(db.events[event.eventId])return {order,duplicate:true};
      if(order.amountCents!==event.amountCents)throw httpError(422,'Valor do webhook diverge da cobrança.');
      if(order.status==='PENDING'&&(this.clock()>Date.parse(order.expiresAt)||event.occurredAt&&Date.parse(event.occurredAt)>Date.parse(order.expiresAt)))throw httpError(422,'Cobrança vencida.');
      db.events[event.eventId]={orderId:order.id,receivedAt:nowIso()};
      if(event.status==='pending')return {order,duplicate:false};
      if(event.status==='rejected'){
        if(order.status==='PENDING')this.transition(db,order,'REJECTED');
        return {order,duplicate:false};
      }
      if(order.status==='REJECTED')throw httpError(409,'Cobrança rejeitada não pode ser confirmada.');
      if(order.status==='PENDING'){
        order.paymentId=event.eventId;
        this.transition(db,order,'PAYMENT_CONFIRMED');
      }
      this.mint(db,order,networkAvailable);
      return {order,duplicate:false};
    });
  }
  transition(db,order,status){order.status=status;order.timeline.push({at:nowIso(),state:status});log(db,'order_state',order.id,{state:status})}
  mint(db,order,networkAvailable=true){
    if(order.status==='RECEIPT_READY')return;
    if(!['PAYMENT_CONFIRMED','REQUIRES_REVIEW','MINT_PENDING','SUBMITTED','CONFIRMED'].includes(order.status))return;
    const allowlist=order.investorRef?db.allowlist[order.investorRef]:null;
    if((this.requireKyc||allowlist||db.kycCases[order.investorRef])&&allowlist?.approved!==true){this.transition(db,order,'REQUIRES_REVIEW');return}
    if(!db.chainOps[order.id]&&!networkAvailable){this.transition(db,order,'REQUIRES_REVIEW');return}
    if(order.status==='PAYMENT_CONFIRMED'||order.status==='REQUIRES_REVIEW')this.transition(db,order,'MINT_PENDING');
    if(!db.chainOps[order.id]){
      const transactionId='SIM-'+sha(`${order.id}:${order.walletId}:${order.shares}`).slice(0,32);
      db.chainOps[order.id]={transactionId,walletId:order.walletId,shares:order.shares,confirmedAt:nowIso()};
      this.transition(db,order,'SUBMITTED');
    }
    const op=db.chainOps[order.id];
    order.transactionId=op.transactionId;
    if(order.status!=='CONFIRMED')this.transition(db,order,'CONFIRMED');
    order.receipt={id:'REC-'+order.id.slice(0,8).toUpperCase(),paymentId:order.paymentId,amountCents:order.amountCents,currency:'BRL',shares:order.shares,network:'SIMULATED_LOCAL',transactionId:op.transactionId,walletId:order.walletId,investorRef:order.investorRef||'ana',kycDecisionId:allowlist?.decisionId||null,confirmedAt:op.confirmedAt,elapsedSeconds:Math.round((this.clock()-Date.parse(order.journeyStartedAt||order.createdAt))/1000)};
    this.transition(db,order,'RECEIPT_READY');
  }
  async reconcile(session,id){
    if(!session)throw httpError(401,'Entre na demonstração.');
    return this.store.transact(db=>{const order=db.orders[id];if(!order||order.walletId!==session.walletId)throw httpError(404,'Ordem não encontrada.');this.mint(db,order,true);return order});
  }
  async demoEvent(session,id,scenario='confirmed'){
    const order=await this.getOrder(session,id);
    const timestamp=String(this.clock());
    const event={eventId:scenario==='duplicate'&&order.paymentId?order.paymentId:'EVT-'+randomUUID(),txid:order.txid,amountCents:scenario==='wrong_amount'?order.amountCents+1:order.amountCents,currency:'BRL',status:scenario==='rejected'?'rejected':'confirmed',...(scenario==='expired'?{occurredAt:new Date(Date.parse(order.expiresAt)+1000).toISOString()}:{})};
    const raw=JSON.stringify(event);const signature=scenario==='invalid_signature'?'0'.repeat(64):this.signWebhook(raw,timestamp);
    const result=await this.receiveWebhook(raw,timestamp,signature,{networkAvailable:scenario!=='network_unavailable'});
    if(scenario==='duplicate')await this.receiveWebhook(raw,timestamp,signature);
    return result.order;
  }
  async prepareRedemption(session,orderId,shares){
    if(!session)throw httpError(401,'Entre na demonstração.');
    const quantity=Number(shares);if(!Number.isInteger(quantity)||quantity<1)throw httpError(422,'Quantidade inválida.');
    return this.store.transact(db=>{
      const order=db.orders[orderId];if(!order||order.walletId!==session.walletId||order.status!=='RECEIPT_READY')throw httpError(422,'Cotas confirmadas não encontradas.');
      const redeemed=Object.values(db.redemptions).filter(r=>r.orderId===orderId&&r.status==='SETTLED').reduce((sum,r)=>sum+r.shares,0);
      if(quantity>order.shares-redeemed)throw httpError(422,'Saldo de cotas insuficiente.');
      const id=randomUUID(),nonce=randomUUID(),expiresAt=new Date(this.clock()+5*60_000).toISOString();
      const payload=JSON.stringify({action:'DEMO_REDEEM',orderId,shares:quantity,walletId:session.walletId,nonce,expiresAt});
      const intent={id,orderId,shares:quantity,walletId:session.walletId,payload,expiresAt,status:'SIGNATURE_REQUIRED'};
      db.redemptionIntents[id]=intent;log(db,'redemption_prepared',id,{orderId});return intent;
    });
  }
  async confirmRedemption(session,intentId,signatureBase64){
    if(!session)throw httpError(401,'Entre na demonstração.');
    const db=await this.store.read();const intent=db.redemptionIntents[intentId];
    if(!intent||intent.walletId!==session.walletId)throw httpError(404,'Intenção não encontrada.');
    let signature;try{signature=Buffer.from(signatureBase64,'base64url')}catch{throw httpError(422,'Assinatura inválida.')} 
    const key=await webcrypto.subtle.importKey('jwk',session.publicKey,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
    const valid=await webcrypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,signature,Buffer.from(intent.payload));
    if(!valid)throw httpError(401,'Assinatura do titular inválida.');
    return this.store.transact(current=>{
      const item=current.redemptionIntents[intentId];
      if(item.status==='SETTLED')return current.redemptions[intentId];
      if(Date.parse(item.expiresAt)<this.clock())throw httpError(422,'Autorização vencida.');
      const order=current.orders[item.orderId];
      const redeemed=Object.values(current.redemptions).filter(r=>r.orderId===item.orderId&&r.status==='SETTLED').reduce((sum,r)=>sum+r.shares,0);
      if(item.shares>order.shares-redeemed)throw httpError(422,'Saldo de cotas insuficiente.');
      const redemption={id:intentId,orderId:item.orderId,shares:item.shares,status:'SETTLED',network:'SIMULATED_LOCAL',transactionId:'SIM-R-'+sha(item.payload).slice(0,32),payoutStatus:'SIMULATED_AFTER_CONFIRMATION',settledAt:nowIso()};
      current.redemptions[intentId]=redemption;item.status='SETTLED';log(current,'redemption_settled',intentId,{orderId:item.orderId});return redemption;
    });
  }
}
