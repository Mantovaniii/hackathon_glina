import {getAuthorizedPortfolioView,askAuthorizedPortfolio} from './advisor-portal.js';
export function adviserPanel({ctx,T,fmt,esc,result}) {
  const view=getAuthorizedPortfolioView(ctx);
  if(view.status!=='ok') return T('Acesso restrito','Restricted access');
  return `<section class="surface journey"><h1>${T('Carteiras da Agência Paulista','Paulista agency portfolios')}</h1><p>${T('FICTÍCIO · Agência SP','FICTIONAL · SP agency')}</p>
  <label class="field">${T('Papel na agência','Agency role')}<select id="agency-role"><option value="adv-mariana">${T('Assessor','Adviser')}</option><option value="mgr-sp" ${ctx.actorId==='mgr-sp'?'selected':''}>${T('Gestor','Manager')}</option></select></label>
  <div class="grid two"><div class="metric"><span>${T('Patrimônio consolidado','Total holdings')}</span><strong>${fmt(view.totalCents/100)}</strong></div><div class="metric"><span>USD</span><strong>${fmt(view.totalUSDCents/100,'USD')}</strong></div></div>
  <div class="table-wrap"><table class="data-table"><thead><tr><th>${T('Cliente','Client')}</th><th>BRL</th><th>USD</th></tr></thead><tbody>${view.rows.map(r=>`<tr><th>${r.investor}</th><td>${fmt(r.closingCents/100)}</td><td>${fmt(r.closingUSDCents/100,'USD')}</td></tr>`).join('')}</tbody></table></div>
  <form id="portfolio-scope"><label class="field">${T('Testar vínculo de leitura','Test read access')}<select name="target">${['ana','bruno','clara','helena-ext'].map(id=>`<option>${id}</option>`).join('')}</select></label><button class="tab">${T('Verificar acesso','Check access')}</button></form>
  <form id="portfolio-query"><label class="field">${T('Pergunte sobre patrimônio total, taxas consolidadas, desempenho ou cliente vinculado','Ask about total holdings, consolidated fees, performance or an assigned client')}<input required name="question" placeholder="${T('Ex.: Qual o patrimônio total da agência?','E.g. What is the agency total balance?')}"></label><button class="btn">${T('Consultar','Ask')}</button></form>
  ${result?`<p role="status">${result.status==='forbidden'?T('Recurso fora do seu escopo (404).','Resource outside your scope (404).'):esc(result.text||fmt(result.totalCents/100))} ${esc(result.sources?.join(' · '))}</p>`:''}</section>`;
}
export function queryPortfolio(ctx,data) {
  return data.has('target')?getAuthorizedPortfolioView(ctx,data.get('target')):askAuthorizedPortfolio(ctx,data.get('question'),ctx.lang);
}
