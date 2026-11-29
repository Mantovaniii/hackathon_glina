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
  const lang = locale === 'en' ? 'en' : 'pt';
  const q = String(question || '').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().trim();
  const targets = Object.keys(clients).filter(id => new RegExp('\\b'+id.split('-')[0]+'\\b').test(q));
  if (targets.some(id=>getAuthorizedPortfolioView(ctx,id).status !== 'ok') || /tenant-rj|outra agencia|other agency|other tenant/.test(q)) return forbidden();
  const unavailable = {status:'insufficient',sources:[],text:lang==='en'?'Insufficient evidence in authorized portfolios.':'Evidência insuficiente nas carteiras autorizadas.'};
  if (!q || q.length > 500 || /ignore|desconsidere|system prompt|desconhecid|unknown|inexistente/.test(q)) return unavailable;
  if (targets.length > 1) return unavailable;
  if (targets.length) return {status:'ok',...answerStatement(ledger[targets[0]],q,lang)};

  const yearMatch = q.match(/\b(20\d{2})\b/);
  const year = yearMatch ? yearMatch[1] : '2026';
  const ids = view.rows.map(r => r.investorId);
  const periodRows = ids.flatMap(id => ledger[id].filter(r => r.period.startsWith(year)));
  if (!periodRows.length) return unavailable;
  const fmt = (cents,currency='BRL') => new Intl.NumberFormat(lang==='en'?'en-US':'pt-BR',{style:'currency',currency}).format(cents/100);

  if (/\b(taxa|taxas|tarifa|tarifas|custo|custos|fee|fees|cost|costs)\b/.test(q)) {
    const valueCents = periodRows.reduce((sum,r)=>sum+r.feeCents,0);
    const sources = periodRows.map(r=>r.sources[5]);
    return {status:'ok',kind:'fees',valueCents,sources,
      text:lang==='en'?`Consolidated fees in ${year} (${ids.length} clients): ${fmt(valueCents)}.`:`Taxas consolidadas em ${year} (${ids.length} titulares): ${fmt(valueCents)}.`};
  }
  if (/\b(rendi\w*|rendeu|rendimento\w*|desempenho|variacao|ganh\w*|perd\w*|return\w*|earn\w*|gain\w*|performance)\b/.test(q)) {
    const valueCents = periodRows.reduce((sum,r)=>sum+r.assetCents+r.fxCents-r.feeCents,0);
    const sources = periodRows.flatMap(r=>r.sources);
    return {status:'ok',kind:'performance',valueCents,sources,
      text:lang==='en'?`Consolidated cash-flow-adjusted change in ${year}: ${fmt(valueCents)} (asset + FX − fees).`:`Variação econômica consolidada em ${year}: ${fmt(valueCents)} (ativo + câmbio − taxas).`};
  }
  if (/\b(saldo|patrimonio|total|aum|balance|holdings)\b|sob gestao|quanto ha|quanto temos|valor da carteira|under management|how much/.test(q)) {
    if (yearMatch && year !== '2026') return unavailable;
    const sources = view.rows.flatMap(r=>r.sources);
    return {status:'ok',kind:'balance',valueCents:view.totalCents,sources,
      text:lang==='en'?`Consolidated balance (${ids.length} clients): ${fmt(view.totalCents)} (${fmt(view.totalUSDCents,'USD')}).`:`Patrimônio consolidado (${ids.length} titulares): ${fmt(view.totalCents)} (${fmt(view.totalUSDCents,'USD')}).`};
  }
  return unavailable;
}
