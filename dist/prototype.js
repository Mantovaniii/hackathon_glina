// Regras locais para demonstração. Nenhuma função autoriza uma operação real.
export function validateOnboarding(data) {
  const missing=[];
  if (!String(data.name||'').trim()) missing.push('name');
  if (!String(data.country||'').trim()) missing.push('country');
  if (data.address!==true) missing.push('address');
  if (!String(data.source||'').trim()) missing.push('source');
  return {readyForHumanReview:missing.length===0,missing,decision:'human_required'};
}

export function projectTokenEvents(events) {
  let balance=0,pending=0;const seen=new Set();
  for(const event of events){if(!event?.id||seen.has(event.id))continue;seen.add(event.id);if(!event.final){pending++;continue}if(!Number.isInteger(event.shares)||event.shares<0)throw new RangeError('invalid shares');if(event.type==='mint'||event.type==='transfer-in')balance+=event.shares;else if(event.type==='burn'||event.type==='transfer-out')balance-=event.shares;else throw new RangeError('invalid event type');if(balance<0)throw new RangeError('negative projected balance')}
  return {balance,pending,processed:seen.size};
}

export function validateSuccession(data) {
  const percentages=Array.isArray(data.beneficiaries)?data.beneficiaries:[];
  const percentagesValid=percentages.length>0&&percentages.every(n=>Number.isInteger(n)&&n>=0&&n<=100)&&percentages.reduce((a,b)=>a+b,0)===100;
  const guardiansValid=new Set(data.guardians||[]).size>=2;
  const canExecute=percentagesValid&&guardiansValid&&data.humanApproved===true&&data.disputed!==true;
  return {canExecute,percentagesValid,guardiansValid,humanApproved:data.humanApproved===true,disputed:data.disputed===true};
}

const POLICY={pt:[['quem pode investir','A elegibilidade depende de cadastro, jurisdição e política vigente. Nesta demo, não há aprovação automática.','POLICY-DEMO-v1 §2'],['posso transferir','Só quando titular, destinatário e operação satisfazem as regras vigentes. Uma assinatura sozinha não basta.','POLICY-DEMO-v1 §4'],['garantido','Não. Pode haver perda, risco cambial e risco de liquidez.','POLICY-DEMO-v1 §6']],en:[['who can invest','Eligibility depends on onboarding, jurisdiction and current policy. This demo does not approve anyone.','POLICY-DEMO-v1 §2'],['can i transfer','Only when owner, recipient and transaction meet current rules. A signature alone is not enough.','POLICY-DEMO-v1 §4'],['guaranteed','No. Losses, FX risk and liquidity risk are possible.','POLICY-DEMO-v1 §6']]};
export function answerPolicy(question,locale='pt'){const q=String(question).trim().toLowerCase();const found=POLICY[locale==='en'?'en':'pt'].find(([key])=>q.includes(key));return found?{kind:'answer',text:found[1],source:found[2]}:{kind:'insufficient',text:locale==='en'?'The approved demo policy does not contain that answer.':'A política demonstrativa aprovada não contém essa resposta.',source:null}}

const PAYMENT_TRANSITIONS={idle:{start:'pending'},pending:{confirm:'confirmed',reject:'rejected'},confirmed:{receipt:'receipt'},rejected:{restart:'pending'},receipt:{restart:'pending'}};
export function nextPaymentState(current,event){const next=PAYMENT_TRANSITIONS[current]?.[event];if(!next)throw new RangeError('invalid payment transition');return next}

export function canTransfer(data){const reasons=[];if(data.sellerEligible!==true)reasons.push('seller');if(data.buyerEligible!==true)reasons.push('buyer');if(data.lockupExpired!==true)reasons.push('lockup');if(!Number.isInteger(data.shares)||data.shares<=0||!Number.isInteger(data.balance)||data.balance<data.shares)reasons.push('balance');return{allowed:reasons.length===0,reasons}}

const DEMO_CHANNELS=new Set(['demo.damlu.local','demo-001']);
export function verifyChannel(value){const identifier=String(value||'').trim().toLowerCase();return{status:DEMO_CHANNELS.has(identifier)?'known':'unknown',registry:'local-demo-v1'}}
