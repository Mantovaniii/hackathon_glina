import sources from './fixtures/fontes-publicas-ficticias.json' with {type:'json'};
import {userContext} from './user-context.js';

// Synthetic CPF namespace. The prefix and both verifier digits are mandatory.
function digit(prefix) {
  const remainder = [...prefix].reduce((sum,n,i)=>sum+Number(n)*(prefix.length+1-i),0)*10%11;
  return remainder===10 ? 0 : remainder;
}
function syntheticCpf(base) { const first=base+digit(base); return first+digit(first); }
export const fixtures = {
  ana:{name:'Marina Silva',birth:'1998-04-12',cpf:syntheticCpf('000000101'),cep:'00000-101',country:'BR',source:'salary',alias:'MS'},
  bruno:{name:'Roberto Costa',birth:'1965-08-10',cpf:syntheticCpf('000000102'),cep:'00000-102',country:'BR',source:'savings',alias:'RC'},
  clara:{name:'Carlos Mendes',birth:'1970-03-10',cpf:syntheticCpf('000000103'),cep:'00000-103',country:'BR',source:'business',alias:'CM'}
};
export const docTypes=['registration','address','funds'];
export function validateIdentity(data,today='2026-11-29') {
  const errors=[];
  if (!/^000000\d{5}$/.test(data.cpf) || /^0+$/.test(data.cpf) || syntheticCpf(data.cpf.slice(0,9))!==data.cpf) errors.push('cpf');
  if (!/^\d{5}-\d{3}$/.test(data.cep)) errors.push('cep');
  const birth = new Date(data.birth+'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.birth) || !Number.isFinite(+birth) || birth.toISOString().slice(0,10)!==data.birth || data.birth>today || data.birth<'1900-01-01') errors.push('birth');
  else if (Number(today.slice(0,4))-Number(data.birth.slice(0,4))-Number(today.slice(5)<data.birth.slice(5))<18) errors.push('minor');
  if (!['BR','PT'].includes(data.country)) errors.push('country');
  if (!['salary','savings','business'].includes(data.source)) errors.push('source');
  return errors;
}
export function createCase(investorRef) {
  if (!Object.hasOwn(fixtures,investorRef)) throw new Error('fixture');
  const ctx=userContext({investorRef});
  return {id:'FIC-'+investorRef,investorRef,tenantId:ctx.tenantId,walletAddress:ctx.walletAddress,
    jurisdictionCode:ctx.jurisdictionCode,analystId:'kyc-sp',status:'not_started',documents:{},audit:[],revision:0};
}
const owner=(ctx,c)=>ctx?.role==='investor' && ctx.actorId===c.investorRef && ctx.investorRef===c.investorRef && ctx.tenantId===c.tenantId;
const assigned=(ctx,c)=>ctx?.personaId==='institutional' && ctx.role==='analyst' && ctx.actorId===c.analystId && ctx.tenantId===c.tenantId;
function editable(ctx,c,type) {
  if (!owner(ctx,c) || !docTypes.includes(type) || !(c.status==='not_started' || c.status==='needs_documents' && c.requested===type)) throw new Error('forbidden');
}
export function uploadDocument(ctx,c,type,{extension,mime,size,quality='clear'}) {
  editable(ctx,c,type);
  if (!Object.hasOwn({pdf:1,png:1},extension) || mime!==({pdf:'application/pdf',png:'image/png'})[extension] ||
    !Number.isSafeInteger(size) || size<=0 || size>2_000_000 || !['clear','expired','illegible'].includes(quality)) throw new Error('file');
  const version=(c.documents[type]?.version||0)+1;
  const doc={id:c.id+'-'+type+'-v'+version,type,version,mime,size,quality,status:'quarantine',label:'FICTÍCIO / FICTIONAL'};
  return {...c,revision:c.revision+1,documents:{...c.documents,[type]:doc}};
}
export function confirmDocument(ctx,c,type,value) {
  editable(ctx,c,type);
  const doc=c.documents[type];
  const valid=type==='registration' ? value===fixtures[c.investorRef].name : type==='address' ? /^00000-\d{3}$/.test(value) : ['salary','savings','business'].includes(value);
  if (doc?.status!=='quarantine' || !valid) throw new Error('ocr');
  return {...c,revision:c.revision+1,documents:{...c.documents,[type]:{...doc,value,status:doc.quality==='clear'?'validated':'flagged'}}};
}
export function submitCase(ctx,c,data) {
  if (!owner(ctx,c) || !['not_started','needs_documents'].includes(c.status) || validateIdentity(data).length ||
    !docTypes.every(t=>['validated','flagged'].includes(c.documents[t]?.status)) ||
    data.cpf!==fixtures[c.investorRef].cpf || c.documents.registration.value!==fixtures[c.investorRef].name || c.documents.address.value!==data.cep || c.documents.funds.value!==data.source ||
    c.status==='needs_documents' && c.documents[c.requested].version<=c.requestedVersion) throw new Error('checklist');
  return {...c,status:'pending_review',jurisdictionCode:data.country,revision:c.revision+1};
}
export function vaultView(ctx,c) {
  if (!c || !assigned(ctx,c) || c.status==='not_started') return {status:'forbidden',code:404};
  const docs=structuredClone(Object.values(c.documents));
  const gaps=docs.filter(d=>d.status!=='validated').map(d=>d.id);
  const matches=structuredClone(sources.records.filter(r=>r.alias===fixtures[c.investorRef].alias));
  return {status:'ok',docs,gaps,matches,attention:matches.length?'enhanced':gaps.length?'document':'routine',humanDecisionRequired:true};
}
export function askVault(ctx,c,question,locale='pt') {
  const view=vaultView(ctx,c);
  if(view.status!=='ok') return view;
  const en=locale==='en',q=String(question).toLowerCase();
  if (/origem|source|funds/.test(q)) {
    const doc=c.documents.funds;
    const names={salary:['Salário','Salary'],savings:['Poupança','Savings'],business:['Atividade empresarial','Business income']};
    if(doc?.status==='validated') return {status:'ok',text:names[doc.value][Number(en)],sources:[doc.id]};
  } else if (/pendente|vencid|pending|expired|missing/.test(q)) {
    return {status:'ok',text:view.gaps.length ? (en?'Document needs review.':'Documento exige revisão.') : (en?'Checklist complete.':'Checklist completo.'),sources:view.gaps.length?view.gaps:view.docs.map(d=>d.id)};
  }
  return {status:'insufficient',text:en?'Insufficient documentary evidence.':'Evidência documental insuficiente.',sources:[]};
}
export function reviewCase(ctx,c,{status,reason,documentType,expectedRevision},at=new Date().toISOString()) {
  const view=vaultView(ctx,c);
  if (view.status!=='ok' || c.status!=='pending_review' || expectedRevision!==c.revision) throw new Error('forbidden');
  if (!['approved','rejected','needs_documents'].includes(status) || typeof reason!=='string' || reason.trim().length<5 ||
    reason.length>160 || (status==='needs_documents' && !docTypes.includes(documentType)) || (status==='approved' && view.gaps.length)) throw new Error('decision');
  const revision=c.revision+1;
  const event={id:c.id+'-'+revision,at,caseId:c.id,actorId:ctx.actorId,tenantId:c.tenantId,status,reason:reason.trim(),
    documentType:status==='needs_documents'?documentType:null,sources:[...view.docs.map(d=>d.id),...view.matches.map(m=>m.id)]};
  return {...c,status,revision,requested:event.documentType,requestedVersion:c.documents[documentType]?.version,
    audit:[...c.audit,event],eligibility:{walletAddress:c.walletAddress,approved:status==='approved',jurisdictionCode:c.jurisdictionCode}};
}
