import test from 'node:test';
import assert from 'node:assert/strict';
import {userContext,pagesFor,canAccessPage,transitionContext,projectCase,readContext,saveContext,contextKey,recordMovement,recentMovements,uiPrefs,readUiPrefs,saveUiPrefs,holderNames} from '../dist/user-context.js';

test('FICTÍCIO · four personas and institutional routes',()=>{
  const novice=userContext();
  assert.ok(Object.isFrozen(novice));
  assert.deepEqual(pagesFor(novice),['home','education','simulation','onboarding','compliance']);
  for(const personaId of ['standard','patrimonial']){
    const ctx=transitionContext(novice,{personaId});
    assert.ok(canAccessPage(ctx,'pix'));
    assert.equal(canAccessPage(ctx,'market'),personaId==='patrimonial');
    assert.equal(canAccessPage(ctx,'succession'),personaId==='patrimonial');
  }
  for(const [role,pages] of Object.entries({adviser:['home','statement'],analyst:['home','onboarding'],secops:['home','compliance','market','trust']}))
    assert.deepEqual(pagesFor(userContext({personaId:'institutional',role})),pages);
  assert.equal(canAccessPage(novice,'statement'),false);
});
test('storage fallback, field whitelist and subject-bound KYC projection',()=>{
  const cache=new Map(),store={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)};
  cache.set(contextKey,'{');
  assert.deepEqual(readContext(store),userContext());
  const ctx=transitionContext(userContext(),{lang:'en',kycStatus:'approved',email:'discard'});
  assert.equal(ctx.kycStatus,'not_started');
  assert.ok(saveContext(ctx,null,store));
  assert.deepEqual(readContext(null,store),ctx);
  assert.ok(!cache.get(contextKey).includes('email'));
  assert.equal(saveContext(ctx,null),false);
  for(const status of ['pending_review','needs_documents','approved','rejected']){
    assert.equal(projectCase(ctx,{...ctx,status}).kycStatus,status);
    assert.equal(projectCase(ctx,{...ctx,investorRef:'bruno',status}),ctx);
  }
});
test('session movements scope, finality and deduplication',()=>{
  const ctx=userContext();
  let events=recordMovement([],ctx,{id:'p',amountCents:1020000,status:'PENDING'});
  assert.deepEqual(events,[]);
  const paid={id:'p',amountCents:1020000,status:'RECEIPT_READY'};
  events=recordMovement(events,ctx,paid);
  assert.equal(recordMovement(events,ctx,paid),events);
  events=recordMovement(events,ctx,{id:'r',shares:3,status:'SETTLED'});
  assert.deepEqual(recentMovements(events,ctx).map(e=>e.type),['pix','redemption']);
  assert.deepEqual(recentMovements(events,userContext({investorRef:'bruno'})),[]);
});
test('UI preferences normalize theme and sidebar collapse state safely',()=>{
  const cache=new Map(),store={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)};
  assert.deepEqual(readUiPrefs(store),{theme:'light',sidebarCollapsed:false});
  const prefs=uiPrefs({theme:'dark',sidebarCollapsed:1,extra:'ignored'});
  assert.ok(Object.isFrozen(prefs));
  assert.deepEqual(prefs,{theme:'dark',sidebarCollapsed:true});
  assert.ok(saveUiPrefs(prefs,null,store));
  assert.deepEqual(readUiPrefs(null,store),prefs);
  assert.deepEqual(Object.keys(holderNames),['ana','bruno','clara']);
});
