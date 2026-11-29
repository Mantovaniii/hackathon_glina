import {makeStatements,answerStatement} from './domain.js';

// FICTÍCIO / FICTIONAL agency directory. Scope is resolved from actor identity.
const clients = {
  ana:['tenant-sp','adv-mariana'], bruno:['tenant-sp','adv-mariana'],
  clara:['tenant-sp','adv-paulo'], 'helena-ext':['tenant-rj','adv-rj']
};
const ledger = makeStatements();
const forbidden = () => ({status:'forbidden',code:404});
export function getAuthorizedPortfolioView(ctx,targetInvestorId) {
  if (ctx?.personaId !== 'institutional' || ctx.role !== 'adviser' || ctx.tenantId !== 'tenant-sp') return forbidden();
  const manager = ctx.actorId === 'mgr-sp';
  const ids = Object.keys(clients).filter(id => clients[id][0] === ctx.tenantId && (manager || clients[id][1] === ctx.actorId));
  if (!ids.length || (targetInvestorId !== undefined && !ids.includes(targetInvestorId))) return forbidden();
  const rows = (targetInvestorId === undefined ? ids : [targetInvestorId]).map(id => structuredClone(ledger[id].at(-1)));
  return {status:'ok',rows,totalCents:rows.reduce((sum,r)=>sum+r.closingCents,0),totalUSDCents:rows.reduce((sum,r)=>sum+r.closingUSDCents,0)};
}
export function askAuthorizedPortfolio(ctx,question,locale='pt') {
  const view = getAuthorizedPortfolioView(ctx);
  if (view.status !== 'ok') return view;
  const q = String(question).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
  const targets = Object.keys(clients).filter(id => new RegExp('\\b'+id.split('-')[0]+'\\b').test(q));
  if (targets.some(id=>getAuthorizedPortfolioView(ctx,id).status !== 'ok') || /tenant-rj/.test(q)) return forbidden();
  const unavailable = {status:'insufficient',sources:[],text:locale==='en'?'Insufficient evidence.':'Evidência insuficiente.'};
  if (targets.length > 1) return unavailable;
  if (targets.length) return {status:'ok',...answerStatement(ledger[targets[0]],q,locale)};
  if (!/^(saldo( consolidado)?|total|portfolio balance|balance)\??$/.test(q.trim())) return unavailable;
  return {status:'ok',valueCents:view.totalCents,sources:view.rows.flatMap(r=>r.sources),
    text:new Intl.NumberFormat(locale,{style:'currency',currency:'BRL'}).format(view.totalCents/100)};
}
