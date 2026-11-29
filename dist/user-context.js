export const contextKey = 'damlu-user-context-v1';
export const uiPrefsKey = 'damlu-ui-prefs-v1';
export const holderNames = Object.freeze({
  ana: 'Ana Silva',
  bruno: 'Bruno Costa',
  clara: 'Clara Mendes'
});
const basic = ['home','education','simulation','onboarding','compliance'];
const standard = ['home','simulation','pix','statement','token','trust','education','compliance'];
const routes = {
  beginner: basic, standard, patrimonial: [...standard,'succession','market'],
  adviser: ['home','statement'], analyst: ['home','onboarding'], secops: ['home','compliance','market','trust']
};
export const investors = ['ana','bruno','clara'];
const staff = {adviser:'adv-mariana', analyst:'kyc-sp', secops:'ops-sp'};
const risks = ['conservative_learning','balanced_diversifier','long_term_patrimonial'];
const statuses = ['not_started','pending_review','needs_documents','approved','rejected'];
export function userContext(input = {}) {
  const personaId = ['standard','patrimonial','institutional'].includes(input?.personaId) ? input.personaId : 'beginner';
  const role = personaId === 'institutional' ? (Object.hasOwn(staff,input.role) ? input.role : 'adviser') : 'investor';
  const investorRef = investors.includes(input?.investorRef) ? input.investorRef : 'ana';
  const actorId = role === 'adviser' && input.actorId === 'mgr-sp' ? 'mgr-sp' : staff[role] || investorRef;
  return Object.freeze({personaId, role, actorId, tenantId:'tenant-sp', investorRef,
    kycStatus:statuses.includes(input?.kycStatus) ? input.kycStatus : 'not_started',
    walletAddress:'0x'+String(investors.indexOf(investorRef)+1).padStart(40,'0'), jurisdictionCode:input?.jurisdictionCode==='PT'?'PT':'BR',
    riskProfile:risks.includes(input?.riskProfile) ? input.riskProfile : null, lang:input?.lang === 'en' ? 'en' : 'pt'});
}
export function pagesFor(ctx) {
  return [...(routes[ctx.personaId === 'institutional' ? ctx.role : ctx.personaId] || [])];
}
export function canAccessPage(ctx,pageId) { return pagesFor(ctx).includes(pageId); }
export function transitionContext(ctx, change) {
  return userContext({...ctx,...change,kycStatus:ctx.kycStatus,
    ...(change.investorRef && change.investorRef !== ctx.investorRef ? {kycStatus:'not_started',riskProfile:null,jurisdictionCode:'BR'} : {})});
}
// Projects a case already checked by the KYC domain. Never use this projection for server authorization.
export function projectCase(ctx, dossier) {
  if (!dossier || dossier.investorRef !== ctx.investorRef || dossier.tenantId !== ctx.tenantId) return ctx;
  return userContext({...ctx,kycStatus:dossier.status,jurisdictionCode:dossier.jurisdictionCode});
}
export function readContext(...stores) {
  for (const store of stores) {
    try { const data = JSON.parse(store.getItem(contextKey)); if(data?.personaId) return userContext(data); } catch {}
  }
  for (const store of stores) { try { if(store.getItem('damlu-lang')==='en') return userContext({lang:'en'}); } catch {} }
  return userContext();
}
export function saveContext(ctx,...stores) {
  for (const store of stores) { try { store.setItem(contextKey,JSON.stringify(ctx)); return true; } catch {} }
  return false;
}
export function recordMovement(events, ctx, operation) {
  if (ctx.role !== 'investor' || !operation?.id || events.some(e => e.id === operation.id)) return events;
  const pix = operation.status === 'RECEIPT_READY' && Number.isSafeInteger(operation.amountCents) && operation.amountCents > 0;
  const redeemed = operation.status === 'SETTLED' && Number.isSafeInteger(operation.shares) && operation.shares > 0;
  if (!pix && !redeemed) return events;
  return [...events,{id:operation.id,tenantId:ctx.tenantId,investorRef:ctx.investorRef,
    ...(pix ? {type:'pix',amountCents:operation.amountCents} : {type:'redemption',shares:operation.shares})}];
}
export function recentMovements(events,ctx) {
  return events.filter(e => ctx.role === 'investor' && e.investorRef === ctx.investorRef && e.tenantId === ctx.tenantId);
}
export function uiPrefs(input = {}) {
  return Object.freeze({
    theme: input?.theme === 'dark' ? 'dark' : 'light',
    sidebarCollapsed: Boolean(input?.sidebarCollapsed)
  });
}
export function readUiPrefs(...stores) {
  for (const store of stores) {
    try {
      const parsed = JSON.parse(store.getItem(uiPrefsKey));
      if (parsed && typeof parsed === 'object') return uiPrefs(parsed);
    } catch {}
  }
  return uiPrefs();
}
export function saveUiPrefs(prefs, ...stores) {
  const normalized = uiPrefs(prefs);
  for (const store of stores) {
    try { store.setItem(uiPrefsKey, JSON.stringify(normalized)); return true; } catch {}
  }
  return false;
}
